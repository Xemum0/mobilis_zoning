import { useState, useEffect } from 'react';
import PageHeader from '../../components/common/PageHeader';
import MapComponent from '../../components/maps/MapComponent';
import useRealtime from '../../hooks/useRealtime';

const CviMapPage = () => {
  const { cviLocations } = useRealtime();
  const [loading, setLoading] = useState(true);
  const [zones, setZones] = useState([]);
  const [salesPoints, setSalesPoints] = useState([]);
  
  // Breadcrumbs for the header
  const breadcrumbs = [
    { name: 'Carte en temps réel', href: '/map' },
  ];

  useEffect(() => {
    // Simulate fetching zones
    const fetchZones = async () => {
      try {
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Mock data for zones
        const mockZones = [
          {
            id: 1,
            label: "Zone 1",
            color: "#34D399",
            manager: "Ahmed Boumlik",
            points: [
              { latitude: 36.7762, longitude: 3.0541 },
              { latitude: 36.7222, longitude: 3.1816 },
              { latitude: 36.8, longitude: 2.9 },
              { latitude: 36.76, longitude: 3.05 },
            ],
          },
          {
            id: 2,
            label: "Zone 2",
            color: "#60A5FA",
            manager: "Karim Benzarti",
            points: [
              { latitude: 36.72, longitude: 3.09 },
              { latitude: 36.7, longitude: 3.2 },
              { latitude: 36.65, longitude: 3.15 },
              { latitude: 36.68, longitude: 3.05 },
            ],
          },
        ];
        
        setZones(mockZones);
      } catch (error) {
        console.error("Error fetching zones:", error);
      }
    };
    
    // Simulate fetching sales points
    const fetchSalesPoints = async () => {
      try {
        await new Promise(resolve => setTimeout(resolve, 700));
        
        // Sample sales points for map
        const mockSalesPoints = [
          {
            id: 1,
            name: "Mobilis Alger Centre",
            latitude: 36.7762,
            longitude: 3.0541,
            city: "Alger"
          },
          {
            id: 2,
            name: "Mobilis Bab Ezzouar",
            latitude: 36.7222,
            longitude: 3.1816,
            city: "Alger"
          },
          {
            id: 3,
            name: "Mobilis Kouba",
            latitude: 36.74,
            longitude: 3.08,
            city: "Alger"
          },
          {
            id: 4,
            name: "Mobilis Hydra",
            latitude: 36.75,
            longitude: 3.04,
            city: "Alger"
          },
          {
            id: 5,
            name: "Mobilis Blida",
            latitude: 36.47,
            longitude: 2.83,
            city: "Blida"
          }
        ];
        
        setSalesPoints(mockSalesPoints);
      } catch (error) {
        console.error("Error fetching sales points:", error);
      }
    };
    
    Promise.all([fetchZones(), fetchSalesPoints()])
      .then(() => setLoading(false))
      .catch(error => console.error("Error loading map data:", error));
    
  }, []);
  
  return (
    <div>
      <PageHeader
        title="Carte en Temps Réel"
        subtitle="Suivi des commerciaux et points de vente"
        breadcrumbs={breadcrumbs}
      />
      
      <div className="mt-6 h-[calc(100vh-220px)]">
        <MapComponent 
          salesPoints={salesPoints}
          zones={zones}
          loading={loading}
        />
      </div>
    </div>
  );
};

export default CviMapPage;