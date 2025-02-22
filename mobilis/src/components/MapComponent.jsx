import { useEffect, useState, useRef } from "react";
import GeometryUtils from "../utils/GeometryUtils";

const Card = ({ children, className = "" }) => (
  <div className={`bg-white rounded-lg shadow-md ${className}`}>{children}</div>
);

const CardHeader = ({ children, className = "" }) => (
  <div className={`p-4 border-b border-gray-200 ${className}`}>{children}</div>
);

const CardTitle = ({ children, className = "" }) => (
  <h3 className={`text-lg font-semibold ${className}`}>{children}</h3>
);

const CardContent = ({ children, className = "" }) => (
  <div className={`p-4 ${className}`}>{children}</div>
);

const ALGERIA_BOUNDS = {
  minLat: 18.96,
  maxLat: 37.09,
  minLng: -4.67,
  maxLng: 10.99,
};

const MapComponent = ({ salesPoints = [], zones = [], paths = [] }) => {
  const mapRef = useRef(null);
  const [map, setMap] = useState(null);
  const [markers, setMarkers] = useState([]);
  const [zonePolygons, setZonePolygons] = useState([]);
  const [pathLines, setPathLines] = useState([]);
  const [isMapReady, setIsMapReady] = useState(false);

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
      }).setView([28.0339, 1.6596], 6);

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

  // Handle markers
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
        return L.marker([lat, lng])
          .bindPopup(point.name || "")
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

      const hullPoints = GeometryUtils.grahamScan(zone.points);
      const expandedHull = GeometryUtils.expandHull(hullPoints, 1.1);
      const smoothedHull = GeometryUtils.smoothHull(expandedHull, 30);

      const polygonPoints = smoothedHull
        .map((point) => [
          parseFloat(point.latitude),
          parseFloat(point.longitude),
        ])
        .filter(([lat, lng]) => !isNaN(lat) && !isNaN(lng));

      if (polygonPoints.length > 2) {
        try {
          const polygon = L.polygon(polygonPoints, {
            color: `hsl(${(index * 137.5) % 360}, 50%, 50%)`,
            fillOpacity: 0.2,
            weight: 2,
            smoothFactor: 1,
            interactive: false,
          }).addTo(map);

          polygon.bindPopup(`${zone.label}<br>${zone.points.length} points`);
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
      "#FF4136",
      "#FF851B",
      "#FFDC00",
      "#2ECC40",
      "#0074D9",
      "#B10DC9",
      "#FF4081",
      "#00BCD4",
    ];

    paths.forEach((path, index) => {
      if (!Array.isArray(path) || path.length < 2) return;

      const pathPoints = path
        .map((point) => {
          const lat = parseFloat(point.latitude);
          const lng = parseFloat(point.longitude);
          if (isNaN(lat) || isNaN(lng)) return null;
          if (lat < ALGERIA_BOUNDS.minLat || lat > ALGERIA_BOUNDS.maxLat)
            return null;
          if (lng < ALGERIA_BOUNDS.minLng || lng > ALGERIA_BOUNDS.maxLng)
            return null;
          return [lat, lng];
        })
        .filter(Boolean);

      if (pathPoints.length < 2) return;

      try {
        const pathColor = pathColors[index % pathColors.length];

        // Create path with simplified options
        const line = L.polyline(pathPoints, {
          color: pathColor,
          weight: 3,
          opacity: 0.8,
          smoothFactor: 1,
          noClip: true,
          interactive: false,
        }).addTo(map);

        // Add start/end markers
        const [startPoint, endPoint] = [
          pathPoints[0],
          pathPoints[pathPoints.length - 1],
        ];

        const startMarker = L.circleMarker(startPoint, {
          radius: 8,
          color: pathColor,
          fillColor: "#fff",
          fillOpacity: 1,
          weight: 3,
        }).addTo(map);

        const endMarker = L.circleMarker(endPoint, {
          radius: 8,
          color: pathColor,
          fillColor: pathColor,
          fillOpacity: 1,
          weight: 3,
        }).addTo(map);

        startMarker.bindPopup(`Start: ${path[0].name || "Starting Point"}`);
        endMarker.bindPopup(
          `End: ${path[path.length - 1].name || "End Point"}`
        );

        // Calculate distance
        const distance = pathPoints.reduce((total, point, i) => {
          if (i === 0) return 0;
          return (
            total + L.latLng(pathPoints[i - 1]).distanceTo(L.latLng(point))
          );
        }, 0);

        line.bindPopup(
          `Route ${index + 1}<br>Distance: ${(distance / 1000).toFixed(2)} km`
        );

        newLines.push(line, startMarker, endMarker);
      } catch (error) {
        console.warn(`Error creating path ${index}:`, error);
      }
    });

    setPathLines(newLines);
  }, [map, isMapReady, paths]);

  return (
    <Card className="w-full h-full">
      <CardHeader>
        <CardTitle className="text-xl font-bold text-green-600">
          Zone Visualization
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div id="map" ref={mapRef} className="h-96 rounded-lg" />
      </CardContent>
    </Card>
  );
};

export default MapComponent;
