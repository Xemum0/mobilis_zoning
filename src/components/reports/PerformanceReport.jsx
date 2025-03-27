import { useState, useEffect } from 'react';
import { ChartBarIcon } from '@heroicons/react/24/outline';
import PerformanceChart from '../dashboard/PerformanceChart';

const PerformanceReport = ({ dateRange }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [performanceData, setPerformanceData] = useState([]);
  const [stats, setStats] = useState({
    totalVisits: 0,
    targetVisits: 0,
    completionRate: 0,
    averagePerformance: 0,
    topPerformer: '',
    topPerformerRate: 0
  });

  useEffect(() => {
    const fetchReportData = async () => {
      setLoading(true);
      setError(null);
      
      try {
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Mock data for performance chart
        const mockPerformanceData = [
          { month: "Jan", visits: 420, target: 400 },
          { month: "Feb", visits: 450, target: 450 },
          { month: "Mar", visits: 480, target: 500 },
          { month: "Apr", visits: 520, target: 550 },
          { month: "May", visits: 580, target: 600 },
          { month: "Jun", visits: 620, target: 650 },
        ];
        
        // Mock stats data
        const mockStats = {
          totalVisits: 3070,
          targetVisits: 3150,
          completionRate: 97.5,
          averagePerformance: 92.3,
          topPerformer: 'Ahmed Boumlik',
          topPerformerRate: 98.7
        };
        
        setPerformanceData(mockPerformanceData);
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
        <h3 className="text-lg font-medium text-gray-900">Performance Globale</h3>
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
                <ChartBarIcon className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    Taux de Performance
                  </dt>
                  <dd className="flex items-baseline">
                    <div className="text-2xl font-semibold text-gray-900">
                      {stats.averagePerformance}%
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
                <ChartBarIcon className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    Taux de Complétion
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
        
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-purple-100 rounded-md p-3">
                <ChartBarIcon className="h-6 w-6 text-purple-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    Meilleur Performeur
                  </dt>
                  <dd className="flex items-baseline">
                    <div className="text-lg font-semibold text-gray-900">
                      {stats.topPerformer}
                    </div>
                    <div className="ml-2 text-sm text-gray-500">
                      {stats.topPerformerRate}%
                    </div>
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Performance Chart */}
      <div className="bg-white shadow overflow-hidden sm:rounded-lg p-4 mb-6">
        <h4 className="text-lg font-medium text-gray-900 mb-4">Performance Mensuelle</h4>
        <div className="h-80">
          <PerformanceChart data={performanceData} />
        </div>
      </div>
      
      {/* Performance by agent table */}
      <div className="bg-white shadow overflow-hidden sm:rounded-lg">
        <div className="px-4 py-5 border-b border-gray-200 sm:px-6">
          <h3 className="text-lg leading-6 font-medium text-gray-900">
            Performance par Commercial
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Commercial
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Visites Réalisées
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Objectif
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Performance
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              <tr>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className="h-10 w-10 rounded-full bg-green-500 flex items-center justify-center text-white font-medium">
                      A
                    </div>
                    <div className="ml-4">
                      <div className="text-sm font-medium text-gray-900">Ahmed Boumlik</div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  547
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  555
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className="w-full bg-gray-200 rounded-full h-2.5 mr-2 w-32">
                      <div className="bg-green-600 h-2.5 rounded-full" style={{ width: '98.7%' }}></div>
                    </div>
                    <span className="text-sm text-gray-900 font-medium">98.7%</span>
                  </div>
                </td>
              </tr>
              <tr>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className="h-10 w-10 rounded-full bg-green-500 flex items-center justify-center text-white font-medium">
                      K
                    </div>
                    <div className="ml-4">
                      <div className="text-sm font-medium text-gray-900">Karim Benzarti</div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  523
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  550
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className="w-full bg-gray-200 rounded-full h-2.5 mr-2 w-32">
                      <div className="bg-green-600 h-2.5 rounded-full" style={{ width: '95.1%' }}></div>
                    </div>
                    <span className="text-sm text-gray-900 font-medium">95.1%</span>
                  </div>
                </td>
              </tr>
              <tr>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className="h-10 w-10 rounded-full bg-green-500 flex items-center justify-center text-white font-medium">
                      L
                    </div>
                    <div className="ml-4">
                      <div className="text-sm font-medium text-gray-900">Leila Bouaziz</div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  489
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  525
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className="w-full bg-gray-200 rounded-full h-2.5 mr-2 w-32">
                      <div className="bg-yellow-600 h-2.5 rounded-full" style={{ width: '93.1%' }}></div>
                    </div>
                    <span className="text-sm text-gray-900 font-medium">93.1%</span>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default PerformanceReport;