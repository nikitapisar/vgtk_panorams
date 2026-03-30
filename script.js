
let map = null;
let panoramaViewer = null;
let boundsPolygon = null;


const MAP_CONFIG = {
    
    bounds: {
        northEast: [55.20100, 30.252012],  
        southWest: [55.1980, 30.260985]   
    },
    
    
    center: [55.199497, 30.256696],
    
    
    minZoom: 16,
    maxZoom: 100,
    
    
    panoramaPoints: [
        {
            id: 1,
            coords: [55.1997, 30.257785],
            title: "Вход в главный корпус",
            panorama: "./images/main_building.jpg",
            description: "Панорама главного входа"
        },
        {
            id: 2,
            coords: [55.199826, 30.259365],
            title: "Вход во 2-й корпус",
            panorama: "./images/semi_building.jpg",
            description: "Панорама внутреннего пространства"
        },
    ]
};


function initMap() {
    
    map = L.map('map', {
        center: MAP_CONFIG.center,
        zoom: MAP_CONFIG.minZoom,
        minZoom: MAP_CONFIG.minZoom,
        maxZoom: MAP_CONFIG.maxZoom,
        maxBounds: L.latLngBounds(
            MAP_CONFIG.bounds.southWest,
            MAP_CONFIG.bounds.northEast
        ),
        maxBoundsViscosity: 0.5
    });
    
    
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: MAP_CONFIG.maxZoom
    }).addTo(map);
    
    
    L.control.fullscreen({
        position: 'topright',
        title: 'Полный экран',
        titleCancel: 'Выйти из полного экрана',
        forceSeparateButton: true
    }).addTo(map);
    
    
    // drawBounds();
    
    
    addPanoramaPoints();
    
    
    L.control.scale({ imperial: false }).addTo(map);
    
    
    map.on('drag', checkBounds);
    map.on('zoomend', checkBounds);
}


// function drawBounds() {
//     const bounds = [
//         MAP_CONFIG.bounds.northEast,
//         [MAP_CONFIG.bounds.northEast[0], MAP_CONFIG.bounds.southWest[1]],
//         MAP_CONFIG.bounds.southWest,
//         [MAP_CONFIG.bounds.southWest[0], MAP_CONFIG.bounds.northEast[1]],
//         MAP_CONFIG.bounds.northEast
//     ];
    
//     boundsPolygon = L.polygon(bounds, {
//         className: 'bounds-polygon',
//         fillColor: '#ff4444',
//         color: '#ff4444',
//         weight: 3,
//         opacity: 0.7,
//         fillOpacity: 0.1,
//         dashArray: '10, 10'
//     }).addTo(map);
    
    
//     L.popup()
//         .setLatLng([MAP_CONFIG.bounds.northEast[0] - 0.0001, MAP_CONFIG.bounds.northEast[1] - 0.0002])
//         .setContent('Границы доступной территории')
//         .openOn(map);
// }


function checkBounds() {
    const mapBounds = map.getBounds();
    const allowedBounds = L.latLngBounds(
        MAP_CONFIG.bounds.southWest,
        MAP_CONFIG.bounds.northEast
    );
    
    
    if (!allowedBounds.contains(mapBounds)) {
        map.fitBounds(allowedBounds);
    }
}


function addPanoramaPoints() {
    MAP_CONFIG.panoramaPoints.forEach(point => {
        
        const panoramaIcon = L.divIcon({
            className: 'panorama-marker',
            html: `<div style="width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; font-weight: bold; color: white;">${point.id}</div>`,
            iconSize: [30, 30],
            iconAnchor: [15, 15],
            popupAnchor: [0, -15]
        });
        
        
        const marker = L.marker(point.coords, { 
            icon: panoramaIcon,
            title: point.title
        }).addTo(map);
        
        
        marker.bindPopup(`
            <div style="text-align: center; padding: 10px;">
                <h3 style="margin: 0 0 10px 0; color: #333;">${point.title}</h3>
                <p style="margin: 0 0 15px 0; color: #666;">${point.description}</p>
                <button onclick="showPanorama('${point.panorama}', '${point.title}')" 
                        style="padding: 8px 16px; background: #4CAF50; color: white; border: none; border-radius: 4px; cursor: pointer;">
                    Открыть панораму 360°
                </button>
            </div>
        `);
        
        
        marker.on('click', function() {
            showPanorama(point.panorama, point.title);
        });
    });
}


function showPanorama(panoramaUrl, title) {
    
    const img = new Image();
    img.onload = function() {
        console.log('Загружаем панораму:', panoramaUrl, 'Размер:', img.width, 'x', img.height);
        

        document.getElementById('map-container').style.display = 'none';
        
        
        const container = document.getElementById('panorama-container');
        container.style.display = 'block';
        
        
        const pannellumDiv = document.getElementById('pannellum-container');
        pannellumDiv.innerHTML = '';
        
        
        panoramaViewer = pannellum.viewer('pannellum-container', {
            "type": "equirectangular",
            "panorama": panoramaUrl,
            "autoLoad": true,
            "autoRotate": -1, 
            "showControls": true,
            "mouseZoom": true,
            "compass": true,
            "title": title,
            "author": "Интерактивная карта",
            "hotSpotDebug": false,
            "hotSpots": [
                {
                    "pitch": -10,
                    "yaw": 0,
                    "type": "info",
                    "text": `<strong>${title}</strong><br>Используйте мышь для осмотра`
                },
                {
                    "pitch": 0,
                    "yaw": 180,
                    "type": "scene",
                    "sceneId": "back-to-map",
                    "text": "Вернуться к карте",
                    "clickHandlerFunc": hidePanorama
                }
            ]
        });
        
        
        window.scrollTo({
            top: container.offsetTop - 20,
            behavior: 'smooth'
        });
    };
    
    img.onerror = function() {
        alert('Не удалось загрузить панораму: ' + panoramaUrl + '\nПроверьте путь к файлу.');
        hidePanorama();
    };
    
    img.src = panoramaUrl;
}


function hidePanorama() {
    
    document.getElementById('panorama-container').style.display = 'none';
    
    
    document.getElementById('map-container').style.display = 'block';
    
    
    if (panoramaViewer) {
        panoramaViewer.destroy();
        panoramaViewer = null;
    }
    
    
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
}


document.addEventListener('DOMContentLoaded', function() {
    initMap();
    
    
    console.log('Проверка файлов...');
    const filesToCheck = MAP_CONFIG.panoramaPoints.map(p => p.panoroma);
    filesToCheck.forEach(file => {
        const img = new Image();
        img.onload = () => console.log('✓', file);
        img.onerror = () => console.warn('✗ Файл не найден:', file);
        img.src = file;
    });
});