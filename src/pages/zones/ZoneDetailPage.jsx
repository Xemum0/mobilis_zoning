import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import PageHeader from "../../components/common/PageHeader";
import ZoneDetail from "../../components/zones/ZoneDetail";

const ZoneDetailPage = () => {
  const { id } = useParams();
  const [loading, setLoading] = useState(true);
  const [zone, setZone] = useState(null);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  // Breadcrumbs for the header
  const breadcrumbs = [
    { name: "Zones", href: "/zones" },
    { name: `Détails de la Zone`, href: `/zones/${id}` },
  ];

  useEffect(() => {
    // Reset state when ID changes
    setLoading(true);
    setZone(null);
    setError(null);

    const fetchZone = async () => {
      try {
        // Mock data for demonstration
        await new Promise((resolve) => setTimeout(resolve, 800));

        const mockZone = {
          id: parseInt(id),
          name: `Zone ${id}`, // Make name dynamic based on ID
          wilaya: "Alger",
          communes: ["Sidi M'Hamed", "El Madania", "Belouizdad", "Bab El Oued"],
          pdvCount: 42,
          commercialCount: 3,
          areaSize: "15 km²",
          status: "active",
          createdAt: "2025-01-15T09:30:00",
          createdBy: {
            id: 1,
            name: "Ahmed Boumlik",
          },
          assignedCommercials: [
            { id: 1, name: "Karim Benzarti", visitsCount: 14 },
            { id: 2, name: "Leila Bouaziz", visitsCount: 15 },
            { id: 3, name: "Sofiane Feghouli", visitsCount: 13 },
          ],
          pdvDensity: "high",
          averageVisitDuration: "45 minutes",
          coverageRate: "92%",
          notes:
            "Zone à fort potentiel avec une concentration élevée de PDV dans le centre-ville. Nécessite des visites fréquentes.",
          history: [
            {
              id: 1,
              date: "2025-01-15T09:30:00",
              user: "Ahmed Boumlik",
              action: "create",
              notes: "Création de la zone avec 38 PDV initialement.",
            },
            {
              id: 2,
              date: "2025-02-10T14:15:00",
              user: "Karim Benzarti",
              action: "update",
              notes: "Ajout de 4 nouveaux PDV suite à la prospection.",
            },
            {
              id: 3,
              date: "2025-03-01T11:00:00",
              user: "Leila Bouaziz",
              action: "assign",
              notes:
                "Réaffectation des commerciaux pour équilibrer la charge de travail.",
            },
          ],
          mapData: {
            center: { lat: 36.7525, lng: 3.0425 },
            bounds: {
              north: 36.8,
              south: 36.7,
              east: 3.1,
              west: 2.98,
            },
            pdvLocations: [
              { id: 1, lat: 36.753, lng: 3.04, name: "PDV El Biar" },
              { id: 2, lat: 36.755, lng: 3.038, name: "PDV Didouche" },
              // ... more PDV locations
            ],
          },
        };

        setZone(mockZone);
      } catch (err) {
        setError("Erreur lors du chargement des données");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchZone();
  }, [id]); // Make sure id is in the dependency array

  return (
    <div>
      <PageHeader
        title={`Détails de la Zone ${id}`} // Make title dynamic
        subtitle="Informations et suivi de la zone commerciale"
        breadcrumbs={breadcrumbs}
      />
      <div className="mt-6">
        <ZoneDetail zone={zone} loading={loading} error={error} />
      </div>
    </div>
  );
};

export default ZoneDetailPage;
