import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import PageHeader from "../../components/common/PageHeader";
import {
  MagnifyingGlassIcon,
  FunnelIcon,
  ArrowPathIcon,
  MapPinIcon,
  PlusIcon,
  ChevronRightIcon,
  ArrowUpTrayIcon,
  DocumentArrowUpIcon,
} from "@heroicons/react/24/outline";
import { CheckCircleIcon, XCircleIcon } from "@heroicons/react/24/solid";
import DataTable from "../../components/common/DataTable";

const SalesPointsPage = () => {
  const [loading, setLoading] = useState(true);
  const [salesPoints, setSalesPoints] = useState([]);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterWilaya, setFilterWilaya] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [selectedRows, setSelectedRows] = useState([]);
  const [csvData, setCsvData] = useState(null);
  const [responsibleZones, setResponsibleZones] = useState(0);
  const [showResponsibleInput, setShowResponsibleInput] = useState(false);

  // Breadcrumbs for the header
  const breadcrumbs = [{ name: "Points de vente", href: "/sales-points" }];

  // Table columns definition
  const columns = [
    {
      key: "name",
      header: "Nom",
      render: (row) => (
        <div>
          <div className="font-medium text-gray-900">{row.name}</div>
          <div className="text-sm text-gray-500">{row.address}</div>
        </div>
      ),
      sortable: true,
    },
    {
      key: "wilaya",
      header: "Wilaya",
      render: (row) => <div>{row.wilaya}</div>,
      sortable: true,
    },
    {
      key: "zone",
      header: "Zone",
      render: (row) => <div>{row.zone || "Non assigné"}</div>,
      sortable: true,
    },
    {
      key: "phone",
      header: "Téléphone",
      render: (row) => <div>{row.phone}</div>,
      sortable: false,
    },
    {
      key: "status",
      header: "Statut",
      render: (row) => (
        <span
          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
            row.status === "active"
              ? "bg-green-100 text-green-800"
              : row.status === "inactive"
              ? "bg-red-100 text-red-800"
              : "bg-yellow-100 text-yellow-800"
          }`}
        >
          {row.status === "active" ? (
            <CheckCircleIcon className="mr-1 h-3 w-3" />
          ) : row.status === "inactive" ? (
            <XCircleIcon className="mr-1 h-3 w-3" />
          ) : null}
          {row.status === "active"
            ? "Actif"
            : row.status === "inactive"
            ? "Inactif"
            : row.status}
        </span>
      ),
      sortable: true,
    },
    {
      key: "lastVisit",
      header: "Dernière Visite",
      render: (row) => (
        <div>
          {row.lastVisit
            ? new Date(row.lastVisit).toLocaleDateString()
            : "Jamais"}
        </div>
      ),
      sortable: true,
    },
    {
      key: "actions",
      header: "",
      render: (row) => (
        <div className="flex justify-end">
          <Link
            to={`/sales-points/${row.id}`}
            className="text-green-600 hover:text-green-900"
          >
            <ChevronRightIcon className="h-5 w-5" />
          </Link>
        </div>
      ),
      sortable: false,
      className: "w-10",
    },
  ];

  useEffect(() => {
    const fetchSalesPoints = async () => {
      setLoading(true);
      setError(null);

      try {
        // In a real app, you would fetch data from the API
        // const response = await api.get('/sales-points');

        // Mock data for demonstration
        await new Promise((resolve) => setTimeout(resolve, 1000));

        const mockSalesPoints = [
          {
            id: 1,
            name: "Mobilis Alger Centre",
            address: "15 Rue Didouche Mourad, Alger",
            phone: "023 12 34 56",
            wilaya: "Alger",
            commune: "Alger Centre",
            zone: "Zone Centre",
            status: "active",
            lastVisit: "2025-03-15",
          },
          {
            id: 2,
            name: "Mobilis Bab Ezzouar",
            address: "Centre Commercial, Bab Ezzouar, Alger",
            phone: "023 98 76 54",
            wilaya: "Alger",
            commune: "Bab Ezzouar",
            zone: "Zone Est",
            status: "active",
            lastVisit: "2025-03-10",
          },
          {
            id: 3,
            name: "Mobilis Oran Centre",
            address: "23 Boulevard Larbi Ben M'Hidi, Oran",
            phone: "041 23 45 67",
            wilaya: "Oran",
            commune: "Oran Centre",
            zone: "Zone Ouest",
            status: "active",
            lastVisit: "2025-03-12",
          },
          {
            id: 4,
            name: "Mobilis Constantine",
            address: "7 Rue Ben Badis, Constantine",
            phone: "031 45 67 89",
            wilaya: "Constantine",
            commune: "Constantine",
            zone: "Zone Est",
            status: "inactive",
            lastVisit: "2025-02-20",
          },
          {
            id: 5,
            name: "Mobilis Annaba",
            address: "12 Boulevard du Front de Mer, Annaba",
            phone: "038 56 78 90",
            wilaya: "Annaba",
            commune: "Annaba",
            zone: "Zone Est",
            status: "active",
            lastVisit: "2025-03-05",
          },
          {
            id: 6,
            name: "Mobilis Blida",
            address: "5 Boulevard Abdelkader, Blida",
            phone: "025 67 89 01",
            wilaya: "Blida",
            commune: "Blida",
            zone: "Zone Centre",
            status: "pending",
            lastVisit: null,
          },
          {
            id: 7,
            name: "Mobilis Sétif",
            address: "45 Rue des Frères Mokrane, Sétif",
            phone: "036 78 90 12",
            wilaya: "Sétif",
            commune: "Sétif",
            zone: "Zone Est",
            status: "active",
            lastVisit: "2025-03-01",
          },
          {
            id: 8,
            name: "Mobilis Tlemcen",
            address: "8 Rue Larbi Ben M'Hidi, Tlemcen",
            phone: "043 89 01 23",
            wilaya: "Tlemcen",
            commune: "Tlemcen",
            zone: "Zone Ouest",
            status: "active",
            lastVisit: "2025-02-28",
          },
          {
            id: 9,
            name: "Mobilis Béjaïa",
            address: "32 Avenue de la Liberté, Béjaïa",
            phone: "034 90 12 34",
            wilaya: "Béjaïa",
            commune: "Béjaïa",
            zone: "Zone Centre",
            status: "inactive",
            lastVisit: "2025-01-15",
          },
          {
            id: 10,
            name: "Mobilis Biskra",
            address: "18 Rue Zighoud Youcef, Biskra",
            phone: "033 01 23 45",
            wilaya: "Biskra",
            commune: "Biskra",
            zone: "Zone Sud",
            status: "active",
            lastVisit: "2025-03-08",
          },
        ];

        setSalesPoints(mockSalesPoints);
        setResponsibleZones(
          new Set(mockSalesPoints.map((point) => point.zone)).size
        );
      } catch (err) {
        setError("Erreur lors du chargement des données");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchSalesPoints();
  }, []);

  // Filter data based on search term and filters
  const filteredData = salesPoints.filter((item) => {
    // Apply search filter
    const matchesSearch =
      searchTerm === "" ||
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.address.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.phone.includes(searchTerm);

    // Apply wilaya filter
    const matchesWilaya =
      filterWilaya === "all" || item.wilaya === filterWilaya;

    // Apply status filter
    const matchesStatus =
      filterStatus === "all" || item.status === filterStatus;

    return matchesSearch && matchesWilaya && matchesStatus;
  });

  // Extract unique wilayas for filter dropdown
  const wilayas = ["all", ...new Set(salesPoints.map((item) => item.wilaya))];

  // Handle row selection
  const handleSelectionChange = (selectedIds) => {
    setSelectedRows(selectedIds);
  };

  // Handle row click - navigate to detail page
  const handleRowClick = (row) => {
    window.location.href = `/sales-points/${row.id}`;
  };

  // Handle CSV file upload
  const handleCsvUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const csvContent = e.target.result;
        // Process CSV content here
        setCsvData(csvContent);
        // Show input field to enter the number of responsible zones
        setShowResponsibleInput(true);
      };
      reader.readAsText(file);
    }
  };

  // Handle responsible zones input change
  const handleResponsibleZonesChange = (event) => {
    setResponsibleZones(parseInt(event.target.value, 10));
  };

  return (
    <div>
      <PageHeader
        title="Points de Vente"
        subtitle="Gestion des points de vente"
        breadcrumbs={breadcrumbs}
        actions={
          <div className="flex space-x-3">
            <label className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 cursor-pointer">
              <DocumentArrowUpIcon className="-ml-1 mr-2 h-5 w-5 text-gray-400" />
              Importer CSV
              <input
                type="file"
                accept=".csv"
                className="hidden"
                onChange={handleCsvUpload}
              />
            </label>
            <Link
              to="/sales-points/new"
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
            >
              <PlusIcon className="-ml-1 mr-2 h-5 w-5" />
              Ajouter un PDV
            </Link>
          </div>
        }
      />

      {/* Filters */}
      <div className="mb-6">
        <div className="bg-white p-4 shadow rounded-lg">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {/* Search */}
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:border-green-500 focus:ring-1 focus:ring-green-500 sm:text-sm"
                placeholder="Rechercher..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            {/* Wilaya filter */}
            <div>
              <select
                className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm rounded-md"
                value={filterWilaya}
                onChange={(e) => setFilterWilaya(e.target.value)}
              >
                <option value="all">Toutes les wilayas</option>
                {wilayas
                  .filter((w) => w !== "all")
                  .map((wilaya) => (
                    <option key={wilaya} value={wilaya}>
                      {wilaya}
                    </option>
                  ))}
              </select>
            </div>

            {/* Status filter */}
            <div>
              <select
                className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm rounded-md"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
              >
                <option value="all">Tous les statuts</option>
                <option value="active">Actif</option>
                <option value="inactive">Inactif</option>
                <option value="pending">En attente</option>
              </select>
            </div>
          </div>

          {/* Action buttons */}
          <div className="mt-4 flex justify-end space-x-3">
            <button
              type="button"
              className="inline-flex items-center p-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
              title="Plus de filtres"
            >
              <FunnelIcon className="h-5 w-5" />
            </button>
            <button
              type="button"
              className="inline-flex items-center p-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
              title="Actualiser"
            >
              <ArrowPathIcon className="h-5 w-5" />
            </button>
            <button
              type="button"
              className="inline-flex items-center p-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
              title="Voir sur la carte"
            >
              <MapPinIcon className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Display input for responsible zones if CSV is uploaded */}
      {showResponsibleInput && (
        <div className="mb-6">
          <div className="bg-white p-4 shadow rounded-lg">
            <label className="block text-sm font-medium text-gray-700">
              Nombre de zones responsables:
              <input
                type="number"
                className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm rounded-md"
                value={responsibleZones}
                onChange={handleResponsibleZonesChange}
              />
            </label>
          </div>
        </div>
      )}

      {/* Display number of responsible zones */}
      <div className="mb-6">
        <div className="bg-white p-4 shadow rounded-lg">
          <p className="text-lg font-medium text-gray-900">
            Nombre de zones responsables: {responsibleZones}
          </p>
        </div>
      </div>

      {/* Data table */}
      <DataTable
        columns={columns}
        data={filteredData}
        loading={loading}
        error={error}
        selectable={true}
        onSelectionChange={handleSelectionChange}
        onRowClick={handleRowClick}
        initialSort={{ key: "name", direction: "ascending" }}
        emptyMessage="Aucun point de vente trouvé"
      />
    </div>
  );
};

export default SalesPointsPage;
