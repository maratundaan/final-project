# Mount Kitanglad Patrol: Incident Report using StreetMap

Ang Mount Kitanglad Patrol kay web application nga nagpakita sa mga
gi-report nga insidente sulod sa Mount Kitanglad Range sa Bukidnon.
Ang matag report naay pin sa interactive nga mapa aron dali makita ang
lokasyon sa insidente ug ang kasamtangang panahon didto.


## Features
- Interactive nga mapa gamit ang Leaflet nga naka-center sa Mount Kitanglad Range
- Tulo ka map layers: Street (OpenStreetMap), Topographic (OpenTopoMap), ug Satellite (Esri World Imagery)
- Incident markers nga lahi ang icon ug kolor kada category
- Popup sa matag marker nga nagpakita sa title, description, ug lokasyon
- Pag-filter sa mga report nga makita sa mapa
- Live weather (temperatura, conditions, humidity, hangin) sa gipili nga lokasyon gamit ang OpenWeather API
- Pag-klik sa mapa o sa marker aron pilion ang lokasyon sa weather


## Technologies Used
- HTML, CSS, JavaScript
- Leaflet (map library)
- OpenStreetMap, OpenTopoMap, ug Esri tiles
- OpenWeather API (current weather)
- Git ug GitHub para sa version control


## How to Run
1. I-clone ang repo:
   git clone https://github.com/aravelladagunlay/final-project.git  
2. Abri ang folder: 
   cd final-project 
3. I-double click ang `index.html` aron ma-open sa browser.
4. Kinahanglan ug internet para mo-load ang mapa.
5. Para sa weather, butangi ang imong OpenWeather API key sa API key field, dayon i-click ang "Get weather".


## Team Members
- Aravella Dagunlay
- Marancil Tundaan
