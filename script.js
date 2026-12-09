function seededRandom(seedStr) {
      let h = 2166136261 >>> 0;
      for (let i = 0; i < seedStr.length; i++) {
        h ^= seedStr.charCodeAt(i);
        h = Math.imul(h, 16777619);
      }
      return function () {
        h += 0x6d2b79f5;
        let t = Math.imul(h ^ (h >>> 15), 1 | h);
        t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }

    function drawFernCluster(c, x, y, scale, rand, isMossy) {
      c.save();
      c.translate(x, y);
      c.scale(scale, scale);
      const fronds = 5 + Math.floor(rand() * 3);
      for (let i = 0; i < fronds; i++) {
        const angle = -Math.PI * 0.85 + (i / (fronds - 1)) * (Math.PI * 0.7);
        const len = 24 + rand() * 16;
        c.save();
        c.rotate(angle);
        c.beginPath();
        c.moveTo(0, 0);
        c.quadraticCurveTo(len * 0.5, -6, len, 0);
        c.quadraticCurveTo(len * 0.5, 6, 0, 0);
        c.fillStyle = isMossy
          ? (i % 2 === 0 ? '#3f8f4e' : '#58a85b')
          : (i % 2 === 0 ? '#2f6f44' : '#4a8c54');
        c.fill();
        c.restore();
      }
      c.restore();
    }

    function drawHighlandTree(c, x, baseY, h, trunkW, canopyColor, highlightColor, rand) {
      c.save();
      // Trunk / gnarled branch
      c.strokeStyle = '#241c18';
      c.lineWidth = trunkW;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(x, baseY);
      c.quadraticCurveTo(x + (rand() - 0.5) * 10, baseY - h * 0.45, x + (rand() - 0.5) * 14, baseY - h * 0.78);
      c.stroke();

      // Layered mossy/foliage clusters
      const puffs = 4;
      for (let p = 0; p < puffs; p++) {
        const py = baseY - h * (0.45 + p * 0.16);
        const px = x + (rand() - 0.5) * (h * 0.24);
        const pr = h * (0.20 - p * 0.025);
        c.beginPath();
        c.arc(px, py, Math.max(10, pr), 0, Math.PI * 2);
        c.fillStyle = p % 2 === 0 ? canopyColor : highlightColor;
        c.fill();
      }
      c.restore();
    }

    function renderKitangladSceneDataUrl(sceneKey, badgeLabel) {
      const w = 960;
      const h = 540;
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const c = canvas.getContext('2d');
      const rand = seededRandom(sceneKey + ':' + badgeLabel);

      // 1. Sky / Atmospheric Gradient per Scene
      const sky = c.createLinearGradient(0, 0, 0, h * 0.68);
      if (sceneKey === 'sunrise') {
        sky.addColorStop(0, '#2b244d');
        sky.addColorStop(0.32, '#b84a27');
        sky.addColorStop(0.68, '#f28f3b');
        sky.addColorStop(1, '#ffd166');
      } else if (sceneKey === 'mossy') {
        sky.addColorStop(0, '#365649');
        sky.addColorStop(0.6, '#7ea393');
        sky.addColorStop(1, '#cfe0d7');
      } else if (sceneKey === 'waterfall') {
        sky.addColorStop(0, '#294c5e');
        sky.addColorStop(0.6, '#6ca1b0');
        sky.addColorStop(1, '#cde3e8');
      } else if (sceneKey === 'nearby') {
        sky.addColorStop(0, '#2e6494');
        sky.addColorStop(0.65, '#89bce0');
        sky.addColorStop(1, '#dceef9');
      } else if (sceneKey === 'panimahawa') {
        sky.addColorStop(0, '#235c8a');
        sky.addColorStop(0.65, '#7cb4db');
        sky.addColorStop(1, '#e1f0fa');
      } else if (sceneKey === 'dulang') {
        sky.addColorStop(0, '#1d3b63');
        sky.addColorStop(0.55, '#5d93bd');
        sky.addColorStop(1, '#d8ebf7');
      } else {
        // 'trail' — dramatic Bukidnon highland sky ascending toward Mt. Kitanglad
        sky.addColorStop(0, '#2c5373');
        sky.addColorStop(0.55, '#78a5be');
        sky.addColorStop(1, '#dcebf2');
      }
      c.fillStyle = sky;
      c.fillRect(0, 0, w, h);

      // Solar / Dawn Glow
      if (sceneKey === 'sunrise') {
        const sunGrad = c.createRadialGradient(w * 0.62, h * 0.34, 8, w * 0.62, h * 0.34, 190);
        sunGrad.addColorStop(0, 'rgba(255, 248, 214, 0.96)');
        sunGrad.addColorStop(0.35, 'rgba(255, 190, 92, 0.55)');
        sunGrad.addColorStop(1, 'rgba(255, 140, 66, 0)');
        c.fillStyle = sunGrad;
        c.fillRect(0, 0, w, h * 0.65);

        c.beginPath();
        c.arc(w * 0.62, h * 0.34, 34, 0, Math.PI * 2);
        c.fillStyle = '#fff7d6';
        c.fill();
      } else {
        const glow = c.createRadialGradient(w * 0.75, h * 0.18, 5, w * 0.75, h * 0.18, 150);
        glow.addColorStop(0, 'rgba(255, 255, 245, 0.45)');
        glow.addColorStop(1, 'rgba(255, 255, 245, 0)');
        c.fillStyle = glow;
        c.fillRect(0, 0, w, h * 0.55);
      }

      // Drifting Highland Clouds
      const cloudCount = sceneKey === 'dulang' ? 7 : 5;
      for (let i = 0; i < cloudCount; i++) {
        const cx = ((i + 0.4) / cloudCount) * w + (rand() - 0.5) * 70;
        const cy = h * (0.14 + rand() * 0.22);
        const cw = 70 + rand() * 85;
        c.save();
        c.fillStyle = sceneKey === 'sunrise'
          ? 'rgba(255, 210, 165, 0.38)'
          : 'rgba(255, 255, 255, 0.42)';
        c.beginPath();
        c.ellipse(cx, cy, cw, cw * 0.24, 0, 0, Math.PI * 2);
        c.ellipse(cx - cw * 0.3, cy + 4, cw * 0.55, cw * 0.2, 0, 0, Math.PI * 2);
        c.ellipse(cx + cw * 0.32, cy + 3, cw * 0.6, cw * 0.21, 0, 0, Math.PI * 2);
        c.fill();
        c.restore();
      }

      // 2. Distant Mount Kitanglad & Kitanglad Range Volcanic Ridge Silhouette
      c.beginPath();
      c.moveTo(0, h * 0.56);
      c.lineTo(w * 0.12, h * 0.43);
      c.lineTo(w * 0.26, h * 0.47);
      c.lineTo(w * 0.44, h * 0.29); // Mount Kitanglad / Dulang-dulang high summit
      c.lineTo(w * 0.52, h * 0.33);
      c.lineTo(w * 0.68, h * 0.38);
      c.lineTo(w * 0.84, h * 0.34);
      c.lineTo(w, h * 0.44);
      c.lineTo(w, h);
      c.lineTo(0, h);
      c.closePath();

      const farRidgeGrad = c.createLinearGradient(0, h * 0.28, 0, h * 0.65);
      if (sceneKey === 'sunrise') {
        farRidgeGrad.addColorStop(0, '#6b3847');
        farRidgeGrad.addColorStop(1, '#2b3d38');
      } else if (sceneKey === 'mossy') {
        farRidgeGrad.addColorStop(0, '#5a7d6d');
        farRidgeGrad.addColorStop(1, '#314f42');
      } else {
        farRidgeGrad.addColorStop(0, '#4c7566');
        farRidgeGrad.addColorStop(1, '#27473b');
      }
      c.fillStyle = farRidgeGrad;
      c.fill();

      // Atmospheric Mist Layer between distant ridge and midground
      const mistBand = c.createLinearGradient(0, h * 0.36, 0, h * 0.58);
      mistBand.addColorStop(0, 'rgba(235, 246, 242, 0)');
      mistBand.addColorStop(0.5, sceneKey === 'mossy' ? 'rgba(226, 238, 232, 0.52)' : 'rgba(255, 255, 255, 0.24)');
      mistBand.addColorStop(1, 'rgba(235, 246, 242, 0)');
      c.fillStyle = mistBand;
      c.fillRect(0, h * 0.34, w, h * 0.26);

      // 3. Midground Highland Slopes & Forested Ridges
      c.beginPath();
      c.moveTo(0, h * 0.62);
      c.quadraticCurveTo(w * 0.22, h * 0.46, w * 0.42, h * 0.54);
      c.quadraticCurveTo(w * 0.72, h * 0.42, w, h * 0.56);
      c.lineTo(w, h);
      c.lineTo(0, h);
      c.closePath();
      c.fillStyle = sceneKey === 'sunrise' ? '#1f3a2d' : '#26533c';
      c.fill();

      // Scene-Specific Midground & Foreground Compositions
      if (sceneKey === 'waterfall') {
        // Lush watershed boulders, cascading mountain stream, and cool pool
        const streamGrad = c.createLinearGradient(w * 0.48, h * 0.48, w * 0.52, h * 0.95);
        streamGrad.addColorStop(0, '#90e0ef');
        streamGrad.addColorStop(0.5, '#48cae4');
        streamGrad.addColorStop(1, '#1d6f8a');

        // Cool watershed pool in foreground
        c.beginPath();
        c.ellipse(w * 0.52, h * 0.85, w * 0.34, h * 0.14, 0, 0, Math.PI * 2);
        c.fillStyle = '#217a91';
        c.fill();

        // Cascading waterfall ribbon
        c.beginPath();
        c.moveTo(w * 0.46, h * 0.48);
        c.quadraticCurveTo(w * 0.53, h * 0.64, w * 0.49, h * 0.82);
        c.lineTo(w * 0.57, h * 0.82);
        c.quadraticCurveTo(w * 0.59, h * 0.64, w * 0.53, h * 0.48);
        c.closePath();
        c.fillStyle = streamGrad;
        c.fill();

        // White water foam & splash highlights
        c.fillStyle = 'rgba(255, 255, 255, 0.72)';
        for (let s = 0; s < 16; s++) {
          const sx = w * (0.47 + rand() * 0.1);
          const sy = h * (0.50 + rand() * 0.33);
          c.beginPath();
          c.ellipse(sx, sy, 6 + rand() * 8, 2.5 + rand() * 3, 0, 0, Math.PI * 2);
          c.fill();
        }

        // Mossy stream boulders
        const rocks = [
          [w * 0.34, h * 0.82, 46, 26],
          [w * 0.41, h * 0.88, 34, 20],
          [w * 0.63, h * 0.84, 52, 28],
          [w * 0.70, h * 0.77, 38, 22]
        ];
        rocks.forEach(([rx, ry, rw, rh]) => {
          c.beginPath();
          c.ellipse(rx, ry, rw, rh, -0.1, 0, Math.PI * 2);
          c.fillStyle = '#4b5563';
          c.fill();
          c.beginPath();
          c.ellipse(rx, ry - 3, rw * 0.85, rh * 0.55, -0.1, Math.PI, Math.PI * 2);
          c.fillStyle = '#4d9448';
          c.fill();
        });
      } else if (sceneKey === 'nearby') {
        // Bukidnon highland valley road, surrounding ridges, and forested slopes near ranger station
        c.beginPath();
        c.moveTo(0, h * 0.66);
        c.lineTo(w, h * 0.64);
        c.lineTo(w, h);
        c.lineTo(0, h);
        c.closePath();
        c.fillStyle = '#4d7c47';
        c.fill();

        // Highland valley road winding toward ranger station / trailhead
        c.beginPath();
        c.moveTo(w * 0.22, h);
        c.bezierCurveTo(w * 0.32, h * 0.82, w * 0.58, h * 0.76, w * 0.74, h * 0.64);
        c.lineTo(w * 0.82, h * 0.64);
        c.bezierCurveTo(w * 0.68, h * 0.78, w * 0.46, h * 0.84, w * 0.40, h);
        c.closePath();
        c.fillStyle = '#57534e';
        c.fill();

        // Dashed center road line
        c.save();
        c.setLineDash([12, 10]);
        c.strokeStyle = '#fde68a';
        c.lineWidth = 3;
        c.beginPath();
        c.moveTo(w * 0.31, h);
        c.bezierCurveTo(w * 0.42, h * 0.82, w * 0.64, h * 0.76, w * 0.78, h * 0.64);
        c.stroke();
        c.restore();

        // Ranger station / trailhead shelter silhouette on right ridge
        c.fillStyle = '#3f2e21';
        c.fillRect(w * 0.73, h * 0.58, 42, 22);
        c.beginPath();
        c.moveTo(w * 0.71, h * 0.58);
        c.lineTo(w * 0.751, h * 0.53);
        c.lineTo(w * 0.795, h * 0.58);
        c.closePath();
        c.fillStyle = '#1d6f42';
        c.fill();
      } else {
        // Foreground slope & winding highland/mossy/ridge trail path
        c.beginPath();
        c.moveTo(0, h * 0.68);
        c.quadraticCurveTo(w * 0.5, h * 0.58, w, h * 0.69);
        c.lineTo(w, h);
        c.lineTo(0, h);
        c.closePath();
        c.fillStyle = sceneKey === 'mossy' ? '#1b4332' : '#234934';
        c.fill();

        // Winding trail path ascending into the mountain forest/ridge
        const trailGrad = c.createLinearGradient(0, h * 0.55, 0, h);
        trailGrad.addColorStop(0, '#b59469');
        trailGrad.addColorStop(1, sceneKey === 'mossy' ? '#8c7355' : '#c4a47c');

        c.beginPath();
        c.moveTo(w * 0.36, h);
        c.bezierCurveTo(w * 0.28, h * 0.84, w * 0.54, h * 0.74, w * 0.45, h * 0.62);
        c.lineTo(w * 0.53, h * 0.62);
        c.bezierCurveTo(w * 0.64, h * 0.75, w * 0.44, h * 0.85, w * 0.54, h);
        c.closePath();
        c.fillStyle = trailGrad;
        c.fill();

        // Wooden / rocky steps along mossy & summit trails
        if (sceneKey === 'mossy' || sceneKey === 'trail') {
          c.strokeStyle = 'rgba(62, 39, 23, 0.55)';
          c.lineWidth = 3;
          for (let st = 0; st < 7; st++) {
            const sy = h * (0.65 + st * 0.048);
            const sx = w * (0.46 + Math.sin(st * 1.1) * 0.04);
            c.beginPath();
            c.moveTo(sx - 18, sy);
            c.lineTo(sx + 18, sy - 2);
            c.stroke();
          }
        }
      }

      // 4. Framing Highland / Mossy Forest Trees & Ferns
      const isMossy = sceneKey === 'mossy';
      const treePositions = [
        [w * 0.06, h * 0.78, 155, 10],
        [w * 0.15, h * 0.74, 130, 8],
        [w * 0.24, h * 0.70, 95, 6],
        [w * 0.76, h * 0.71, 105, 7],
        [w * 0.86, h * 0.76, 140, 9],
        [w * 0.94, h * 0.82, 165, 11]
      ];
      treePositions.forEach(([tx, ty, th, tw]) => {
        drawHighlandTree(
          c,
          tx,
          ty,
          th,
          tw,
          isMossy ? '#1b4332' : '#1e4630',
          isMossy ? '#40916c' : '#38764e',
          rand
        );
      });

      // Drifting mist / fog wisps in mossy forest & high ridge views
      if (sceneKey === 'mossy' || sceneKey === 'dulang' || sceneKey === 'panimahawa') {
        const fogGrad = c.createLinearGradient(0, h * 0.5, 0, h * 0.82);
        fogGrad.addColorStop(0, 'rgba(226, 238, 232, 0)');
        fogGrad.addColorStop(0.5, 'rgba(226, 238, 232, 0.24)');
        fogGrad.addColorStop(1, 'rgba(226, 238, 232, 0)');
        c.fillStyle = fogGrad;
        c.fillRect(0, h * 0.5, w, h * 0.32);
      }

      // Foreground Fern Clusters
      const fernSpots = [
        [w * 0.12, h * 0.92, 1.15],
        [w * 0.26, h * 0.95, 0.95],
        [w * 0.68, h * 0.94, 1.05],
        [w * 0.85, h * 0.91, 1.2]
      ];
      fernSpots.forEach(([fx, fy, sc]) => {
        drawFernCluster(c, fx, fy, sc, rand, isMossy);
      });

      // Subtle Scene Caption Pill
      if (badgeLabel) {
        c.save();
        c.font = '600 18px Inter, system-ui, sans-serif';
        const metrics = c.measureText(badgeLabel);
        const padX = 16;
        const boxW = Math.min(w - 48, metrics.width + padX * 2);
        const boxH = 36;
        c.fillStyle = 'rgba(15, 23, 42, 0.68)';
        c.beginPath();
        c.roundRect(20, 20, boxW, boxH, 10);
        c.fill();
        c.fillStyle = '#ffffff';
        c.textBaseline = 'middle';
        c.fillText(badgeLabel, 20 + padX, 20 + boxH / 2 + 0.5, boxW - padX * 2);
        c.restore();
      }

      return canvas.toDataURL('image/jpeg', 0.9);
    }

    const KITANGLAD_SCENES = {
      // Real photographs hosted by Wikimedia Commons. Credits are shown in the gallery below.
      mossyForest: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/99/Mount_Kitanglad_Range_Natural_Park.jpg/1280px-Mount_Kitanglad_Range_Natural_Park.jpg',
      kitangladTrail: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3c/Mt_kitanglad.jpg/960px-Mt_kitanglad.jpg',
      waterfallWatershed: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c9/Mount_Kitanglad_Range.jpg/1280px-Mount_Kitanglad_Range.jpg',
      otherNearby: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3c/Mt_kitanglad.jpg/960px-Mt_kitanglad.jpg',
      gallerySunrise: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f1/Mount_Kitanglad.jpg/1280px-Mount_Kitanglad.jpg',
      galleryPanimahawa: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/99/Mount_Kitanglad_Range_Natural_Park.jpg/1280px-Mount_Kitanglad_Range_Natural_Park.jpg',
      galleryDulang: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c9/Mount_Kitanglad_Range.jpg/1280px-Mount_Kitanglad_Range.jpg'
    };

    // Keep fallback helper as an extra safeguard alongside guaranteed data URLs
    function createTrailSvgDataUri(theme, label) {
      const keyMap = {
        mossy: 'mossyForest',
        trail: 'kitangladTrail',
        waterfall: 'waterfallWatershed',
        steep: 'otherNearby',
        sunrise: 'gallerySunrise',
        panimahawa: 'galleryPanimahawa',
        dulang: 'galleryDulang'
      };
      return KITANGLAD_SCENES[keyMap[theme]] || KITANGLAD_SCENES.mossyForest;
    }

    // Apply photographic Mount Kitanglad fallback seamlessly if needed
    window.handlePhotoFallback = function (imgEl, theme, label) {
      if (!imgEl || imgEl.dataset.fallbackApplied === 'true') return;
      imgEl.dataset.fallbackApplied = 'true';
      imgEl.src = createTrailSvgDataUri(theme, label);
    };

    // --- Geographical Coordinates (Mount Kitanglad Range, Bukidnon) ---
    const AREA_COORDS = {
      'Mossy forest and ridge': [8.1245, 124.9185],
      'Mount Kitanglad trail': [8.1135, 124.9045],
      'Waterfall and watershed': [8.1335, 124.8940],
      'Other / nearby': [8.1015, 124.9245]
    };

    const CATEGORY_META = {
      basura: {
        label: 'Basura',
        icon: '♻',
        color: '#059669',
        ringColor: 'rgba(5, 150, 105, 0.28)',
        badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200'
      },
      trail: {
        label: 'Trail',
        icon: '⚠',
        color: '#d97706',
        ringColor: 'rgba(217, 119, 6, 0.28)',
        badgeClass: 'bg-amber-50 text-amber-800 border-amber-200'
      },
      weather: {
        label: 'Ulan / slippery',
        icon: '☁',
        color: '#2563eb',
        ringColor: 'rgba(37, 99, 235, 0.28)',
        badgeClass: 'bg-blue-50 text-blue-700 border-blue-200'
      },
      safety: {
        label: 'Danger / safety',
        icon: '✚',
        color: '#dc2626',
        ringColor: 'rgba(220, 38, 38, 0.30)',
        badgeClass: 'bg-red-50 text-red-700 border-red-200'
      }
    };

    // --- 5 Sample Reports ---
    const reports = [
      {
        id: 1,
        category: 'basura',
        title: 'Plastic wrappers near rest area',
        time: '18 min ago',
        description: 'Sample report · litter observed beside the trail.',
        area: 'Mossy forest and ridge',
        coords: [8.1245, 124.9185],
        photo: KITANGLAD_SCENES.mossyForest,
        fallbackTheme: 'mossy',
        fallbackLabel: 'Mount Kitanglad · Mossy forest and ridge'
      },
      {
        id: 2,
        category: 'trail',
        title: 'Fallen branch across path',
        time: '1 hr ago',
        description: 'Sample report · narrow trail partly blocked.',
        area: 'Mount Kitanglad trail',
        coords: [8.1115, 124.9025],
        photo: KITANGLAD_SCENES.kitangladTrail,
        fallbackTheme: 'trail',
        fallbackLabel: 'Mount Kitanglad Range · Main summit trail'
      },
      {
        id: 3,
        category: 'weather',
        title: 'Rain and slippery rocks',
        time: 'Today',
        description: 'Sample report · take care near the stream.',
        area: 'Waterfall and watershed',
        coords: [8.1335, 124.8940],
        photo: KITANGLAD_SCENES.waterfallWatershed,
        fallbackTheme: 'waterfall',
        fallbackLabel: 'Mount Kitanglad · Waterfall and watershed'
      },
      {
        id: 4,
        category: 'safety',
        title: 'Loose stones on steep section',
        time: 'Yesterday',
        description: 'Sample report · use caution on this section.',
        area: 'Other / nearby',
        coords: [8.1015, 124.9245],
        photo: KITANGLAD_SCENES.otherNearby,
        fallbackTheme: 'steep',
        fallbackLabel: 'Kitanglad Range · Highland valley & ranger area'
      },
      {
        id: 5,
        category: 'safety',
        title: 'Possible small landslide',
        time: 'Today',
        description: 'Sample report · soil and rocks may have slid onto the trail. Keep away and inform a local guide.',
        area: 'Mount Kitanglad trail',
        coords: [8.1175, 124.9110],
        photo: KITANGLAD_SCENES.kitangladTrail,
        fallbackTheme: 'trail',
        fallbackLabel: 'Mount Kitanglad trail · Slope caution zone'
      }
    ];

    // --- Mountain & Trail Views Gallery ---
    const GALLERY_ITEMS = [
      {
        title: 'Mount Kitanglad at sunrise',
        caption: 'Sunrise view from the summit of Mount Kitanglad',
        src: KITANGLAD_SCENES.gallerySunrise,
        fallbackTheme: 'sunrise',
        fallbackLabel: 'Mount Kitanglad at sunrise',
        credit: 'Ray Santa Maria · CC BY-SA 4.0',
        creditUrl: 'https://commons.wikimedia.org/wiki/File:Mount_Kitanglad.jpg'
      },
      {
        title: 'Mount Kitanglad Range Natural Park',
        caption: 'View of Mount Kitanglad Range Natural Park from Panimahawa Ridge',
        src: KITANGLAD_SCENES.galleryPanimahawa,
        fallbackTheme: 'panimahawa',
        fallbackLabel: 'Mount Kitanglad Range Natural Park',
        credit: 'Aichiarchive · CC BY 4.0',
        creditUrl: 'https://commons.wikimedia.org/wiki/File:Mount_Kitanglad_Range_Natural_Park.jpg'
      },
      {
        title: 'Mount Kitanglad from Impasug-ong',
        caption: 'Mount Kitanglad as viewed from Impasug-ong, Bukidnon',
        src: KITANGLAD_SCENES.kitangladTrail,
        fallbackTheme: 'trail',
        fallbackLabel: 'Mount Kitanglad from Impasug-ong',
        credit: 'Kleomarlo · Public domain',
        creditUrl: 'https://commons.wikimedia.org/wiki/File:Mt_kitanglad.jpg'
      },
      {
        title: 'Mount Kitanglad Range',
        caption: 'View of Mount Kitanglad from a pineapple plantation in Bukidnon',
        src: KITANGLAD_SCENES.waterfallWatershed,
        fallbackTheme: 'dulang',
        fallbackLabel: 'Mount Kitanglad Range, Bukidnon',
        credit: 'Francisco M. Pajares, Jr. · CC BY-SA 4.0',
        creditUrl: 'https://commons.wikimedia.org/wiki/File:Mount_Kitanglad_Range.jpg'
      }
    ];
    const mapViewport = document.getElementById('mapViewport');
    const mapCanvas = document.getElementById('mapCanvas');
    const ctx = mapCanvas.getContext('2d');
    const mapPinsLayer = document.getElementById('mapPinsLayer');
    const mapPopup = document.getElementById('mapPopup');

    const DEFAULT_CENTER = { lat: 8.1180, lng: 124.9095 };
    const DEFAULT_ZOOM = 13.0;

    const mapState = {
      centerLat: DEFAULT_CENTER.lat,
      centerLng: DEFAULT_CENTER.lng,
      zoom: DEFAULT_ZOOM,
      minZoom: 11.2,
      maxZoom: 16.5,
      layer: 'street', // 'street' | 'topo' | 'satellite'
      selectedReportId: null,
      isDragging: false,
      dragStartX: 0,
      dragStartY: 0,
      dragStartLat: DEFAULT_CENTER.lat,
      dragStartLng: DEFAULT_CENTER.lng,
      animFrame: null
    };

    // Web Mercator projection helpers
    function lngToWorldX(lng, zoom) {
      return ((lng + 180) / 360) * 256 * Math.pow(2, zoom);
    }
    function latToWorldY(lat, zoom) {
      const rad = (lat * Math.PI) / 180;
      const mercN = Math.log(Math.tan(Math.PI / 4 + rad / 2));
      return (0.5 - mercN / (2 * Math.PI)) * 256 * Math.pow(2, zoom);
    }
    function worldXToLng(x, zoom) {
      return (x / (256 * Math.pow(2, zoom))) * 360 - 180;
    }
    function worldYToLat(y, zoom) {
      const n = Math.PI - (2 * Math.PI * y) / (256 * Math.pow(2, zoom));
      return (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
    }

    function latLngToScreen(lat, lng, width, height) {
      const centerX = lngToWorldX(mapState.centerLng, mapState.zoom);
      const centerY = latToWorldY(mapState.centerLat, mapState.zoom);
      const px = lngToWorldX(lng, mapState.zoom) - centerX + width / 2;
      const py = latToWorldY(lat, mapState.zoom) - centerY + height / 2;
      return { x: px, y: py };
    }

    function resizeMapCanvas() {
      const rect = mapViewport.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      mapCanvas.width = Math.max(1, Math.floor(rect.width * dpr));
      mapCanvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      renderMap();
    }

    // Geographic vector features for Mount Kitanglad Range & Bukidnon Highlands
    const GEO_FEATURES = {
      protectedParkPolygon: [
        [8.156, 124.868], [8.162, 124.912], [8.148, 124.944],
        [8.116, 124.950], [8.084, 124.938], [8.080, 124.896],
        [8.102, 124.868], [8.132, 124.864]
      ],
      mossyForestZones: [
        [
          [8.142, 124.906], [8.141, 124.925], [8.126, 124.930],
          [8.112, 124.924], [8.115, 124.908], [8.130, 124.903]
        ],
        [
          [8.138, 124.886], [8.136, 124.900], [8.122, 124.901],
          [8.120, 124.888]
        ]
      ],
      agriculturalPatchwork: [
        { coords: [[8.084, 124.940], [8.096, 124.940], [8.096, 124.958], [8.084, 124.958]], color: 'rgba(132, 169, 92, 0.36)' },
        { coords: [[8.097, 124.938], [8.110, 124.938], [8.110, 124.956], [8.097, 124.956]], color: 'rgba(163, 184, 108, 0.32)' },
        { coords: [[8.112, 124.942], [8.128, 124.942], [8.128, 124.960], [8.112, 124.960]], color: 'rgba(107, 144, 83, 0.34)' },
        { coords: [[8.132, 124.855], [8.152, 124.855], [8.152, 124.872], [8.132, 124.872]], color: 'rgba(148, 178, 102, 0.32)' }
      ],
      streams: [
        // Alanib / Maagnao & Tagoloan watershed river network
        [[8.154, 124.884], [8.140, 124.891], [8.1335, 124.8940], [8.125, 124.901], [8.116, 124.912], [8.105, 124.928], [8.088, 124.948]],
        [[8.145, 124.918], [8.132, 124.915], [8.121, 124.911], [8.116, 124.912]],
        [[8.112, 124.880], [8.103, 124.895], [8.094, 124.912], [8.084, 124.932]]
      ],
      highways: [
        // Sayre Highway (N10) — Impasug-ong to Malaybalay corridor
        [[8.078, 124.944], [8.095, 124.936], [8.110, 124.934], [8.125, 124.938], [8.142, 124.943], [8.158, 124.948]],
        // Lantapan – Kibangay – Kaatuan Highland Road
        [[8.095, 124.936], [8.094, 124.920], [8.097, 124.904], [8.102, 124.888], [8.108, 124.874]],
        // Impasug-ong – Intavas Trailhead Access Road
        [[8.142, 124.943], [8.140, 124.930], [8.136, 124.922]],
        // Dalwangan Trailhead Access Road
        [[8.110, 124.934], [8.108, 124.921], [8.110, 124.910]]
      ],
      secondaryStreets: [
        // Local barangay & town grid streets around Impasug-ong, Dalwangan, Malaybalay & Lantapan
        [[8.144, 124.939], [8.146, 124.948]],
        [[8.139, 124.938], [8.141, 124.947]],
        [[8.113, 124.931], [8.114, 124.942]],
        [[8.107, 124.930], [8.108, 124.941]],
        [[8.091, 124.933], [8.092, 124.945]],
        [[8.096, 124.914], [8.102, 124.914]],
        [[8.135, 124.872], [8.144, 124.876]]
      ],
      trails: [
        // Main Mount Kitanglad Summit & Mossy Forest Ridge Trail (Intavas – Peak – Dalwangan)
        [[8.136, 124.922], [8.1325, 124.9165], [8.1245, 124.9185], [8.1175, 124.9110], [8.1135, 124.9045], [8.110, 124.910]],
        // Kitanglad – Dulang-Dulang Traverse Ridge Trail
        [[8.1325, 124.9165], [8.123, 124.922], [8.1145, 124.9215], [8.106, 124.919]],
        // Waterfall & Watershed Patrol Trail
        [[8.1135, 124.9045], [8.121, 124.899], [8.129, 124.896], [8.1335, 124.8940], [8.142, 124.889]],
        // Southern Steep Section & Kaatuan Spur Trail
        [[8.106, 124.919], [8.1015, 124.9245], [8.097, 124.904]]
      ],
      peaksAndLandmarks: [
        { name: 'Mt. Kitanglad Peak (2,899 m)', lat: 8.1325, lng: 124.9165, type: 'peak', elev: '2,899m' },
        { name: 'Mt. Dulang-Dulang (2,938 m)', lat: 8.1145, lng: 124.9215, type: 'peak', elev: '2,938m' },
        { name: 'Mossy Forest & Ridge', lat: 8.1258, lng: 124.9198, type: 'area', elev: '2,400m' },
        { name: 'Waterfall & Watershed', lat: 8.1355, lng: 124.8920, type: 'water', elev: '1,800m' },
        { name: 'Intavas Trailhead', lat: 8.1372, lng: 124.9235, type: 'trailhead' },
        { name: 'Dalwangan Trailhead', lat: 8.1095, lng: 124.9088, type: 'trailhead' },
        { name: 'Impasug-ong', lat: 8.1435, lng: 124.9445, type: 'town' },
        { name: 'Malaybalay', lat: 8.0885, lng: 124.9425, type: 'town' },
        { name: 'Lantapan', lat: 8.0935, lng: 124.9175, type: 'town' },
        { name: 'Dahilayan', lat: 8.1415, lng: 124.8735, type: 'town' },
        { name: 'Sayre Highway (N10)', lat: 8.1225, lng: 124.9395, type: 'road' }
      ]
    };

    function drawPolyline(coords, width, height, closePath = false) {
      if (!coords.length) return;
      ctx.beginPath();
      coords.forEach(([lat, lng], idx) => {
        const pt = latLngToScreen(lat, lng, width, height);
        if (idx === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      if (closePath) ctx.closePath();
    }

    function renderMap() {
      const rect = mapViewport.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      if (w <= 0 || h <= 0) return;

      // 1. Base Canvas Fill by Selected Map Layer
      if (mapState.layer === 'satellite') {
        const grad = ctx.createLinearGradient(0, 0, w, h);
        grad.addColorStop(0, '#12261b');
        grad.addColorStop(0.5, '#1b3827');
        grad.addColorStop(1, '#0f2017');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
      } else if (mapState.layer === 'topo') {
        ctx.fillStyle = '#f5f1e6';
        ctx.fillRect(0, 0, w, h);
      } else {
        // Classic OpenStreetMap warm off-white land tint
        ctx.fillStyle = '#f2efe9';
        ctx.fillRect(0, 0, w, h);
      }

      // 2. Lowland Agricultural Patchwork (prominent in Satellite & subtle in StreetMap)
      GEO_FEATURES.agriculturalPatchwork.forEach((patch) => {
        drawPolyline(patch.coords, w, h, true);
        if (mapState.layer === 'satellite') {
          ctx.fillStyle = patch.color;
          ctx.strokeStyle = 'rgba(187, 247, 208, 0.14)';
          ctx.lineWidth = 1;
          ctx.fill();
          ctx.stroke();
        } else if (mapState.layer === 'street') {
          ctx.fillStyle = 'rgba(224, 236, 212, 0.55)';
          ctx.fill();
        }
      });

      // 3. Mount Kitanglad Range Natural Park Protected Area Boundary
      drawPolyline(GEO_FEATURES.protectedParkPolygon, w, h, true);
      if (mapState.layer === 'satellite') {
        ctx.fillStyle = 'rgba(28, 77, 46, 0.65)';
        ctx.strokeStyle = 'rgba(134, 239, 172, 0.45)';
      } else if (mapState.layer === 'topo') {
        ctx.fillStyle = 'rgba(205, 228, 186, 0.54)';
        ctx.strokeStyle = 'rgba(63, 98, 18, 0.55)';
      } else {
        ctx.fillStyle = 'rgba(202, 232, 198, 0.72)';
        ctx.strokeStyle = 'rgba(29, 111, 66, 0.42)';
      }
      ctx.lineWidth = 2;
      ctx.fill();
      ctx.stroke();

      // 4. Dense Mossy Forest Zones
      GEO_FEATURES.mossyForestZones.forEach((zone) => {
        drawPolyline(zone, w, h, true);
        if (mapState.layer === 'satellite') {
          ctx.fillStyle = 'rgba(20, 62, 36, 0.72)';
        } else if (mapState.layer === 'topo') {
          ctx.fillStyle = 'rgba(163, 204, 145, 0.50)';
        } else {
          ctx.fillStyle = 'rgba(173, 216, 173, 0.58)';
        }
        ctx.fill();
      });

      // 5. Elevation Contours, Shaded Relief & Ridge Highlights
      const peaks = [
        { lat: 8.1325, lng: 124.9165, maxR: 0.030, label: '2,899m' },
        { lat: 8.1145, lng: 124.9215, maxR: 0.025, label: '2,938m' },
        { lat: 8.1280, lng: 124.8960, maxR: 0.021, label: '2,400m' }
      ];

      peaks.forEach((peak) => {
        const centerPt = latLngToScreen(peak.lat, peak.lng, w, h);
        const edgePt = latLngToScreen(peak.lat, peak.lng + peak.maxR, w, h);
        const radiusPx = Math.abs(edgePt.x - centerPt.x);
        const rings = mapState.layer === 'topo' ? 8 : 4;

        for (let i = rings; i >= 1; i--) {
          const r = (radiusPx * i) / rings;
          ctx.beginPath();
          ctx.ellipse(centerPt.x, centerPt.y, r * 1.18, r * 0.86, -0.35, 0, Math.PI * 2);
          if (mapState.layer === 'satellite') {
            // Sunlight ridge highlight on northwest face + canopy texture
            const ridgeGrad = ctx.createLinearGradient(
              centerPt.x - r, centerPt.y - r,
              centerPt.x + r, centerPt.y + r
            );
            ridgeGrad.addColorStop(0, 'rgba(110, 175, 130, 0.22)');
            ridgeGrad.addColorStop(1, 'rgba(10, 28, 18, 0.24)');
            ctx.fillStyle = ridgeGrad;
            ctx.strokeStyle = 'rgba(167, 243, 208, 0.14)';
            ctx.lineWidth = 1;
          } else if (mapState.layer === 'topo') {
            ctx.fillStyle = 'rgba(181, 148, 102, 0.06)';
            ctx.strokeStyle = i % 2 === 0 ? 'rgba(138, 94, 48, 0.62)' : 'rgba(138, 94, 48, 0.32)';
            ctx.lineWidth = i % 2 === 0 ? 1.5 : 0.95;
          } else {
            ctx.fillStyle = 'rgba(164, 209, 168, 0.18)';
            ctx.strokeStyle = 'rgba(94, 136, 102, 0.24)';
            ctx.lineWidth = 1;
          }
          ctx.fill();
          ctx.stroke();
        }

        // Contour elevation labels in Topographic trail mode
        if (mapState.layer === 'topo' && radiusPx > 45) {
          ctx.font = '600 9px Inter, system-ui, sans-serif';
          ctx.fillStyle = '#784b24';
          ctx.textAlign = 'left';
          ctx.fillText('2,400m', centerPt.x + radiusPx * 0.45, centerPt.y - 4);
          ctx.fillText('1,800m', centerPt.x + radiusPx * 0.78, centerPt.y + 12);
        }
      });

      // 6. Cartographic Coordinate Grid Lines
      ctx.save();
      ctx.strokeStyle = mapState.layer === 'satellite' ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.055)';
      ctx.lineWidth = 1;
      for (let lat = 8.07; lat <= 8.17; lat += 0.01) {
        const pt = latLngToScreen(lat, 124.91, w, h);
        ctx.beginPath();
        ctx.moveTo(0, pt.y);
        ctx.lineTo(w, pt.y);
        ctx.stroke();
      }
      for (let lng = 124.86; lng <= 124.96; lng += 0.01) {
        const pt = latLngToScreen(8.12, lng, w, h);
        ctx.beginPath();
        ctx.moveTo(pt.x, 0);
        ctx.lineTo(pt.x, h);
        ctx.stroke();
      }
      ctx.restore();

      // 7. Rivers & Watershed Streams
      GEO_FEATURES.streams.forEach((stream) => {
        drawPolyline(stream, w, h, false);
        ctx.strokeStyle = mapState.layer === 'satellite' ? '#38bdf8' : '#60a5fa';
        ctx.lineWidth = mapState.layer === 'topo' ? 3.2 : 2.8;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.stroke();
      });

      // 8. Secondary Local Streets (OSM-style white roads with grey casing)
      GEO_FEATURES.secondaryStreets.forEach((street) => {
        drawPolyline(street, w, h, false);
        ctx.strokeStyle = mapState.layer === 'satellite' ? 'rgba(15,23,42,0.65)' : '#cbd5e1';
        ctx.lineWidth = 4.2;
        ctx.lineCap = 'round';
        ctx.stroke();

        drawPolyline(street, w, h, false);
        ctx.strokeStyle = mapState.layer === 'satellite' ? 'rgba(241,245,249,0.75)' : '#ffffff';
        ctx.lineWidth = 2.4;
        ctx.stroke();
      });

      // 9. Major Highways & Trailhead Access Roads
      GEO_FEATURES.highways.forEach((road, idx) => {
        drawPolyline(road, w, h, false);
        ctx.strokeStyle = mapState.layer === 'satellite' ? 'rgba(15,23,42,0.85)' : '#94a3b8';
        ctx.lineWidth = idx === 0 ? 7.5 : 5.5;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.stroke();

        drawPolyline(road, w, h, false);
        ctx.strokeStyle = idx === 0
          ? (mapState.layer === 'satellite' ? '#fbbf24' : '#f59e0b')
          : (idx === 1 ? '#fde68a' : '#ffffff');
        ctx.lineWidth = idx === 0 ? 4.5 : 3.2;
        ctx.stroke();
      });

      // 10. Hiking & Patrol Trails (Dashed Path Lines)
      GEO_FEATURES.trails.forEach((trail) => {
        drawPolyline(trail, w, h, false);
        ctx.save();
        ctx.setLineDash([7, 5]);
        ctx.strokeStyle = mapState.layer === 'satellite' ? '#fde047' : '#b45309';
        ctx.lineWidth = 2.6;
        ctx.lineCap = 'round';
        ctx.stroke();
        ctx.restore();
      });

      // 11. Peaks, Trailheads, Towns & Highway Labels
      GEO_FEATURES.peaksAndLandmarks.forEach((lm) => {
        const pt = latLngToScreen(lm.lat, lm.lng, w, h);
        if (pt.x < -100 || pt.x > w + 100 || pt.y < -50 || pt.y > h + 50) return;

        if (lm.type === 'peak') {
          ctx.beginPath();
          ctx.moveTo(pt.x, pt.y - 8);
          ctx.lineTo(pt.x + 6.5, pt.y + 4);
          ctx.lineTo(pt.x - 6.5, pt.y + 4);
          ctx.closePath();
          ctx.fillStyle = mapState.layer === 'satellite' ? '#f8fafc' : '#1e293b';
          ctx.fill();
        } else if (lm.type === 'trailhead') {
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 4, 0, Math.PI * 2);
          ctx.fillStyle = '#1d6f42';
          ctx.fill();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.5;
          ctx.stroke();
        } else if (lm.type === 'town') {
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 3.5, 0, Math.PI * 2);
          ctx.fillStyle = mapState.layer === 'satellite' ? '#fbbf24' : '#475569';
          ctx.fill();
        }

        const isBold = lm.type === 'peak' || lm.type === 'town';
        ctx.font = `${isBold ? '700' : '600'} ${lm.type === 'town' ? '11.5px' : '10.5px'} Inter, system-ui, sans-serif`;
        ctx.textAlign = 'center';
        const textY = lm.type === 'peak' ? pt.y + 16 : (lm.type === 'trailhead' || lm.type === 'town' ? pt.y - 8 : pt.y + 4);

        ctx.lineWidth = 3.5;
        ctx.strokeStyle = mapState.layer === 'satellite' ? 'rgba(15, 23, 42, 0.88)' : 'rgba(255, 255, 255, 0.92)';
        ctx.strokeText(lm.name, pt.x, textY);

        ctx.fillStyle = mapState.layer === 'satellite'
          ? (lm.type === 'town' ? '#fde68a' : '#f1f5f9')
          : (lm.type === 'road' ? '#b45309' : '#1e293b');
        ctx.fillText(lm.name, pt.x, textY);
      });

      // 12. Update Scale Label based on Zoom
      const metersPerPx = (156543.03 * Math.cos((mapState.centerLat * Math.PI) / 180)) / Math.pow(2, mapState.zoom);
      const scaleMeters = Math.round(metersPerPx * 48);
      document.getElementById('scaleLabel').textContent = scaleMeters >= 1000
        ? `${(scaleMeters / 1000).toFixed(1)} km`
        : `${scaleMeters} m`;

      // 13. Reposition DOM Pins & Active Popup
      positionMapPinsAndPopup(w, h);
    }

    function positionMapPinsAndPopup(width, height) {
      const visibleReports = getFilteredReports();
      const pinEls = mapPinsLayer.querySelectorAll('[data-pin-id]');

      pinEls.forEach((el) => {
        const id = Number(el.dataset.pinId);
        const rep = visibleReports.find((r) => r.id === id);
        if (!rep) return;

        const pt = latLngToScreen(rep.coords[0], rep.coords[1], width, height);
        el.style.transform = `translate(${pt.x}px, ${pt.y}px)`;
      });

      if (mapState.selectedReportId !== null) {
        const selected = visibleReports.find((r) => r.id === mapState.selectedReportId);
        if (!selected) {
          closeMapPopup();
          return;
        }
        const pt = latLngToScreen(selected.coords[0], selected.coords[1], width, height);
        const popupW = mapPopup.offsetWidth || 288;
        const popupH = mapPopup.offsetHeight || 225;

        let left = pt.x - popupW / 2;
        let top = pt.y - popupH - 22;

        // Keep popup inside viewport bounds
        left = Math.max(12, Math.min(width - popupW - 12, left));
        if (top < 12) {
          top = Math.min(height - popupH - 12, pt.y + 18);
        }

        mapPopup.style.left = `${left}px`;
        mapPopup.style.top = `${top}px`;
      }
    }

    function openMapPopup(reportId) {
      const report = reports.find((r) => r.id === reportId);
      if (!report) return;

      mapState.selectedReportId = reportId;
      const meta = CATEGORY_META[report.category];

      const popupPhotoEl = document.getElementById('popupPhoto');
      popupPhotoEl.dataset.fallbackApplied = 'false';
      popupPhotoEl.onerror = () => handlePhotoFallback(popupPhotoEl, report.fallbackTheme || 'mossy', report.fallbackLabel || report.area);
      popupPhotoEl.src = report.photo;
      const badge = document.getElementById('popupBadge');
      badge.textContent = `${meta.icon} ${meta.label}`;
      badge.className = `absolute bottom-2 left-2 text-[11px] font-bold px-2.5 py-0.5 rounded-full border shadow-xs ${meta.badgeClass}`;

      document.getElementById('popupArea').textContent = `📍 ${report.area}`;
      document.getElementById('popupTime').textContent = report.time;
      document.getElementById('popupTitle').textContent = report.title;
      document.getElementById('popupDesc').textContent = report.description;
      document.getElementById('popupCoords').textContent = `Approx. ${report.coords[0].toFixed(4)}° N, ${report.coords[1].toFixed(4)}° E`;

      mapPopup.classList.remove('hidden');

      // Highlight selected pin
      mapPinsLayer.querySelectorAll('[data-pin-id]').forEach((pin) => {
        const isSelected = Number(pin.dataset.pinId) === reportId;
        pin.classList.toggle('z-20', isSelected);
        pin.classList.toggle('scale-125', isSelected);
      });

      const rect = mapViewport.getBoundingClientRect();
      positionMapPinsAndPopup(rect.width, rect.height);
    }

    function closeMapPopup() {
      mapState.selectedReportId = null;
      mapPopup.classList.add('hidden');
      mapPinsLayer.querySelectorAll('[data-pin-id]').forEach((pin) => {
        pin.classList.remove('z-20', 'scale-125');
      });
    }

    document.getElementById('closePopupBtn').addEventListener('click', (e) => {
      e.stopPropagation();
      closeMapPopup();
    });

    // Smooth Pan & Zoom Animation
    function animateMapTo(targetLat, targetLng, targetZoom) {
      if (mapState.animFrame) cancelAnimationFrame(mapState.animFrame);

      const startLat = mapState.centerLat;
      const startLng = mapState.centerLng;
      const startZoom = mapState.zoom;
      const duration = 380;
      const startTime = performance.now();

      function step(now) {
        const elapsed = now - startTime;
        const t = Math.min(1, elapsed / duration);
        const ease = 1 - Math.pow(1 - t, 3); // cubic ease-out

        mapState.centerLat = startLat + (targetLat - startLat) * ease;
        mapState.centerLng = startLng + (targetLng - startLng) * ease;
        mapState.zoom = startZoom + (targetZoom - startZoom) * ease;
        renderMap();

        if (t < 1) {
          mapState.animFrame = requestAnimationFrame(step);
        } else {
          mapState.animFrame = null;
        }
      }

      mapState.animFrame = requestAnimationFrame(step);
    }

    // Map Zoom Controls (+ / − / Reset)
    document.getElementById('zoomInBtn').addEventListener('click', () => {
      const nextZoom = Math.min(mapState.maxZoom, mapState.zoom + 0.75);
      animateMapTo(mapState.centerLat, mapState.centerLng, nextZoom);
    });

    document.getElementById('zoomOutBtn').addEventListener('click', () => {
      const nextZoom = Math.max(mapState.minZoom, mapState.zoom - 0.75);
      animateMapTo(mapState.centerLat, mapState.centerLng, nextZoom);
    });

    document.getElementById('resetViewBtn').addEventListener('click', () => {
      closeMapPopup();
      animateMapTo(DEFAULT_CENTER.lat, DEFAULT_CENTER.lng, DEFAULT_ZOOM);
    });

    // Pointer Drag / Pan Support (Mouse + Touch)
    mapViewport.addEventListener('pointerdown', (e) => {
      if (leafletWeatherApp.map) return;
      if (e.target.closest('button') || e.target.closest('#mapPopup') || e.target.closest('[data-pin-id]')) {
        return;
      }
      if (mapState.animFrame) cancelAnimationFrame(mapState.animFrame);
      mapState.isDragging = true;
      mapState.dragStartX = e.clientX;
      mapState.dragStartY = e.clientY;
      mapState.dragStartLat = mapState.centerLat;
      mapState.dragStartLng = mapState.centerLng;
      mapViewport.setPointerCapture(e.pointerId);
    });

    mapViewport.addEventListener('pointermove', (e) => {
      if (leafletWeatherApp.map || !mapState.isDragging) return;
      const dx = e.clientX - mapState.dragStartX;
      const dy = e.clientY - mapState.dragStartY;

      const startWorldX = lngToWorldX(mapState.dragStartLng, mapState.zoom);
      const startWorldY = latToWorldY(mapState.dragStartLat, mapState.zoom);

      mapState.centerLng = worldXToLng(startWorldX - dx, mapState.zoom);
      mapState.centerLat = worldYToLat(startWorldY - dy, mapState.zoom);
      renderMap();
    });

    function endDrag(e) {
      if (leafletWeatherApp.map || !mapState.isDragging) return;
      mapState.isDragging = false;
      if (e && e.pointerId !== undefined && mapViewport.hasPointerCapture(e.pointerId)) {
        mapViewport.releasePointerCapture(e.pointerId);
      }
    }
    mapViewport.addEventListener('pointerup', endDrag);
    mapViewport.addEventListener('pointercancel', endDrag);

    // --- Layer Switcher (StreetMap / Topographic trail / Satellite) ---
    const LAYER_SUBTITLES = {
      street: 'StreetMap · Bukidnon highlands',
      topo: 'Topographic trail · Contour & ridge view',
      satellite: 'Satellite · Highland canopy & watershed'
    };

    document.querySelectorAll('.layer-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.layer-btn').forEach((b) => {
          b.classList.remove('bg-white', 'text-slate-900', 'shadow-sm');
          b.classList.add('text-slate-600');
        });
        btn.classList.add('bg-white', 'text-slate-900', 'shadow-sm');
        btn.classList.remove('text-slate-600');

        mapState.layer = btn.dataset.layer;
        document.getElementById('mapModeSubtitle').textContent = LAYER_SUBTITLES[mapState.layer] || '';
        renderMap();
      });
    });

    // --- Category Filter & Reports Rendering ---
    let currentFilter = 'all';

    function getFilteredReports() {
      return currentFilter === 'all'
        ? reports
        : reports.filter((r) => r.category === currentFilter);
    }

    function renderReportsAndPins() {
      const filtered = getFilteredReports();

      // Build interactive DOM pins on the map
      mapPinsLayer.innerHTML = filtered.map((report) => {
        const meta = CATEGORY_META[report.category];
        const isSelected = mapState.selectedReportId === report.id;
        return `
          <button
            type="button"
            data-pin-id="${report.id}"
            title="${escapeHtml(report.title)} (${escapeHtml(report.area)})"
            aria-label="${escapeHtml(report.title)}"
            class="pointer-events-auto absolute top-0 left-0 -ml-4 -mt-8 flex flex-col items-center group cursor-pointer transition-transform duration-150 ${isSelected ? 'z-20 scale-125' : 'z-10 hover:scale-115'}"
          >
            <span
              style="background-color:${meta.color}; box-shadow: 0 4px 12px ${meta.ringColor};"
              class="w-8 h-8 rounded-full border-2 border-white text-white text-xs font-bold flex items-center justify-center shadow-md"
            >
              ${meta.icon}
            </span>
            <span
              style="border-top-color:${meta.color};"
              class="w-0 h-0 border-x-[5px] border-x-transparent border-t-[6px] -mt-0.5"
            ></span>
          </button>
        `;
      }).join('');

      // Attach click handlers to pins
      mapPinsLayer.querySelectorAll('[data-pin-id]').forEach((pinBtn) => {
        pinBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          const id = Number(pinBtn.dataset.pinId);
          openMapPopup(id);
        });
      });

      // Build Report Cards Grid
      const grid = document.getElementById('reportsGrid');
      if (filtered.length === 0) {
        grid.innerHTML = `
          <div class="col-span-full bg-white border border-slate-200 rounded-2xl p-8 text-center text-sm text-slate-500">
            No reports in this category yet. Click <strong>"Show all reports"</strong> or submit a new patrol report.
          </div>
        `;
      } else {
        grid.innerHTML = filtered.map((report) => {
          const meta = CATEGORY_META[report.category];
          const fbTheme = escapeHtml(report.fallbackTheme || 'mossy');
          const fbLabel = escapeHtml(report.fallbackLabel || `Mount Kitanglad · ${report.area}`);
          return `
            <article class="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col justify-between hover:border-slate-300 transition">
              <div>
                <div class="relative h-40 bg-slate-100 overflow-hidden">
                  <img
                    src="${report.photo}"
                    alt="Mount Kitanglad reference view of ${escapeHtml(report.area)}"
                    onerror="handlePhotoFallback(this, '${fbTheme}', '${fbLabel}')"
                    class="w-full h-full object-cover"
                  />
                  <span class="absolute bottom-2 left-2 bg-slate-900/75 text-white text-[11px] font-medium px-2.5 py-0.5 rounded-full backdrop-blur-xs">
                    Mount Kitanglad reference · sample view
                  </span>
                </div>

                <div class="p-4">
                  <div class="flex items-center justify-between gap-2 mb-2">
                    <span class="inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-0.5 rounded-full border ${meta.badgeClass}">
                      <span>${meta.icon}</span>
                      <span>${meta.label}</span>
                    </span>
                    <span class="text-xs font-medium text-slate-500">${escapeHtml(report.time)}</span>
                  </div>

                  <h3 class="text-base font-bold text-slate-900 leading-snug mb-1.5">
                    ${escapeHtml(report.title)}
                  </h3>
                  <p class="text-sm text-slate-600 leading-relaxed">
                    ${escapeHtml(report.description)}
                  </p>
                </div>
              </div>

              <div class="px-4 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-2">
                <span class="text-xs font-semibold text-slate-700 truncate">
                  📍 ${escapeHtml(report.area)}
                </span>
                <button
                  type="button"
                  onclick="focusMapPin(${report.id})"
                  class="flex-shrink-0 inline-flex items-center gap-1 text-xs font-bold text-forest-700 hover:text-forest-900 bg-forest-50 hover:bg-forest-100 border border-forest-200 px-3 py-1.5 rounded-lg transition cursor-pointer"
                >
                  View map pin →
                </button>
              </div>
            </article>
          `;
        }).join('');
      }

      document.getElementById('updatesCountBadge').textContent = `${filtered.length} ${filtered.length === 1 ? 'update' : 'updates'}`;
      document.getElementById('statReportsCount').textContent = String(reports.length);
      document.getElementById('statReportsLabel').textContent = reports.length === 5 ? 'sample reports' : 'community reports';

      renderMap();
    }

    // --- Focus Pin on Map when clicking "View map pin →" ---
    window.focusMapPin = function (reportId) {
      const report = reports.find((r) => r.id === reportId);
      if (!report) return;

      document.getElementById('mapSection').scrollIntoView({ behavior: 'smooth', block: 'center' });
      openMapPopup(reportId);
      animateMapTo(report.coords[0] + 0.0035, report.coords[1], 14.8);
    };

    // --- Category Filter Pills ---
    function setCategoryFilter(category) {
      currentFilter = category;
      document.querySelectorAll('.filter-pill').forEach((pill) => {
        const isActive = pill.dataset.filter === category;
        if (isActive) {
          pill.classList.add('bg-forest-600', 'text-white', 'border-forest-600');
          pill.classList.remove('bg-white', 'text-slate-700', 'border-slate-200');
        } else {
          pill.classList.remove('bg-forest-600', 'text-white', 'border-forest-600');
          pill.classList.add('bg-white', 'text-slate-700', 'border-slate-200');
        }
      });
      closeMapPopup();
      renderReportsAndPins();
    }

    document.querySelectorAll('.filter-pill').forEach((pill) => {
      pill.addEventListener('click', () => setCategoryFilter(pill.dataset.filter));
    });

    document.getElementById('showAllReportsBtn').addEventListener('click', () => {
      setCategoryFilter('all');
      animateMapTo(DEFAULT_CENTER.lat, DEFAULT_CENTER.lng, DEFAULT_ZOOM);
      showToast('Showing all trail incident reports on the map.');
    });

    // --- Render Gallery & Lightbox ---
    function renderGallery() {
      const galleryGrid = document.getElementById('galleryGrid');
      galleryGrid.innerHTML = GALLERY_ITEMS.map((item, idx) => `
        <figure
          onclick="openLightbox(${idx})"
          class="group bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition cursor-pointer"
        >
          <div class="relative h-48 overflow-hidden bg-slate-100">
            <img
              src="${item.src}"
              alt="${escapeHtml(item.caption)}"
              onerror="handlePhotoFallback(this, '${escapeHtml(item.fallbackTheme)}', '${escapeHtml(item.fallbackLabel)}')"
              class="w-full h-full object-cover group-hover:scale-105 transition duration-300"
            />
            <span class="absolute top-2.5 right-2.5 bg-slate-900/70 text-white text-[11px] font-semibold px-2.5 py-1 rounded-full">
              Click to enlarge
            </span>
          </div>
          <figcaption class="p-3.5 text-xs sm:text-sm font-medium text-slate-700">
            ${escapeHtml(item.caption)}
          </figcaption>
          <p class="px-3.5 pb-3.5 text-[11px] text-slate-500"><a href="${item.creditUrl}" target="_blank" rel="noopener noreferrer" class="underline hover:text-forest-700">${escapeHtml(item.credit)}</a></p>
        </figure>
      `).join('');
    }

    const lightboxModal = document.getElementById('lightboxModal');
    window.openLightbox = function (index) {
      const item = GALLERY_ITEMS[index];
      if (!item) return;
      const lbImg = document.getElementById('lightboxImg');
      lbImg.dataset.fallbackApplied = 'false';
      lbImg.onerror = () => handlePhotoFallback(lbImg, item.fallbackTheme, item.fallbackLabel);
      lbImg.src = item.src;
      document.getElementById('lightboxCaption').textContent = item.caption;
      lightboxModal.classList.remove('hidden');
    };

    document.getElementById('closeLightboxBtn').addEventListener('click', () => {
      lightboxModal.classList.add('hidden');
    });
    lightboxModal.addEventListener('click', (e) => {
      if (e.target === lightboxModal) lightboxModal.classList.add('hidden');
    });

    // --- Make a Report Modal Logic ---
    const reportModal = document.getElementById('reportModal');
    const photoUploadInput = document.getElementById('photoUpload');
    let uploadedPhotoDataUrl = null;

    document.getElementById('openReportBtn').addEventListener('click', () => {
      reportModal.classList.remove('hidden');
    });

    function closeReportModal() {
      reportModal.classList.add('hidden');
    }

    document.getElementById('closeReportModalBtn').addEventListener('click', closeReportModal);
    document.getElementById('cancelReportBtn').addEventListener('click', closeReportModal);
    reportModal.addEventListener('click', (e) => {
      if (e.target === reportModal) closeReportModal();
    });

    photoUploadInput.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) {
        uploadedPhotoDataUrl = null;
        document.getElementById('fileLabelText').textContent = 'Upload photo...';
        return;
      }
      document.getElementById('fileLabelText').textContent = file.name.slice(0, 18);
      const reader = new FileReader();
      reader.onload = () => {
        uploadedPhotoDataUrl = reader.result;
      };
      reader.readAsDataURL(file);
    });

    document.getElementById('reportForm').addEventListener('submit', (e) => {
      e.preventDefault();

      const category = document.getElementById('incidentType').value;
      const area = document.getElementById('incidentArea').value;
      const title = document.getElementById('incidentTitle').value.trim();
      const details = document.getElementById('incidentDetails').value.trim();
      const preset = document.getElementById('photoPreset').value;

      if (!title) { document.getElementById('incidentTitle').focus(); showToast('Please enter a short summary.'); return; }
      if (!details) { document.getElementById('incidentDetails').focus(); showToast('Please enter report details.'); return; }

      const baseCoords = AREA_COORDS[area] || [8.118, 124.91];
      const jitterLat = (Math.random() - 0.5) * 0.005;
      const jitterLng = (Math.random() - 0.5) * 0.005;
      const coords = [
        Number((baseCoords[0] + jitterLat).toFixed(5)),
        Number((baseCoords[1] + jitterLng).toFixed(5))
      ];

      let photoUri = uploadedPhotoDataUrl;
      let fallbackTheme = 'mossy';
      let fallbackLabel = `Mount Kitanglad · ${area}`;
      if (!photoUri) {
        if (preset === 'mossy') {
          photoUri = KITANGLAD_SCENES.mossyForest;
          fallbackTheme = 'mossy';
          fallbackLabel = `Mount Kitanglad · ${area}`;
        } else if (preset === 'ridge') {
          photoUri = KITANGLAD_SCENES.galleryPanimahawa;
          fallbackTheme = 'panimahawa';
          fallbackLabel = `Kitanglad Range · ${area}`;
        } else if (preset === 'sunrise') {
          photoUri = KITANGLAD_SCENES.gallerySunrise;
          fallbackTheme = 'sunrise';
          fallbackLabel = `Mount Kitanglad Range · ${area}`;
        } else {
          const areaPhotoMap = {
            'Mossy forest and ridge': KITANGLAD_SCENES.mossyForest,
            'Mount Kitanglad trail': KITANGLAD_SCENES.kitangladTrail,
            'Waterfall and watershed': KITANGLAD_SCENES.waterfallWatershed,
            'Other / nearby': KITANGLAD_SCENES.otherNearby
          };
          const areaThemeMap = {
            'Mossy forest and ridge': 'mossy',
            'Mount Kitanglad trail': 'trail',
            'Waterfall and watershed': 'waterfall',
            'Other / nearby': 'steep'
          };
          photoUri = areaPhotoMap[area] || KITANGLAD_SCENES.mossyForest;
          fallbackTheme = areaThemeMap[area] || 'mossy';
          fallbackLabel = `Mount Kitanglad · ${area}`;
        }
      }

      const newReport = {
        id: Date.now(),
        category,
        title,
        time: 'Just now',
        description: details,
        area,
        coords,
        photo: photoUri,
        fallbackTheme,
        fallbackLabel
      };

      reports.unshift(newReport);
      setCategoryFilter('all');
      closeReportModal();

      e.target.reset();
      uploadedPhotoDataUrl = null;
      document.getElementById('fileLabelText').textContent = 'Upload photo...';

      focusMapPin(newReport.id);
      showToast(`Pinned "${title}" at ${area}.`);
    });

    // --- Utilities ---
    function escapeHtml(str) {
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }

    let toastTimer = null;
    function showToast(message) {
      const banner = document.getElementById('toastBanner');
      document.getElementById('toastText').textContent = message;
      banner.classList.remove('hidden');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        banner.classList.add('hidden');
      }, 3600);
    }

    // Initialize on load and resize
    window.addEventListener('resize', resizeMapCanvas);
    window.addEventListener('load', () => {
      renderReportsAndPins();
      renderGallery();
      resizeMapCanvas();
    });
