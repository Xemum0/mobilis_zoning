import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Suspense, lazy } from 'react';
import { AuthProvider } from './context/AuthContext';

// Layouts
import AuthLayout from './layouts/AuthLayout';
import DashboardLayout from './layouts/DashboardLayout';

// Auth Pages
import LoginPage from './pages/auth/LoginPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';
import RegisterPage from './pages/auth/RegisterPage';

// Load other pages lazily for better performance
const DashboardPage = lazy(() => import('./pages/dashboard/DashboardPage'));
const CviListPage = lazy(() => import('./pages/cvi/CviListPage'));
const CviDetailPage = lazy(() => import('./pages/cvi/CviDetailPage'));
const CviMapPage = lazy(() => import('./pages/cvi/CviMapPage'));
const SalesPointsPage = lazy(() => import('./pages/sales-points/SalesPointsPage'));
const SalesPointDetailPage = lazy(() => import('./pages/sales-points/SalesPointDetailPage'));
const ZonesPage = lazy(() => import('./pages/zones/ZonesPage'));
const ZoneDetailPage = lazy(() => import('./pages/zones/ZoneDetailPage'));
const ReportsPage = lazy(() => import('./pages/reports/ReportsPage'));
const ProspectionPage = lazy(() => import('./pages/prospection/ProspectionPage'));
const SettingsPage = lazy(() => import('./pages/settings/SettingsPage'));
const ErrorPage = lazy(() => import('./pages/ErrorPage'));

// Loading component for suspense fallback
const Loading = () => (
  <div className="flex items-center justify-center min-h-screen bg-gray-100">
    <div className="w-12 h-12 border-4 border-t-4 border-gray-200 rounded-full loader border-t-green-600 animate-spin"></div>
  </div>
);

function App() {
  return (
    <AuthProvider>
      <Router>
        <Suspense fallback={<Loading />}>
          <Routes>
            {/* Auth Routes */}
            <Route path="/auth" element={<AuthLayout />}>
              <Route path="login" element={<LoginPage />} />
              <Route path="register" element={<RegisterPage />} />
              <Route path="forgot-password" element={<ForgotPasswordPage />} />
            </Route>
            
            {/* Dashboard Routes */}
            <Route path="/" element={<DashboardLayout />}>
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard" element={<DashboardPage />} />
              
              {/* CVI Routes */}
              <Route path="cvi" element={<CviListPage />} />
              <Route path="cvi/:id" element={<CviDetailPage />} />
              <Route path="map" element={<CviMapPage />} />
              
              {/* Sales Points Routes */}
              <Route path="sales-points" element={<SalesPointsPage />} />
              <Route path="sales-points/:id" element={<SalesPointDetailPage />} />
              
              {/* Zones Routes */}
              <Route path="zones" element={<ZonesPage />} />
              <Route path="zones/:id" element={<ZoneDetailPage />} />
              
              {/* Other Routes */}
              <Route path="reports" element={<ReportsPage />} />
              <Route path="prospection" element={<ProspectionPage />} />
              <Route path="settings" element={<SettingsPage />} />
            </Route>
            
            {/* Catch-all Error Route */}
            <Route path="*" element={<ErrorPage />} />
          </Routes>
        </Suspense>
      </Router>
    </AuthProvider>
  );
}

export default App;