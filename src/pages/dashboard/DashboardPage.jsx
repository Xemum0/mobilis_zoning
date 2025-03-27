import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import StatCard from '../../components/dashboard/StatCard';
import PerformanceChart from '../../components/dashboard/PerformanceChart';
import ActivityFeed from '../../components/dashboard/ActivityFeed';
import MapComponent from '../../components/maps/MapComponent';
import { 
  UsersIcon, 
  LocationMarkerIcon, 
  ClockIcon, 
  TrendingUpIcon 
} from '@heroicons/react/outline';
import useRealtime from '../../hooks/useRealtime';

const DashboardPage = () => {
  const { currentUser } = useContext(AuthContext);
  const [stats, setStats] = useState({
    totalCVIs: 0,
    activeCVIs: 0,
    totalSalesPoints: 0,
    visitedToday: 0,
    averageVisitTime: 0,
    totalZones: 0,
    prospectionRate: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [performanceData, setPerformanceData] = useState([]);
  const [recentActivities, setRecentActivities] = useState([]);
  const { cviLocations } = useRealtime();

  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
      setError(null);
      
      try {
        // In a real application, you'd fetch this data from your API
        // For now, we'll use simulated data
        
        // Simulate API call delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Mock data
        setStats({
          totalCVIs: 45,
          activeCVIs: 32,
          totalSalesPoints: 1250,
          visitedToday: 187,
          averageVisitTime: 15,
          totalZones: 12,
          prospectionRate: 68
        });
        
        setPerformanceData([
          { month: 'Jan', visits: 420, target: 400 },
          { month: 'Feb', visits: 450, target: 450 },
          { month: 'Mar', visits: 480, target: 500 },
          { month: 'Apr', visits: 520, target: 550 },
          { month: 'May', visits: 580, target: 600 },
          { month: 'Jun', visits: 620, target: 650 },
        ]);
        
        setRecentActivities([
          { 
            id: 1, 
            type: 'visit',
            user: 'Ahmed Boumlik', 
            time: '10:30', 
            salesPoint: 'Mobilis Alger Centre', 
            status: 'completed',
            duration: '22 min'
          },
          { 
            id: 2, 
            type: 'visit',
            user: 'Karim Benzarti', 
            time: '09:45', 
            salesPoint: 'Mobilis Bab Ezzouar', 
            status: 'completed',
            duration: '18 min'
          },
          { 
            id: 3, 
            type: 'prospection',
            user: 'Selma Rahmi', 
            time: '11:15', 
            salesPoint: 'Nouveau Point Kouba', 
            status: 'pending'
          },
          { 
            id: 4, 
            type: 'alert',
            user: 'Farid Mekhloufi', 
            time: '10:05', 
            message: 'Hors zone assignée',
            status: 'warning'
          },
          { 
            id: 5, 
            type: 'visit',
            user: 'Leila Bouaziz', 
            time: '09:30', 
            salesPoint: 'Mobilis Tizi Ouzou', 
            status: 'cancelled'
          }
        ]);
        
      } catch (err) {
        setError('Erreur lors du chargement des données');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="w-12 h-12 border-4 border-t-4 border-gray-200 rounded-full loader border-t-green-600 animate-spin"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 m-4 text-red-700 bg-red-100 rounded-md">
        <p>{error}</p>
      </div>
    );
  }

  // Sample zone data for map preview
  const sampleZones = [
    {
      id: 1,
      label: 'Zone 1',
      color: '#34D399',
      manager: 'Ahmed Boumlik',
      points: [
        { latitude: 36.7762, longitude: 3.0541 },
        { latitude: 36.7222, longitude: 3.1816 },
        { latitude: 36.8, longitude: 2.9 },
        { latitude: 36.76, longitude: 3.05 }
      ]
    },
    {
      id: 2,
      label: 'Zone 2',
      color: '#60A5FA',
      manager: 'Karim Benzarti',
      points: [
        { latitude: 36.72, longitude: 3.09 },
        { latitude: 36.7, longitude: 3.2 },
        { latitude: 36.65, longitude: 3.15 },
        { latitude: 36.68, longitude: 3.05 }
      ]
    }
  ];

  return (
    <div className="p-4">
      <h1 className="text-2xl font-semibold text-gray-900">Tableau de bord</h1>
      <p className="mt-1 text-sm text-gray-500">
        Bienvenue, {currentUser?.name || 'Utilisateur'} - Aperçu de l'activité des commerciaux itinérants
      </p>

      {/* Stats overview */}
      <div className="grid grid-cols-1 gap-5 mt-6 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard 
          title="Commerciaux Actifs" 
          value={stats.activeCVIs} 
          total={stats.totalCVIs}
          icon={UsersIcon} 
          color="blue"
          trend={5}
        />
        <StatCard 
          title="Points de Vente Visités" 
          value={stats.visitedToday} 
          total={stats.totalSalesPoints}
          icon={LocationMarkerIcon} 
          color="green"
          trend={12}
        />
        <StatCard 
          title="Durée Moyenne Visite" 
          value={`${stats.averageVisitTime} min`}
          icon={ClockIcon} 
          color="purple"
          trend={-2}
        />
        <StatCard 
          title="Taux de Prospection" 
          value={`${stats.prospectionRate}%`}
          icon={TrendingUpIcon} 
          color="yellow"
          trend={8}
        />
      </div>

      {/* Charts and activity section */}
      <div className="grid grid-cols-1 gap-6 mt-8 lg:grid-cols-3">
        {/* Performance chart */}
        <div className="bg-white rounded-lg shadow lg:col-span-2">
          <div className="px-4 py-5 border-b border-gray-200 sm:px-6">
            <h3 className="text-lg font-medium leading-6 text-gray-900">Performance des Visites</h3>
          </div>
          <div className="p-4">
            <PerformanceChart data={performanceData} />
          </div>
        </div>

        {/* Recent activity feed */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-4 py-5 border-b border-gray-200 sm:px-6">
            <h3 className="text-lg font-medium leading-6 text-gray-900">Activité Récente</h3>
          </div>
          <div className="p-4">
            <ActivityFeed activities={recentActivities} />
          </div>
        </div>
      </div>

      {/* Map preview section */}
      <div className="mt-8 bg-white rounded-lg shadow">
        <div className="px-4 py-5 border-b border-gray-200 sm:px-6">
          <h3 className="text-lg font-medium leading-6 text-gray-900">Aperçu de la Carte</h3>
        </div>
        <div className="p-4">
          <div className="h-80">
            <MapComponent 
              salesPoints={[]} 
              zones={sampleZones} 
              paths={[]}
            />
          </div>
          <div className="mt-4 text-right">
            <a 
              href="/map" 
              className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-green-600 border border-transparent rounded-md shadow-sm hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
            >
              Voir la carte complète
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;