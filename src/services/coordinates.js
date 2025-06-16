// src/services/coordinates.js
import api from "./api";
import mockApi from "./mockApi";

const coordinatesService = {
  /**
   * Get all user coordinates
   * @returns {Promise<Array>} List of user coordinates
   */
  getAllCoordinates: async () => {
    try {
      // Try the real API first
      return await api.get("/GetCoordinates/");
    } catch (error) {
      console.warn("Using mock coordinates data due to API error:", error);
      // Fallback to mock data for development
      return mockApi.getAllCoordinates();
    }
  },

  /**
   * Update current user's coordinates
   * @param {number} latitude Current latitude
   * @param {number} longitude Current longitude
   * @returns {Promise<Object>} Update response
   */
  updateCoordinates: async (latitude, longitude) => {
    try {
      const formData = new FormData();
      formData.append("latitude", latitude);
      formData.append("longitude", longitude);

      // Try the real API first
      // return await api.postFormData("/RefreshCoordinates/", formData);
      //mock
      return {
        message: "Coordinates updated successfully",
      };
    } catch (error) {
      console.warn("Using mock update coordinates due to API error:", error);
      // Fallback to mock data for development
      return mockApi.updateCoordinates(latitude, longitude);
    }
  },

  /**
   * Start tracking current user's location with periodic updates
   * @param {number} interval Interval in milliseconds
   * @param {function} onUpdate Callback when coordinates are updated
   * @returns {object} Tracking controller with stop function
   */
  startTracking: (interval = 60000, onUpdate = null) => {
    let isTracking = true;
    let watchId = null;

    const sendUpdate = async (position) => {
      if (!isTracking) return;

      try {
        const { latitude, longitude } = position.coords;
        const result = await coordinatesService.updateCoordinates(
          latitude,
          longitude
        );

        if (onUpdate && typeof onUpdate === "function") {
          onUpdate({ latitude, longitude, timestamp: new Date(), result });
        }
      } catch (error) {
        console.error("Tracking update error:", error);
      }
    };

    // Use navigator.geolocation if available
    if (navigator.geolocation) {
      watchId = navigator.geolocation.watchPosition(
        sendUpdate,
        (error) => console.error("Geolocation error:", error),
        { enableHighAccuracy: true }
      );
    } else {
      console.warn("Geolocation not supported by this browser");
    }

    return {
      stop: () => {
        isTracking = false;
        if (watchId !== null && navigator.geolocation) {
          navigator.geolocation.clearWatch(watchId);
        }
      },
    };
  },
};

export default coordinatesService;