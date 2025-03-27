import { useState, useEffect } from 'react';
import { MapPinIcon, ClockIcon, UserIcon } from '@heroicons/react/24/outline';

const VisitReport = ({ dateRange }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [visitData, setVisitData] = useState([]);
  const [stats, setStats] = useState({
    totalVisits: 0,
    averageDuration: 0,
    completionRate: 0,
    mostVisitedSalesPoint: '',
    mostVisitsCount: 0
  });

  useEffect(() => {
    const fetchReportData = async () => {
      setLoading(true);
      setError(null);
      
      try {
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Mock visit data
        const mockVisitData = [
          {
            id: 1,
            salesPoint: "Mobilis Alger Centre",
            address: "15 Rue Didouche Mourad, Alger",
            agent: "Ahmed Boumlik",
            date: "2025-03-15",
            time: "09:30",
            duration: 25,
            status: "completed",
            notes: "Visite de routine, tout est en ordre."
          },
          {
            id: 2,
            salesPoint: "Mobilis Bab Ezzouar",
            address: "Centre Commercial, Bab Ezzouar, Alger",
            agent: "Karim Benzarti",
            date: "2025-03-15",
            time: "10:45",
            duration: 20,
            status: "completed",
            notes: "Stock vérifié, commande effectuée."
          },
          {
            id: 3,
            salesPoint: "Mobilis Kouba",
            address: "12 Rue des Frères, Kouba, Alger",
            agent: "Leila Bouaziz",
            date: "2025-03-15",
            time: "11:30",
            duration: 15,
            status: "completed",
            notes: "Formation du nouveau vendeur."
          },
          {
            id: 4,
            salesPoint: "Mobilis Blida",
            address: "5 Boulevard Abdelkader, Blida",
            agent: "Ahmed Boumlik",
            date: "2025-03-16",
            time: "09:15",
            duration: 30,
            status: "completed",
            notes: "Résolution d'un problème technique."
          },
          {
            id: 5,
            salesPoint: "Mobilis Hydra",
            address: "45 Rue Mohamed Belouizdad, Hydra, Alger",
            agent: "Karim Benzarti",
            date: "2025-03-16",
            time: "14:00",
            duration: 22,
            status: "completed",
            notes: "Vérification de la conformité."
          },
          {
            id: 6,
            salesPoint: "Mobilis Oran Centre",
            address: "23 Boulevard Larbi Ben M'Hidi, Oran",
            agent: "Sofiane Feghouli",
            date: "2025-03-17",
            time: "10:00",
            duration: 18,
            status: "completed",
            notes: "Présentation des nouveaux produits."
          },
          {
            id: 7,
            salesPoint: "Mobilis Constantine",
            address: "7 Rue Ben Badis, Constantine",
            agent: "Leila Bouaziz",
            date: "2025-03-17",
            time: "11:45",
            duration: 25,
            status: "cancelled",
            notes: "Visite annulée par le gérant."
          }
        ];
        
        // Mock stats data
        const mockStats = {
          totalVisits: 2314,
          averageDuration: 22,
          completionRate: 94.5,
          mostVisitedSalesPoint: 'Mobilis Alger Centre',
          mostVisitsCount: 87
        };
        
        setVisitData(mockVisitData);
        setStats(mockStats);
      } catch (err) {
        setError('Erreur lors du chargement des données');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchReportData();
  }, [dateRange]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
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

  return (
    <div className="p-6">
      <div className="mb-6">
        <h3 className="text-lg font-medium text-gray-900">Rapport des Visites</h3>
        <p className="mt-1 text-sm text-gray-500">
          Période: du {new Date(dateRange.from).toLocaleDateString()} au {new Date(dateRange.to).toLocaleDateString()}
        </p>
      </div>
      
      {/* Stats overview */}
      <div className="grid grid-cols-1 gap-5 mb-6 sm:grid-cols-2 lg:grid-cols-3">
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-green-100 rounded-md p-3">
                <MapPinIcon className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    Total des Visites
                  </dt>
                  <dd className="flex items-baseline">
                    <div className="text-2xl font-semibold text-gray-900">
                      {stats.totalVisits}
                    </div>
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
        
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-blue-100 rounded-md p-3">
                <ClockIcon className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    Durée Moyenne
                  </dt>
                  <dd className="flex items-baseline">
                    <div className="text-2xl font-semibold text-gray-900">
                      {stats.averageDuration} min
                    </div>
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
        
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-purple-100 rounded-md p-3">
                <UserIcon className="h-6 w-6 text-purple-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    Taux de Réalisation
                  </dt>
                  <dd className="flex items-baseline">
                    <div className="text-2xl font-semibold text-gray-900">
                      {stats.completionRate}%
                    </div>
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Visit details table */}
      <div className="bg-white shadow overflow-hidden sm:rounded-lg">
        <div className="px-4 py-5 border-b border-gray-200 sm:px-6">
          <h3 className="text-lg leading-6 font-medium text-gray-900">
            Détail des Visites
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Point de Vente
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Commercial
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date & Heure
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Durée
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Statut
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {visitData.map((visit) => (
                <tr key={visit.id}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{visit.salesPoint}</div>
                    <div className="text-sm text-gray-500">{visit.address}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="h-8 w-8 rounded-full bg-green-500 flex items-center justify-center text-white font-medium">
                        {visit.agent.charAt(0)}
                      </div>
                      <div className="ml-3">
                        <div className="text-sm font-medium text-gray-900">{visit.agent}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{new Date(visit.date).toLocaleDateString()}</div>
                    <div className="text-sm text-gray-500">{visit.time}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {visit.duration} min
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      visit.status === 'completed' 
                        ? 'bg-green-100 text-green-800' 
                        : visit.status === 'cancelled' 
                        ? 'bg-red-100 text-red-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {visit.status === 'completed' ? 'Terminée' : 
                       visit.status === 'cancelled' ? 'Annulée' : 'En attente'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-3 bg-gray-50 border-t border-gray-200 sm:px-6">
          <div className="flex justify-between items-center">
            <div className="text-sm text-gray-700">
              Affichage de <span className="font-medium">1</span> à <span className="font-medium">{visitData.length}</span> sur <span className="font-medium">{stats.totalVisits}</span> visites
            </div>
            <div>
              <button className="px-3 py-1 border border-gray-300 bg-white text-gray-500 text-sm rounded-md hover:bg-gray-50">
                Voir plus
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VisitReport;