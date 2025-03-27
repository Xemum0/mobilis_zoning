import { useEffect, useRef, useState } from 'react';
import useRealtime from '../../hooks/useRealtime';

// Component for the Real-time Map
const MapComponent = ({ salesPoints = [], zones = [], paths = [] }) => {
  const mapRef = useRef(null);
  const [map, setMap] = useState(null);
  const [markers, setMarkers] = useState([]);
  const [zonePolygons, setZonePolygons] = useState([]);
  const [pathLines, setPathLines] = useState([]);
  const [cviMarkers, setCviMarkers] = useState([]);
  const [isMapReady, setIsMapReady] = useState(false);
  const [selectedCvi, setSelectedCvi] = useState(null);
  
  const { cviLocations } = useRealtime(); // Custom hook to get real-time CVI locations

  // Algeria map bounds
  const ALGERIA_BOUNDS = {
    minLat: 18.96,
    maxLat: 37.09,
    minLng: -4.67,
    maxLng: 10.99,
  };

  // Initialize map
  useEffect(() => {
    if (mapRef.current?._leaflet_id) {
      return;
    }

    // Add Leaflet CSS
    const leafletCss = document.createElement("link");
    leafletCss.rel = "stylesheet";
    leafletCss.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
    document.head.appendChild(leafletCss);

    const initMap = () => {
      const L = window.L;
      if (!L) return;

      // Clear any existing map instance
      if (mapRef.current?._leaflet_id) {
        mapRef.current._leaflet_id = null;
      }

      const newMap = L.map("map", {
        zoomAnimation: false,
        fadeAnimation: false,
        markerZoomAnimation: false,
        preferCanvas: true,
      }).setView([28.0339, 1.6596], 6); // Center on Algeria

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "© OpenStreetMap contributors",
      }).addTo(newMap);

      // Wait for map to be ready
      newMap.whenReady(() => {
        setMap(newMap);
        setIsMapReady(true);
      });

      return newMap;
    };

    // Load Leaflet script
    const script = document.createElement("script");
    script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
    script.onload = initMap;
    document.head.appendChild(script);

    return () => {
      if (map) {
        map.remove();
      }
      document.head.removeChild(leafletCss);
      const scriptEl = document.querySelector('script[src*="leaflet.js"]');
      if (scriptEl) {
        document.head.removeChild(scriptEl);
      }
    };
  }, []);

  // Handle sales points markers
  useEffect(() => {
    if (!map || !isMapReady || !salesPoints.length) return;
    const L = window.L;

    // Clear existing markers
    markers.forEach((marker) => marker.remove());

    const isValidCoordinate = (lat, lng) => {
      return (
        !isNaN(lat) &&
        !isNaN(lng) &&
        lat >= ALGERIA_BOUNDS.minLat &&
        lat <= ALGERIA_BOUNDS.maxLat &&
        lng >= ALGERIA_BOUNDS.minLng &&
        lng <= ALGERIA_BOUNDS.maxLng
      );
    };

    const validMarkers = salesPoints
      .filter((point) => {
        const lat = parseFloat(point.latitude);
        const lng = parseFloat(point.longitude);
        return isValidCoordinate(lat, lng);
      })
      .map((point) => {
        const lat = parseFloat(point.latitude);
        const lng = parseFloat(point.longitude);
        
        // Create custom icon for sales points
        const salesPointIcon = L.divIcon({
          html: `<div class="bg-blue-500 rounded-full h-3 w-3 border-2 border-white"></div>`,
          className: 'custom-div-icon',
          iconSize: [10, 10],
          iconAnchor: [5, 5]
        });
        
        return L.marker([lat, lng], { icon: salesPointIcon })
          .bindPopup(`
            <div class="p-2">
              <h3 class="font-bold">${point.name || "Point de vente"}</h3>
              <p>${point.city || ""}</p>
            </div>
          `)
          .addTo(map);
      });

    setMarkers(validMarkers);

    // Fit bounds if we have valid markers
    if (validMarkers.length > 0) {
      const bounds = L.latLngBounds(validMarkers.map((m) => m.getLatLng()));
      map.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [map, isMapReady, salesPoints]);

  // Handle zones
  useEffect(() => {
    if (!map || !isMapReady || !zones.length) return;
    const L = window.L;

    zonePolygons.forEach((polygon) => polygon.remove());
    const newPolygons = [];

    zones.forEach((zone, index) => {
      if (!zone.points?.length) return;

      const polygonPoints = zone.points
        .map((point) => [
          parseFloat(point.latitude),
          parseFloat(point.longitude),
        ])
        .filter(([lat, lng]) => !isNaN(lat) && !isNaN(lng));

      if (polygonPoints.length > 2) {
        try {
          const polygon = L.polygon(polygonPoints, {
            color: zone.color || `hsl(${(index * 137.5) % 360}, 50%, 50%)`,
            fillOpacity: 0.2,
            weight: 2,
            smoothFactor: 1,
            interactive: true,
          }).addTo(map);

          polygon.bindPopup(`
            <div class="p-2">
              <h3 class="font-bold">${zone.label}</h3>
              <p>${zone.points.length} points de vente</p>
              <p>Responsable: ${zone.manager || "Non assigné"}</p>
            </div>
          `);
          newPolygons.push(polygon);
        } catch (error) {
          console.warn(`Error creating zone ${zone.label}:`, error);
        }
      }
    });

    setZonePolygons(newPolygons);
  }, [map, isMapReady, zones]);

  // Handle paths
  useEffect(() => {
    if (!map || !isMapReady || !paths.length) return;
    const L = window.L;

    pathLines.forEach((line) => {
      if (line && typeof line.remove === "function") {
        try {
          line.remove();
        } catch (e) {
          console.warn("Error removing path:", e);
        }
      }
    });

    const newLines = [];
    const pathColors = [
      "#FF4136", "#FF851B", "#FFDC00", "#2ECC40", 
      "#0074D9", "#B10DC9", "#FF4081", "#00BCD4",
    ];

    paths.forEach((path, index) => {
      if (!Array.isArray(path) || path.length < 2) return;

      const pathPoints = path
        .map((point) => {
          const lat = parseFloat(point.latitude);
          const lng = parseFloat(point.longitude);
          if (isNaN(lat) || isNaN(lng)) return null;
          if (lat < ALGERIA_BOUNDS.minLat || lat > ALGERIA_BOUNDS.maxLat) return null;
          if (lng < ALGERIA_BOUNDS.minLng || lng > ALGERIA_BOUNDS.maxLng) return null;
          return [lat, lng];
        })
        .filter(Boolean);

      if (pathPoints.length < 2) return;

      try {
        const pathColor = pathColors[index % pathColors.length];

        // Create path
        const line = L.polyline(pathPoints, {
          color: pathColor,
          weight: 3,
          opacity: 0.8,
          smoothFactor: 1,
          noClip: true,
          interactive: true,
        }).addTo(map);

        // Calculate distance
        const distance = pathPoints.reduce((total, point, i) => {
          if (i === 0) return 0;
          return total + L.latLng(pathPoints[i - 1]).distanceTo(L.latLng(point));
        }, 0);

        line.bindPopup(`
          <div class="p-2">
            <h3 class="font-bold">Itinéraire ${index + 1}</h3>
            <p>Distance: ${(distance / 1000).toFixed(2)} km</p>
            <p>Points de vente: ${pathPoints.length}</p>
          </div>
        `);

        newLines.push(line);
      } catch (error) {
        console.warn(`Error creating path ${index}:`, error);
      }
    });

    setPathLines(newLines);
  }, [map, isMapReady, paths]);

  // Handle real-time CVI locations
  useEffect(() => {
    if (!map || !isMapReady || !cviLocations) return;
    const L = window.L;

    // Clear existing CVI markers
    cviMarkers.forEach((marker) => marker.remove());
    
    const newCviMarkers = cviLocations.map(cvi => {
      // Custom icon for commercial representatives
      const cviIcon = L.divIcon({
        html: `
          <div class="relative">
            <div class="bg-green-500 rounded-full h-6 w-6 border-2 border-white flex items-center justify-center text-white text-xs font-bold shadow-md">
              ${cvi.name.charAt(0)}
            </div>
            ${cvi.status === 'active' ? '<div class="absolute -top-1 -right-1 bg-green-500 rounded-full h-2 w-2 border border-white"></div>' : 
              cvi.status === 'inactive' ? '<div class="absolute -top-1 -right-1 bg-gray-500 rounded-full h-2 w-2 border border-white"></div>' : 
              '<div class="absolute -top-1 -right-1 bg-yellow-500 rounded-full h-2 w-2 border border-white"></div>'}
          </div>
        `,
        className: 'custom-div-icon',
        iconSize: [24, 24],
        iconAnchor: [12, 12]
      });

      const marker = L.marker([cvi.location.latitude, cvi.location.longitude], { icon: cviIcon })
        .bindPopup(`
          <div class="p-2">
            <h3 class="font-bold">${cvi.name}</h3>
            <p>Statut: ${cvi.status === 'active' ? 'Actif' : cvi.status === 'inactive' ? 'Inactif' : 'En pause'}</p>
            <p>Zone: ${cvi.zone}</p>
            <p>Dernière mise à jour: ${cvi.lastUpdate}</p>
            ${cvi.currentTask ? `<p>Tâche actuelle: ${cvi.currentTask}</p>` : ''}
          </div>
        `)
        .on('click', () => setSelectedCvi(cvi))
        .addTo(map);
      
      return marker;
    });
    
    setCviMarkers(newCviMarkers);
  }, [map, isMapReady, cviLocations]);

  return (
    <div className="bg-white rounded-lg shadow h-full flex flex-col">
      <div className="border-b border-gray-200 p-4 flex justify-between items-center">
        <h3 className="text-xl font-bold text-green-600">Carte en Temps Réel</h3>
        <div className="flex space-x-2">
          <button className="px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-md shadow-sm hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500">
            Filtrer
          </button>
          <button className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
            Rafraîchir
          </button>
        </div>
      </div>
      <div className="p-4 flex-grow">
        <div id="map" ref={mapRef} className="w-full h-full rounded-lg" />
      </div>
      {selectedCvi && (
        <div className="border-t border-gray-200 p-4">
          <div className="flex justify-between items-center">
            <div>
              <h4 className="font-medium text-lg">{selectedCvi.name}</h4>
              <p className="text-sm text-gray-500">
                Zone: {selectedCvi.zone} | Statut: {selectedCvi.status === 'active' ? 'Actif' : selectedCvi.status === 'inactive' ? 'Inactif' : 'En pause'}
              </p>
            </div>
            <div className="flex space-x-2">
              <button className="px-3 py-1 text-xs font-medium text-blue-700 bg-blue-100 rounded-md hover:bg-blue-200">
                Détails
              </button>
              <button className="px-3 py-1 text-xs font-medium text-green-700 bg-green-100 rounded-md hover:bg-green-200">
                Contacter
              </button>
              <button 
                className="px-3 py-1 text-xs font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
                onClick={() => setSelectedCvi(null)}
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MapComponent;