import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import PageHeader from '../../components/common/PageHeader';
import SalesPointDetail from '../../components/sales-points/SalesPointDetail';

const SalesPointDetailPage = () => {
  const { id } = useParams();
  const [loading, setLoading] = useState(true);
  const [salesPoint, setSalesPoint] = useState(null);
  const [error, setError] = useState(null);

  // Breadcrumbs for the header
  const breadcrumbs = [
    { name: 'Points de vente', href: '/sales-points' },
    { name: `Détail du point de vente`, href: `/sales-points/${id}` },
  ];

  useEffect(() => {
    const fetchSalesPoint = async () => {
      setLoading(true);
      setError(null);

      try {
        // In a real app, you would fetch data from the API
        // const response = await api.get(`/sales-points/${id}`);
        
        // Mock data for demonstration
        await new Promise(resolve => setTimeout(resolve, 800));

        const mockSalesPoint = {
          id: parseInt(id),
          name: "Mobilis Alger Centre",
          address: "15 Rue Didouche Mourad, Alger",
          phone: "023 12 34 56",
          email: "pdv-algercentre@mobilis.dz",
          registrationNumber: "RC-12345-B-19",
          taxNumber: "NIF-98765432",
          wilaya: "Alger",
          commune: "Alger Centre",
          status: "active",
          type: "retail",
          manager: "Mohamed Belhadj",
          managerPhone: "0555 12 34 56",
          zone: {
            id: 1,
            name: "Zone Centre"
          },
          latitude: 36.7762,
          longitude: 3.0541,
          createdAt: "2023-05-15",
          lastVisit: "2025-03-15",
          totalVisits: 87,
          rating: 4,
          visitFrequency: "weekly",
          notes: "Point de vente situé au centre-ville d'Alger avec une forte affluence. Équipement complet et bonne visibilité.",
          visits: [
            {
              id: 1,
              agent: {
                id: 1,
                name: "Ahmed Boumlik"
              },
              date: "2025-03-15",
              duration: 25,
              status: "completed",
              notes: "Visite de routine, tout est en ordre."
            },
            {
              id: 2,
              agent: {
                id: 2,
                name: "Karim Benzarti"
              },
              date: "2025-03-01",
              duration: 20,
              status: "completed",
              notes: "Stock vérifié, commande effectuée."
            },
            {
              id: 3,
              agent: {
                id: 1,
                name: "Ahmed Boumlik"
              },
              date: "2025-02-15",
              duration: 15,
              status: "completed",
              notes: "Formation du nouveau vendeur."
            }
          ]
        };

        setSalesPoint(mockSalesPoint);
      } catch (err) {
        setError("Erreur lors du chargement des données");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchSalesPoint();
  }, [id]);

  return (
    <div>
      <PageHeader
        title={salesPoint?.name || "Détail du point de vente"}
        subtitle="Informations détaillées du point de vente"
        breadcrumbs={breadcrumbs}
      />
      <div className="mt-6">
        <SalesPointDetail 
          salesPoint={salesPoint} 
          loading={loading} 
        />
      </div>
    </div>
  );
};

export default SalesPointDetailPage;