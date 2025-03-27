import { useState, useEffect, useContext, useRef } from "react";
import { AuthContext } from "../context/AuthContext";

const useRealtime = () => {
  const [cviLocations, setCviLocations] = useState([]);
  const [recentActivities, setRecentActivities] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [connectionStatus, setConnectionStatus] = useState("disconnected");
  const wsRef = useRef(null);

  const { currentUser } = useContext(AuthContext);

  useEffect(() => {
    // Don't establish connection if no user is logged in
    if (!currentUser) {
      setConnectionStatus("disconnected");
      return;
    }

    const connectToWebSocket = () => {
      try {
        // In development, we'll use mock data instead of actual WebSocket
        if (import.meta.env.DEV) {
          // Set connection status to simulate connection
          setConnectionStatus("connecting");

          // Simulate successful connection after a short delay
          const timer = setTimeout(() => {
            setConnectionStatus("connected");

            // Set initial mock data for CVI locations
            setCviLocations([
              {
                id: 1,
                name: "Ahmed Boumlik",
                status: "active",
                zone: "Zone 1",
                lastUpdate: "10:45",
                currentTask: "Visite PDV Mobilis Alger Centre",
                location: { latitude: 36.7762, longitude: 3.0541 },
              },
              {
                id: 2,
                name: "Karim Benzarti",
                status: "active",
                zone: "Zone 2",
                lastUpdate: "10:30",
                currentTask: "Visite PDV Mobilis Bab Ezzouar",
                location: { latitude: 36.7222, longitude: 3.1816 },
              },
              {
                id: 3,
                name: "Leila Bouaziz",
                status: "inactive",
                zone: "Zone 3",
                lastUpdate: "09:15",
                location: { latitude: 36.8, longitude: 2.9 },
              },
              {
                id: 4,
                name: "Sofiane Feghouli",
                status: "break",
                zone: "Zone 1",
                lastUpdate: "10:20",
                location: { latitude: 36.76, longitude: 3.05 },
              },
              {
                id: 5,
                name: "Selma Rahmi",
                status: "active",
                zone: "Zone 4",
                lastUpdate: "10:40",
                currentTask: "Prospection Kouba",
                location: { latitude: 36.72, longitude: 3.09 },
              },
            ]);

            // Simulate random movement updates for CVIs
            const movementInterval = setInterval(() => {
              setCviLocations((prev) =>
                prev.map((cvi) => ({
                  ...cvi,
                  location: {
                    latitude:
                      cvi.location.latitude + (Math.random() - 0.5) * 0.01,
                    longitude:
                      cvi.location.longitude + (Math.random() - 0.5) * 0.01,
                  },
                  lastUpdate: new Date().toLocaleTimeString("fr-FR", {
                    hour: "2-digit",
                    minute: "2-digit",
                  }),
                }))
              );
            }, 10000);

            // Simulate random new activities
            const activitiesInterval = setInterval(() => {
              const activityTypes = ["visit", "prospection", "alert"];
              const statuses = ["completed", "pending", "cancelled", "warning"];
              const names = [
                "Ahmed Boumlik",
                "Karim Benzarti",
                "Leila Bouaziz",
                "Sofiane Feghouli",
                "Selma Rahmi",
              ];
              const salesPoints = [
                "Mobilis Alger Centre",
                "Mobilis Bab Ezzouar",
                "Mobilis Kouba",
                "Nouveau PDV Blida",
                "Mobilis Tizi Ouzou",
              ];

              const newActivity = {
                id: Date.now(),
                type: activityTypes[
                  Math.floor(Math.random() * activityTypes.length)
                ],
                user: names[Math.floor(Math.random() * names.length)],
                time: new Date().toLocaleTimeString("fr-FR", {
                  hour: "2-digit",
                  minute: "2-digit",
                }),
                salesPoint:
                  salesPoints[Math.floor(Math.random() * salesPoints.length)],
                status: statuses[Math.floor(Math.random() * statuses.length)],
              };

              if (
                newActivity.status === "completed" &&
                newActivity.type === "visit"
              ) {
                newActivity.duration = `${
                  Math.floor(Math.random() * 20) + 10
                } min`;
              }

              if (newActivity.type === "alert") {
                newActivity.message = "Hors zone assignée";
              }

              setRecentActivities((prev) => [
                newActivity,
                ...prev.slice(0, 19),
              ]);

              // Add to alerts if it's an alert type or warning status
              if (
                newActivity.type === "alert" ||
                newActivity.status === "warning"
              ) {
                setAlerts((prev) => [newActivity, ...prev.slice(0, 9)]);
              }
            }, 30000);

            wsRef.current = {
              close: () => {
                clearInterval(movementInterval);
                clearInterval(activitiesInterval);
                setConnectionStatus("disconnected");
              },
            };
          }, 1500);

          return () => {
            clearTimeout(timer);
            if (wsRef.current) {
              wsRef.current.close();
            }
          };
        } else {
          // In production, connect to actual WebSocket server
          setConnectionStatus("connecting");

          const ws = new WebSocket(`${import.meta.env.VITE_WS_URL}/ws`);

          ws.onopen = () => {
            setConnectionStatus("connected");

            // Send authentication message
            ws.send(
              JSON.stringify({
                type: "auth",
                token: localStorage.getItem("token"),
              })
            );
          };

          ws.onmessage = (event) => {
            try {
              const data = JSON.parse(event.data);

              switch (data.type) {
                case "cvi_locations":
                  setCviLocations(data.locations);
                  break;

                case "new_activity":
                  setRecentActivities((prev) => [
                    data.activity,
                    ...prev.slice(0, 19),
                  ]);

                  // Add to alerts if it's an alert type or warning status
                  if (
                    data.activity.type === "alert" ||
                    data.activity.status === "warning"
                  ) {
                    setAlerts((prev) => [data.activity, ...prev.slice(0, 9)]);
                  }
                  break;

                default:
                  console.log("Unknown message type:", data.type);
              }
            } catch (error) {
              console.error("Error parsing WebSocket message:", error);
            }
          };

          ws.onerror = (error) => {
            console.error("WebSocket error:", error);
            setConnectionStatus("error");
          };

          ws.onclose = () => {
            setConnectionStatus("disconnected");
          };

          wsRef.current = ws;

          return () => {
            ws.close();
          };
        }
      } catch (error) {
        console.error("Error connecting to WebSocket:", error);
        setConnectionStatus("error");
      }
    };

    const cleanup = connectToWebSocket();

    return cleanup;
  }, [currentUser]);

  // Function to manually reconnect
  const reconnect = () => {
    if (wsRef.current) {
      wsRef.current.close();
    }
  };

  return {
    cviLocations,
    recentActivities,
    alerts,
    connectionStatus,
    reconnect,
  };
};

export default useRealtime;
