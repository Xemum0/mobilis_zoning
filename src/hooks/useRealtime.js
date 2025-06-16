import { useState, useEffect, useRef } from "react";

/**
 * Hook for real-time communication with WebSocket
 */
const useRealtime = () => {
  const [cviLocations, setCviLocations] = useState([]);
  const [recentActivities, setRecentActivities] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [connectionStatus, setConnectionStatus] = useState("disconnected");
  const wsRef = useRef(null);
  const reconnectTimeoutRef = useRef(null);
  const reconnectAttempts = useRef(0);
  const maxReconnectAttempts = 5;
  const lastUpdateTimeRef = useRef({}); // Track last update time per CVI
  const batchedUpdatesRef = useRef({}); // Store batched updates
  const batchTimeoutRef = useRef(null); // Timeout for batched updates

  // WebSocket connection URL
  const WS_URL = "wss://mobilis-sockets.onrender.com/ws/location/";

  // Algeria map bounds
  const ALGERIA_BOUNDS = {
    minLat: 18.96,
    maxLat: 37.09,
    minLng: -4.67,
    maxLng: 10.99,
  };

  // Process incoming WebSocket message with throttling
  const processWSMessage = (event) => {
    try {
      const data = JSON.parse(event.data);
      console.log("Received data:", data);

      if (Array.isArray(data)) {
        // If the server sends an array of locations, process all at once
        const formattedLocations = data.map(coord => formatLocationData(coord));
        setCviLocations(formattedLocations);
      } else if (data && (data.name || data.id)) {
        // Check and limit update frequency for individuals using batching
        const cviId = data.id || data.name;
        
        // Store this update in our batch
        batchedUpdatesRef.current[cviId] = data;
        
        // If we already have a timeout scheduled, we don't need to set another one
        if (!batchTimeoutRef.current) {
          // Apply batched updates after 800ms
          batchTimeoutRef.current = setTimeout(() => {
            // Process all batched updates at once
            applyBatchedUpdates();
            // Clear the timeout reference
            batchTimeoutRef.current = null;
          }, 800);
        }
      }
    } catch (error) {
      console.error("Error processing WebSocket message:", error);
    }
  };
  
  // Apply all batched updates at once
  const applyBatchedUpdates = () => {
    const batchedData = batchedUpdatesRef.current;
    if (Object.keys(batchedData).length === 0) return;
    
    setCviLocations(prev => {
      // Start with a copy of the previous state
      const newLocations = [...prev];
      
      // Process each batched update
      Object.values(batchedData).forEach(data => {
        const formatted = formatLocationData(data);
        // Find existing CVI by id or name
        const existingIndex = prev.findIndex(loc => 
          (data.id && loc.id === data.id) || 
          (data.name && loc.name === data.name)
        );
        
        if (existingIndex >= 0) {
          // Update existing entry
          newLocations[existingIndex] = formatted;
        } else {
          // Add new entry
          newLocations.push(formatted);
        }
      });
      
      return newLocations;
    });
    
    // Clear the batched updates
    batchedUpdatesRef.current = {};
  };

  // Format location data to match expected structure
  const formatLocationData = (data) => {
    // Ensure coordinates are within Algeria bounds
    let latitude = parseFloat(data.latitude);
    let longitude = parseFloat(data.longitude);
    
    // Check if coordinates are valid and within bounds
    const validLat = !isNaN(latitude) && 
                     latitude >= ALGERIA_BOUNDS.minLat && 
                     latitude <= ALGERIA_BOUNDS.maxLat;
                     
    const validLong = !isNaN(longitude) && 
                      longitude >= ALGERIA_BOUNDS.minLng && 
                      longitude <= ALGERIA_BOUNDS.maxLng;
                      
    // If coordinates are invalid or outside bounds, generate valid ones
    if (!validLat || !validLong) {
      // Generate coordinates within Algeria bounds
      latitude = ALGERIA_BOUNDS.minLat + 
                 Math.random() * (ALGERIA_BOUNDS.maxLat - ALGERIA_BOUNDS.minLat);
      longitude = ALGERIA_BOUNDS.minLng + 
                  Math.random() * (ALGERIA_BOUNDS.maxLng - ALGERIA_BOUNDS.minLng);
    }

    // Check if this is a fully formatted record from the Python simulator
    if (
      data.id !== undefined && 
      data.name && 
      data.status &&
      data.zone &&
      data.task
    ) {
      // Data is from the new simulator - just ensure coordinates are valid
      return {
        id: data.id,
        name: data.name,
        status: data.status,
        zone: data.zone,
        lastUpdate: new Date().toLocaleTimeString('fr-FR', {
          hour: '2-digit',
          minute: '2-digit'
        }),
        currentTask: data.task,
        location: {
          latitude,
          longitude
        }
      };
    }

    // Handle incomplete data
    const zones = ['Zone Alger Centre', 'Zone Oran Est', 'Zone Constantine Nord', 'Zone Annaba Ouest'];
    const tasks = ['Visite PDV', 'Prospection', 'Surveillance', 'Rendez-vous client'];
    
    // Extract id from name if not provided
    const id = data.id || (data.name ? data.name.replace(/\D/g, '') : Math.floor(Math.random() * 1000));
    
    return {
      id: id,
      name: data.name || `Agent ${id}`,
      status: data.status || getRandomStatus(),
      zone: data.zone || zones[Math.floor(Math.random() * zones.length)],
      lastUpdate: new Date().toLocaleTimeString('fr-FR', {
        hour: '2-digit',
        minute: '2-digit'
      }),
      currentTask: data.task || tasks[Math.floor(Math.random() * tasks.length)],
      location: {
        latitude,
        longitude
      }
    };
  };

  // Helper to get random status
  const getRandomStatus = () => {
    const statuses = ['active', 'break', 'inactive'];
    const weights = [0.7, 0.2, 0.1]; // 70% active, 20% break, 10% inactive
    
    const random = Math.random();
    let sum = 0;
    for (let i = 0; i < weights.length; i++) {
      sum += weights[i];
      if (random < sum) return statuses[i];
    }
    return statuses[0];
  };

  // Initialize WebSocket connection
  const setupWebSocket = () => {
    setConnectionStatus("connecting");

    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.close();
    }

    // Clear any pending reconnection
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
    }

    try {
      // Create real WebSocket connection
      const ws = new WebSocket(WS_URL);

      ws.onopen = () => {
        console.log("WebSocket connected successfully");
        setConnectionStatus("connected");
        reconnectAttempts.current = 0;
      };

      ws.onmessage = processWSMessage;

      ws.onclose = (e) => {
        console.log(`WebSocket closed: Code=${e.code}, Reason=${e.reason}`);
        setConnectionStatus("disconnected");

        // Attempt to reconnect unless it was closed intentionally
        if (e.code !== 1000 && reconnectAttempts.current < maxReconnectAttempts) {
          const delay = Math.min(1000 * 2 ** reconnectAttempts.current, 30000); // Exponential backoff
          reconnectTimeoutRef.current = setTimeout(() => {
            console.log("Attempting to reconnect WebSocket...");
            reconnectAttempts.current++;
            setupWebSocket();
          }, delay);
        } else {
          console.error("Max reconnect attempts reached or intentional close");
        }
      };

      ws.onerror = (error) => {
        console.error("WebSocket error:", error);
        setConnectionStatus("error");
      };

      wsRef.current = ws;
    } catch (error) {
      console.error("Error setting up WebSocket:", error);
      setConnectionStatus("error");

      // Attempt to reconnect after error
      if (reconnectAttempts.current < maxReconnectAttempts) {
        const delay = Math.min(1000 * 2 ** reconnectAttempts.current, 30000);
        reconnectTimeoutRef.current = setTimeout(() => {
          reconnectAttempts.current++;
          setupWebSocket();
        }, delay);
      } else {
        console.error("Max reconnect attempts reached");
      }
    }

    // Return cleanup function
    return () => {
      if (wsRef.current) {
        console.log("Cleaning up WebSocket...");
        wsRef.current.close(1000, "Component unmounted");
        wsRef.current = null;
      }

      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
        reconnectTimeoutRef.current = null;
      }
      
      if (batchTimeoutRef.current) {
        clearTimeout(batchTimeoutRef.current);
        batchTimeoutRef.current = null;
      }
    };
  };

  // Setup WebSocket connection when component mounts
  useEffect(() => {
    const cleanup = setupWebSocket();
    return cleanup;
  }, []);

  const reconnect = () => {
    reconnectAttempts.current = 0; // Reset attempts on manual reconnect
    setupWebSocket();
  };

  return {
    cviLocations,
    recentActivities,
    alerts,
    connectionStatus,
    reconnect,
    // Keep backward compatibility with existing code
    refreshCoordinates: () => console.log("Using WebSocket for real-time updates instead of manual refresh")
  };
};

export default useRealtime;