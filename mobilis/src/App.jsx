import { useState } from "react";
import Papa from "papaparse";
import MapComponent from "./components/MapComponent";
import ZoningService from "./utils/ZoningService";
import PathOptimizationService from "./utils/PathOptimizationService";
import ErrorBoundary from "./components/ErrorBoundary";

const Card = ({ children, className = "" }) => (
  <div className={`bg-white rounded-lg shadow-md ${className}`}>{children}</div>
);

const CardHeader = ({ children }) => (
  <div className="p-4 border-b border-gray-200">{children}</div>
);

const CardTitle = ({ children }) => (
  <h3 className="text-lg font-semibold text-gray-900">{children}</h3>
);

const CardContent = ({ children, className = "" }) => (
  <div className={`p-4 ${className}`}>{children}</div>
);

const Button = ({ children, onClick, disabled, className = "" }) => (
  <button
    onClick={onClick}
    disabled={disabled}
    className={`px-4 py-2 rounded-md font-medium transition-colors
      ${
        disabled
          ? "bg-gray-300 cursor-not-allowed"
          : "bg-green-600 hover:bg-green-700 text-white"
      }
      ${className}`}
  >
    {children}
  </button>
);

const Input = ({
  type = "text",
  value,
  onChange,
  className = "",
  ...props
}) => (
  <input
    type={type}
    value={value}
    onChange={onChange}
    className={`w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 ${className}`}
    {...props}
  />
);

const Label = ({ children, htmlFor, className = "" }) => (
  <label
    htmlFor={htmlFor}
    className={`block text-sm font-medium text-gray-700 mb-1 ${className}`}
  >
    {children}
  </label>
);

const Alert = ({ children, variant = "info", className = "" }) => {
  const bgColor =
    variant === "destructive"
      ? "bg-red-50 text-red-700"
      : "bg-blue-50 text-blue-700";
  return (
    <div className={`p-4 rounded-md ${bgColor} ${className}`}>{children}</div>
  );
};

const AlertDescription = ({ children }) => (
  <p className="text-sm">{children}</p>
);

const validateCsvData = (data) => {
  if (!data || data.length === 0) {
    throw new Error("Le fichier CSV est vide");
  }

  const requiredFields = {
    "nom du point de vente": "name",
    latitude: "latitude",
    longitude: "longitude",
    commune: "city",
    wilaya: "region",
    daira: "district",
  };

  const headers = Object.keys(data[0]).map((h) => h.toLowerCase());
  const missingFields = Object.keys(requiredFields).filter(
    (field) => !headers.includes(field.toLowerCase())
  );

  if (missingFields.length > 0) {
    throw new Error(`Champs requis manquants: ${missingFields.join(", ")}`);
  }

  data.forEach((row, index) => {
    Object.keys(requiredFields).forEach((field) => {
      if (!row[field] && row[field] !== 0) {
        throw new Error(`${field} manquant à la ligne ${index + 1}`);
      }
    });

    const lat = parseFloat(row["latitude"]);
    const lng = parseFloat(row["longitude"]);

    if (isNaN(lat) || isNaN(lng)) {
      throw new Error(`Latitude ou longitude invalide à la ligne ${index + 1}`);
    }

    if (lat < 18.96 || lat > 37.09) {
      throw new Error(`Latitude invalide à la ligne ${index + 1}`);
    }
    if (lng < -8.67 || lng > 11.99) {
      throw new Error(`Longitude invalide à la ligne ${index + 1}`);
    }
  });

  return true;
};

const transformCsvData = (data) => {
  return data
    .map((row) => {
      const lat = parseFloat(row["latitude"]);
      const lng = parseFloat(row["longitude"]);

      if (isNaN(lat) || isNaN(lng)) {
        console.warn(
          `Invalid latitude or longitude in row: ${JSON.stringify(row)}`
        );
        return null;
      }

      return {
        name: row["nom du point de vente"],
        latitude: lat,
        longitude: lng,
        city: row["commune"],
        district: row["daira"],
        region: row["wilaya"],
      };
    })
    .filter((point) => {
      if (!point) return false;
      const isLatValid = point.latitude >= 18.96 && point.latitude <= 37.09;
      const isLngValid = point.longitude >= -8.67 && point.longitude <= 11.99;
      return isLatValid && isLngValid;
    });
};

const App = () => {
  const [salesPoints, setSalesPoints] = useState([]);
  const [zones, setZones] = useState([]);
  const [paths, setPaths] = useState([]);
  const [numManagers, setNumManagers] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
  const [selectedZone, setSelectedZone] = useState(null);
  const [selectedPath, setSelectedPath] = useState(null);
  const [pathDistance, setPathDistance] = useState(0);

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];

    if (!file) {
      setError("Veuillez sélectionner un fichier");
      return;
    }

    if (!file.name.endsWith(".csv")) {
      setError("Veuillez télécharger un fichier CSV");
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const results = await new Promise((resolve, reject) => {
        Papa.parse(file, {
          header: true,
          skipEmptyLines: "greedy",
          transform: (value) => value.trim(),
          transformHeader: (header) => header.trim().toLowerCase(),
          complete: (results) => resolve(results),
          error: (error) =>
            reject(new Error(`Erreur d'analyse CSV: ${error.message}`)),
        });
      });

      if (results.errors && results.errors.length > 0) {
        const errorMessage = results.errors
          .map((err) => `Ligne ${err.row}: ${err.message}`)
          .join(", ");
        throw new Error(`Erreurs d'analyse CSV: ${errorMessage}`);
      }

      validateCsvData(results.data);
      const transformedData = transformCsvData(results.data);
      setSalesPoints(transformedData);

      setSuccessMessage(
        `${transformedData.length} points de vente chargés avec succès`
      );
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (error) {
      setError(error.message);
      // setSalesPoints([]);
    } finally {
      setLoading(false);
    }
  };

  const handleZoningCalculation = async () => {
    try {
      setLoading(true);
      setError(null);
      setSelectedZone(null);
      setSelectedPath(null);
      setPathDistance(0);

      const zoningService = new ZoningService(salesPoints, numManagers);
      const calculatedZones = await zoningService.calculateZones();
      setZones(calculatedZones);
      setPaths([]); // Clear existing paths

      setSuccessMessage("Zones calculées avec succès");
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      setError("Erreur de calcul des zones: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePathCalculation = async (zoneIndex) => {
    try {
      setLoading(true);
      setError(null);
      setSelectedZone(zoneIndex);

      const zonePoints = zones[zoneIndex].points;
      const pathService = new PathOptimizationService(zonePoints);
      const optimizedPath = await pathService.optimizePath();

      // Calculate total distance
      let totalDistance = 0;
      for (let i = 0; i < optimizedPath.length - 1; i++) {
        const point1 = optimizedPath[i];
        const point2 = optimizedPath[i + 1];
        totalDistance += pathService.calculateDistance(
          point1.latitude,
          point1.longitude,
          point2.latitude,
          point2.longitude
        );
      }

      setSelectedPath(optimizedPath);
      setPathDistance(totalDistance);

      // Update paths array for visualization
      const newPaths = [...paths];
      newPaths[zoneIndex] = optimizedPath;
      setPaths(newPaths);

      setSuccessMessage(`Itinéraire optimisé pour la Zone ${zoneIndex + 1}`);
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      setError("Erreur de calcul d'itinéraire: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-green-600">ATM Mobilis</h1>
            <p className="text-gray-600">Système de Gestion des Zones</p>
          </div>
          <img src="/ATM_Mobilis.svg.png" alt="Logo Mobilis" className="h-16" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="space-y-6">
            {/* File Upload Card */}
            <Card>
              <CardHeader>
                <CardTitle>Points de Vente</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex flex-col space-y-2">
                    <Label htmlFor="file-upload">Fichier CSV</Label>
                    <Input
                      id="file-upload"
                      type="file"
                      accept=".csv"
                      onChange={handleFileUpload}
                      className="cursor-pointer"
                    />
                  </div>
                  {error && (
                    <Alert variant="destructive">
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  )}
                  {successMessage && (
                    <Alert>
                      <AlertDescription>{successMessage}</AlertDescription>
                    </Alert>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Zone Configuration Card */}
            <Card>
              <CardHeader>
                <CardTitle>Configuration des Zones</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex flex-col space-y-2">
                    <Label htmlFor="num-managers">
                      Nombre de Gestionnaires de Zone
                    </Label>
                    <Input
                      id="num-managers"
                      type="number"
                      min="1"
                      value={numManagers}
                      onChange={(e) => setNumManagers(parseInt(e.target.value))}
                    />
                  </div>
                  <Button
                    className="w-full"
                    onClick={handleZoningCalculation}
                    disabled={!salesPoints.length || loading}
                  >
                    {loading ? "Calcul en cours..." : "Calculer les Zones"}
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Zone Management and Path Optimization */}
            {zones.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Gestion des Zones</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {zones.map((zone, index) => (
                      <div
                        key={index}
                        className="p-4 border rounded-lg bg-gray-50 space-y-3"
                      >
                        <div className="flex justify-between items-center">
                          <div>
                            <h4 className="font-medium text-gray-900">
                              Zone {index + 1}
                            </h4>
                            <p className="text-sm text-gray-500">
                              {zone.points.length} points de vente
                            </p>
                          </div>
                          <div
                            className="w-4 h-4 rounded-full"
                            style={{ backgroundColor: zone.color }}
                          />
                        </div>
                        <Button
                          onClick={() => handlePathCalculation(index)}
                          disabled={loading}
                          className="w-full text-sm"
                        >
                          {loading && selectedZone === index
                            ? "Calcul en cours..."
                            : "Calculer l'itinéraire optimal"}
                        </Button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Path Details */}
            {selectedPath && (
              <Card>
                <CardHeader>
                  <CardTitle>
                    Détails de l'Itinéraire - Zone {selectedZone + 1}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="text-sm">
                      <p>Distance totale: {pathDistance.toFixed(2)} km</p>
                      <p>Nombre de points: {selectedPath.length}</p>
                    </div>
                    <div className="mt-4">
                      <h4 className="font-medium mb-2">Ordre des visites:</h4>
                      <div className="max-h-48 overflow-y-auto space-y-1">
                        {selectedPath.map((point, idx) => (
                          <div
                            key={idx}
                            className="text-sm flex items-center space-x-2"
                          >
                            <span className="font-medium">{idx + 1}.</span>
                            <span>{point.name}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Map Component */}
          <div className="lg:col-span-2">
            <Card className="h-[800px]">
              <CardContent className="h-full">
                <ErrorBoundary>
                  <MapComponent
                    salesPoints={salesPoints}
                    zones={zones}
                    paths={paths}
                  />
                </ErrorBoundary>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;
