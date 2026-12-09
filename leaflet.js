/* Leaflet map and live OpenWeather integration for Mount Kitanglad Patrol. */
const leafletWeatherApp = {
  map: null,
  layers: {},
  activeLayer: 'street',
  reportMarkers: new Map(),
  reportLayer: null,
  selectedWeatherLocation: { lat: 8.1180, lng: 124.9095, label: 'Mount Kitanglad Range' },
  weatherMarker: null,
  weatherRequest: null,
  tileErrors: 0
};

function setMapTileStatus(message, kind = 'info') {
  const status = document.getElementById('mapTileStatus');
  if (!status) return;
  status.textContent = message;
  status.className = kind === 'error' ? 'mt-2 text-xs text-red-700' : 'mt-2 text-xs text-slate-500';
}
function setWeatherStatus(message, kind = 'info') {
  const status = document.getElementById('weatherStatus');
  if (!status) return;
  status.textContent = message;
  status.className = `mt-2 min-h-5 text-sm ${kind === 'error' ? 'text-red-700' : kind === 'success' ? 'text-emerald-700' : 'text-slate-700'}`;
}

function updateWeatherLocationLabel() {
  const { lat, lng, label } = leafletWeatherApp.selectedWeatherLocation;
  document.getElementById('weatherLocationLabel').textContent = `Selected: ${label} (${lat.toFixed(4)}, ${lng.toFixed(4)})`;
}

function selectWeatherLocation(latlng, label, shouldFetch = false) {
  const lat = Number(latlng.lat);
  const lng = Number(latlng.lng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
    setWeatherStatus('That location is invalid. Select a point on the map and try again.', 'error');
    return;
  }
  leafletWeatherApp.selectedWeatherLocation = { lat, lng, label: label || 'Selected map point' };
  updateWeatherLocationLabel();
  if (leafletWeatherApp.weatherRequest) {
    leafletWeatherApp.weatherRequest.abort();
    leafletWeatherApp.weatherRequest = null;
  }
  if (leafletWeatherApp.weatherMarker) leafletWeatherApp.map.removeLayer(leafletWeatherApp.weatherMarker);
  leafletWeatherApp.weatherMarker = L.circleMarker([lat, lng], {
    radius: 8, color: '#075985', weight: 3, fillColor: '#38bdf8', fillOpacity: 0.95
  }).addTo(leafletWeatherApp.map).bindPopup(`<strong>Weather location</strong><br>${escapeHtml(leafletWeatherApp.selectedWeatherLocation.label)}`);
  if (!document.getElementById('weatherApiKey').value.trim()) {
    setWeatherStatus('Location selected. Enter an OpenWeather API key, then choose “Get weather”.');
  }
  if (shouldFetch && document.getElementById('weatherApiKey').value.trim()) fetchSelectedWeather();
}

function makeReportIcon(report) {
  const meta = CATEGORY_META[report.category] || CATEGORY_META.safety;
  return L.divIcon({
    className: 'incident-marker-shell',
    html: `<span class="incident-marker" style="--marker-color:${meta.color};--marker-ring:${meta.ringColor}"><span>${meta.icon}</span></span>`,
    iconSize: [34, 42],
    iconAnchor: [17, 40],
    popupAnchor: [0, -38]
  });
}

function makeReportPopup(report) {
  const meta = CATEGORY_META[report.category] || CATEGORY_META.safety;
  return `<div class="incident-popup"><span class="incident-popup-category">${escapeHtml(meta.label)}</span><h3>${escapeHtml(report.title)}</h3><p>${escapeHtml(report.description)}</p><p class="incident-popup-location">${escapeHtml(report.area)} · ${report.coords[0].toFixed(4)}, ${report.coords[1].toFixed(4)}</p><button type="button" class="weather-from-report" data-report-weather="${report.id}">Use this location for weather</button></div>`;
}

function syncLeafletReports() {
  const map = leafletWeatherApp.map;
  if (!map) return;
  if (leafletWeatherApp.reportLayer) map.removeLayer(leafletWeatherApp.reportLayer);
  leafletWeatherApp.reportLayer = L.layerGroup().addTo(map);
  leafletWeatherApp.reportMarkers.clear();
  getFilteredReports().forEach((report) => {
    const marker = L.marker(report.coords, { icon: makeReportIcon(report), title: report.title, alt: report.title });
    marker.bindPopup(makeReportPopup(report), { maxWidth: 280 });
    marker.on('click', () => {
      mapState.selectedReportId = report.id;
      selectWeatherLocation({ lat: report.coords[0], lng: report.coords[1] }, report.area, true);
    });
    marker.on('popupopen', (event) => {
      const button = event.popup.getElement()?.querySelector('[data-report-weather]');
      if (button) button.addEventListener('click', () => selectWeatherLocation({ lat: report.coords[0], lng: report.coords[1] }, report.area, true));
    });
    marker.addTo(leafletWeatherApp.reportLayer);
    leafletWeatherApp.reportMarkers.set(report.id, marker);
  });
}

function renderLeafletMap() {
  if (!leafletWeatherApp.map) return;
  syncLeafletReports();
}

function setLeafletBaseLayer(layerName) {
  const next = leafletWeatherApp.layers[layerName];
  if (!next || !leafletWeatherApp.map) return;
  Object.values(leafletWeatherApp.layers).forEach((layer) => {
    if (leafletWeatherApp.map.hasLayer(layer)) leafletWeatherApp.map.removeLayer(layer);
  });
  next.addTo(leafletWeatherApp.map);
  leafletWeatherApp.activeLayer = layerName;
  const labels = {
    street: 'OpenStreetMap · Bukidnon highlands',
    topo: 'Topographic trail · OpenTopoMap',
    satellite: 'Satellite · Esri World Imagery'
  };
  document.getElementById('mapModeSubtitle').textContent = labels[layerName] || labels.street;
  document.querySelectorAll('.layer-btn').forEach((button) => {
    const active = button.dataset.layer === layerName;
    button.classList.toggle('bg-white', active);
    button.classList.toggle('text-slate-900', active);
    button.classList.toggle('shadow-sm', active);
    button.classList.toggle('text-slate-600', !active);
  });
}

function initializeLeafletWeather() {
  const status = document.getElementById('weatherStatus');
  if (!window.L || !document.getElementById('leafletMap')) {
    setMapTileStatus('Leaflet could not load. Check the internet connection and reload the page.', 'error');
    return;
  }

  const map = L.map('leafletMap', { center: [8.1180, 124.9095], zoom: 13, zoomControl: false, scrollWheelZoom: true });
  leafletWeatherApp.map = map;
  leafletWeatherApp.layers.street = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap contributors</a>'
  });
  leafletWeatherApp.layers.topo = L.tileLayer('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png', {
    maxZoom: 17,
    attribution: 'Map data: &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors, <a href="https://opentopomap.org">OpenTopoMap</a>'
  });
  leafletWeatherApp.layers.satellite = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
    maxZoom: 18,
    attribution: 'Tiles &copy; Esri'
  });
  setLeafletBaseLayer('street');
  L.control.scale({ imperial: false, metric: true }).addTo(map);
  map.on('click', (event) => selectWeatherLocation(event.latlng, 'Selected map point'));
  map.on('moveend zoomend', () => {
    const center = map.getCenter();
    mapState.centerLat = center.lat;
    mapState.centerLng = center.lng;
    mapState.zoom = map.getZoom();
  });
  map.on('tileerror', () => {
    leafletWeatherApp.tileErrors += 1;
    if (leafletWeatherApp.tileErrors >= 3) setMapTileStatus('Map tiles could not load. Check the connection or choose another map layer.', 'error');
  });
  map.on('tileload', () => {
    leafletWeatherApp.tileErrors = 0;
    setMapTileStatus('Map tiles loaded. Source attribution is shown on the map.');
  });
  map.whenReady(() => {
    map.invalidateSize();
    renderLeafletMap();
  });

  document.querySelectorAll('.layer-btn').forEach((button) => {
    button.addEventListener('click', () => setLeafletBaseLayer(button.dataset.layer));
  });
  document.getElementById('weatherForm').addEventListener('submit', (event) => {
    event.preventDefault();
    fetchSelectedWeather();
  });
  window.addEventListener('resize', () => map.invalidateSize());
  updateWeatherLocationLabel();
}

async function fetchSelectedWeather() {
  const key = document.getElementById('weatherApiKey').value.trim();
  const button = document.getElementById('weatherSubmit');
  const results = document.getElementById('weatherResults');
  const location = leafletWeatherApp.selectedWeatherLocation;
  if (!key) {
    setWeatherStatus('Enter your OpenWeather API key to request live weather.', 'error');
    document.getElementById('weatherApiKey').focus();
    return;
  }
  if (!location || !Number.isFinite(location.lat) || !Number.isFinite(location.lng)) {
    setWeatherStatus('Select a valid location on the map first.', 'error');
    return;
  }

  if (leafletWeatherApp.weatherRequest) leafletWeatherApp.weatherRequest.abort();
  const controller = new AbortController();
  leafletWeatherApp.weatherRequest = controller;
  const timeout = window.setTimeout(() => controller.abort(), 12000);
  button.disabled = true;
  button.textContent = 'Loading…';
  results.innerHTML = '<div class="col-span-full rounded-xl border border-sky-100 bg-white/80 p-4 text-sm text-slate-600">Loading current weather…</div>';
  setWeatherStatus('Requesting current conditions from OpenWeather…');

  try {
    const url = new URL('https://api.openweathermap.org/data/2.5/weather');
    url.search = new URLSearchParams({ lat: String(location.lat), lon: String(location.lng), units: 'metric', lang: 'en', appid: key }).toString();
    const response = await fetch(url, { signal: controller.signal });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      if (response.status === 401) throw new Error('OpenWeather rejected this API key. Check the key and try again.');
      if (response.status === 404) throw new Error('No weather data was found for that location. Choose another map point.');
      if (response.status === 429) throw new Error('OpenWeather rate limit reached. Wait a moment, then try again.');
      throw new Error(data.message ? `Weather request failed: ${data.message}.` : `Weather request failed (${response.status}).`);
    }
    if (!data.main || !Array.isArray(data.weather) || !data.weather[0]) throw new Error('OpenWeather returned incomplete weather data. Please try again.');
    const weather = data.weather[0];
    const city = data.name || location.label;
    const cards = [
      ['Temperature', `${Math.round(data.main.temp)} °C`],
      ['Conditions', weather.description || weather.main || 'Unavailable'],
      ['Feels like', `${Math.round(data.main.feels_like)} °C`],
      ['Humidity', `${Math.round(data.main.humidity)}%`],
      ['Wind speed', `${Number(data.wind?.speed || 0).toFixed(1)} m/s`],
      ['Location', city],
      ['Updated', new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).format(new Date((data.dt || Date.now() / 1000) * 1000))]
    ];
    results.innerHTML = cards.map(([label, value]) => `<div class="rounded-xl border border-sky-100 bg-white p-3"><div class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">${escapeHtml(label)}</div><div class="mt-1 text-sm font-bold capitalize text-slate-900">${escapeHtml(value)}</div></div>`).join('');
    setWeatherStatus(`Live conditions received for ${city}. Units: metric (°C, m/s).`, 'success');
  } catch (error) {
    if (leafletWeatherApp.weatherRequest !== controller) return;
    const message = error.name === 'AbortError' ? 'Weather request timed out or was replaced. Check the connection and try again.' : error.message || 'Weather request failed. Check the connection and try again.';
    results.innerHTML = '<div class="col-span-full rounded-xl border border-red-200 bg-white p-4 text-sm text-red-700">Weather is unavailable. Check the message above and try again.</div>';
    setWeatherStatus(message, 'error');
  } finally {
    window.clearTimeout(timeout);
    if (leafletWeatherApp.weatherRequest !== controller) return;
    leafletWeatherApp.weatherRequest = null;
    button.disabled = false;
    button.textContent = 'Get weather';
  }
}

/* The legacy canvas implementation remains unused; all visible map actions use Leaflet. */
renderMap = renderLeafletMap;
animateMapTo = function (lat, lng, zoom) {
  if (leafletWeatherApp.map) leafletWeatherApp.map.flyTo([lat, lng], zoom, { duration: 0.35 });
  mapState.centerLat = lat;
  mapState.centerLng = lng;
  mapState.zoom = zoom;
};
openMapPopup = function (reportId) {
  const marker = leafletWeatherApp.reportMarkers.get(reportId);
  if (marker) marker.openPopup();
  mapState.selectedReportId = reportId;
};
closeMapPopup = function () {
  if (leafletWeatherApp.map) leafletWeatherApp.map.closePopup();
  mapState.selectedReportId = null;
};
window.focusMapPin = function (reportId) {
  const report = reports.find((item) => item.id === reportId);
  if (!report) return;
  document.getElementById('mapSection').scrollIntoView({ behavior: 'smooth', block: 'center' });
  if (leafletWeatherApp.map) leafletWeatherApp.map.flyTo(report.coords, 14.8, { duration: 0.35 });
  openMapPopup(reportId);
  selectWeatherLocation({ lat: report.coords[0], lng: report.coords[1] }, report.area, true);
};

window.addEventListener('load', initializeLeafletWeather);
