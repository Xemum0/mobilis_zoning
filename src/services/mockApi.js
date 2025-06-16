// src/services/mockApi.js
// Mock data for development when the API is unavailable
const mockData = {
    // Performance data
    performanceData: {
      visits: {
        'January': 125,
        'February': 142,
        'March': 158,
        'April': 170,
        'May': 185
      },
      targets: {
        'January': 130,
        'February': 140,
        'March': 160,
        'April': 180,
        'May': 190
      }
    },
    
    // Coordinates data
    coordinatesData: [
      {
        user_id: 1,
        name: "Ahmed Boumlik",
        status: "active",
        zone: "Zone Alger Centre",
        timestamp: new Date().toISOString(),
        task: "Visite PDV Mobilis Alger Centre",
        latitude: 36.7762,
        longitude: 3.0541
      },
      {
        user_id: 2,
        name: "Karim Benzarti",
        status: "active",
        zone: "Zone Alger Est",
        timestamp: new Date().toISOString(),
        task: "Visite PDV Mobilis Bab Ezzouar",
        latitude: 36.7222,
        longitude: 3.1816
      }
    ],
    
    // PDV data
    pdvData: {
      pdvs: Array(50).fill(0).map((_, index) => ({
        id: `pdv-${index}`,
        name: `PDV ${index}`,
        latitude: 36.7762 + (Math.random() * 0.05 - 0.025),
        longitude: 3.0541 + (Math.random() * 0.05 - 0.025),
        status: Math.floor(Math.random() * 3) + 1,
        created_at: new Date().toISOString(),
        commune: ["Alger Centre", "Bab Ezzouar", "Kouba"][Math.floor(Math.random() * 3)],
        zone: Math.random() > 0.3 ? "Zone Alger Centre" : null,
        manager: null
      }))
    },
    
    // Wilayas data
    wilayasData: [
      { id: "9fbf246c-18d4-46fb-9cf2-dc5655132f91", name: "Alger" },
      { id: "0006562b-8c83-4d58-bea1-5b6f48cc189e", name: "Oran" },
      { id: "4782c4f7-13c7-41c2-a1a0-26db4be31c4a", name: "Constantine" }
    ],
    
    // GeoJSON data
    geoJSONData: {
      type: "FeatureCollection",
      features: [
        {
          type: "Feature",
          id: 1,
          properties: {
            name: "Zone Alger Centre",
            manager: "Ahmed Boumlik"
          },
          geometry: {
            type: "Polygon",
            coordinates: [[
              [3.0541, 36.7762],
              [3.0688, 36.7689],
              [3.0665, 36.7528],
              [3.0535, 36.7478],
              [3.0334, 36.7533],
              [3.0363, 36.7652],
              [3.0541, 36.7762]
            ]]
          }
        },
        {
          type: "Feature",
          id: 2,
          properties: {
            name: "Zone Alger Est",
            manager: "Karim Benzarti"
          },
          geometry: {
            type: "Polygon",
            coordinates: [[
              [3.1816, 36.7222],
              [3.2002, 36.7355],
              [3.1789, 36.7491],
              [3.1559, 36.7317],
              [3.1620, 36.7138],
              [3.1816, 36.7222]
            ]]
          }
        }
      ]
    }
  };
  
  const mockApi = {
    // Whether to use mock data instead of actual API
    useMock: true,
    
    // Get performance data
    getVisitPerformance: () => {
      return Promise.resolve(mockData.performanceData);
    },
    
    // Get coordinates
    getAllCoordinates: () => {
      return Promise.resolve(mockData.coordinatesData);
    },
    
    // Update coordinates
    updateCoordinates: (latitude, longitude) => {
      return Promise.resolve({
        success: true,
        message: "Coordinates updated successfully",
        coordinates: { latitude, longitude }
      });
    },
    
    // Get PDVs
    getPaginatedPDVs: (page = 1, pageSize = 50) => {
      const pdvs = mockData.pdvData.pdvs;
      const startIndex = (page - 1) * pageSize;
      const endIndex = startIndex + pageSize;
      const paginatedData = pdvs.slice(startIndex, endIndex);
      
      return Promise.resolve({
        data: paginatedData,
        total: pdvs.length,
        page,
        pageSize,
        totalPages: Math.ceil(pdvs.length / pageSize)
      });
    },
    
    // Get GeoJSON
    getGeoJSON: () => {
      return Promise.resolve(mockData.geoJSONData);
    },
    
    // Get wilayas
    getAllWilayas: () => {
      return Promise.resolve(mockData.wilayasData);
    }
  };
  
  export default mockApi;