import { useState, useEffect } from 'react';
import { UsersIcon, PlusIcon, MinusIcon } from '@heroicons/react/outline';

const ZoneAssignment = ({ zoneId, zoneName }) => {
  const [assignedUsers, setAssignedUsers] = useState([]);
  const [availableUsers, setAvailableUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedUser, setSelectedUser] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // Mock data for demonstration
        // In a real application, you would fetch this data from your API
        await new Promise(resolve => setTimeout(resolve, 800));

        // Mock assigned users
        const mockAssignedUsers = [
          { id: 1, name: 'Ahmed Boumlik', role: 'commercial', performance: 85 },
          { id: 2, name: 'Karim Benzarti', role: 'commercial', performance: 70 },
        ];

        // Mock available users
        const mockAvailableUsers = [
          { id: 3, name: 'Leila Bouaziz', role: 'commercial', performance: 45 },
          { id: 4, name: 'Sofiane Feghouli', role: 'commercial', performance: 75 },
          { id: 5, name: 'Selma Rahmi', role: 'commercial', performance: 92 },
        ];

        setAssignedUsers(mockAssignedUsers);
        setAvailableUsers(mockAvailableUsers);
      } catch (err) {
        setError('Erreur lors du chargement des données');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [zoneId]);

  const handleAssign = async () => {
    if (!selectedUser) return;

    setLoading(true);
    try {
      // In a real application, you would call your API
      await new Promise(resolve => setTimeout(resolve, 800));

      const userToAssign = availableUsers.find(user => user.id.toString() === selectedUser);
      if (userToAssign) {
        setAssignedUsers([...assignedUsers, userToAssign]);
        setAvailableUsers(availableUsers.filter(user => user.id.toString() !== selectedUser));
        setSelectedUser('');
      }
    } catch (err) {
      setError('Erreur lors de l\'affectation');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUnassign = async (userId) => {
    setLoading(true);
    try {
      // In a real application, you would call your API
      await new Promise(resolve => setTimeout(resolve, 800));

      const userToUnassign = assignedUsers.find(user => user.id === userId);
      if (userToUnassign) {
        setAvailableUsers([...availableUsers, userToUnassign]);
        setAssignedUsers(assignedUsers.filter(user => user.id !== userId));
      }
    } catch (err) {
      setError('Erreur lors de la suppression');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading && assignedUsers.length === 0 && availableUsers.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-12 h-12 border-4 border-t-4 border-gray-200 rounded-full loader border-t-green-600 animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="bg-white shadow rounded-lg">
      <div className="px-4 py-5 border-b border-gray-200 sm:px-6">
        <h3 className="text-lg font-medium leading-6 text-gray-900">
          Affectation des Commerciaux - {zoneName}
        </h3>
        <p className="mt-1 text-sm text-gray-500">
          Gérez l'affectation des commerciaux pour cette zone
        </p>
      </div>

      {error && (
        <div className="p-4 m-4 text-red-700 bg-red-100 rounded-md">
          <p>{error}</p>
        </div>
      )}

      <div className="p-6">
        {/* Assignment Form */}
        <div className="mb-6 p-4 border border-gray-200 rounded-md">
          <h4 className="text-base font-medium text-gray-700 mb-3">Ajouter un commercial</h4>
          <div className="sm:flex sm:items-end">
            <div className="w-full sm:max-w-xs">
              <label htmlFor="commercial" className="sr-only">
                Commercial
              </label>
              <select
                id="commercial"
                name="commercial"
                value={selectedUser}
                onChange={(e) => setSelectedUser(e.target.value)}
                className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm rounded-md"
              >
                <option value="">Sélectionner un commercial</option>
                {availableUsers.map(user => (
                  <option key={user.id} value={user.id}>{user.name}</option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={handleAssign}
              disabled={!selectedUser || loading}
              className="mt-3 w-full inline-flex items-center justify-center px-4 py-2 border border-transparent shadow-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
            >
              {loading ? (
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              ) : (
                <PlusIcon className="-ml-1 mr-2 h-4 w-4" />
              )}
              Affecter
            </button>
          </div>
        </div>

        {/* Assigned Users List */}
        <h4 className="text-base font-medium text-gray-700 mb-3">Commerciaux affectés</h4>
        {assignedUsers.length === 0 ? (
          <div className="text-center py-6 bg-gray-50 rounded-md">
            <UsersIcon className="mx-auto h-10 w-10 text-gray-400" />
            <p className="mt-2 text-sm text-gray-500">Aucun commercial affecté à cette zone</p>
          </div>
        ) : (
          <div className="overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nom</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Performance</th>
                  <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {assignedUsers.map(user => (
                  <tr key={user.id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="h-8 w-8 rounded-full bg-green-500 flex items-center justify-center text-white font-medium">
                          {user.name.charAt(0)}
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">{user.name}</div>
                          <div className="text-sm text-gray-500">{user.role}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="w-16 bg-gray-200 rounded h-2 mr-2">
                          <div
                            className={`h-2 rounded ${user.performance >= 80 ? 'bg-green-500' : user.performance >= 60 ? 'bg-yellow-500' : 'bg-red-500'}`}
                            style={{ width: `${user.performance}%` }}
                          />
                        </div>
                        <span className="text-sm text-gray-700">{user.performance}%</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button
                        onClick={() => handleUnassign(user.id)}
                        className="inline-flex items-center px-3 py-1 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                      >
                        <MinusIcon className="-ml-1 mr-1 h-4 w-4" />
                        Retirer
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default ZoneAssignment;