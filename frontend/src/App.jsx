// /DaSpCoRate/frontend/src/App.jsx (FINALE, SAUBERE VERSION)
import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useAuth } from './context/AuthContext';

// Layouts
import ProtectedRoute from './components/ProtectedRoute';
import AdminLayout from './components/AdminLayout';
import DashboardLayout from './components/DashboardLayout';
import CoupleLayout from './components/CoupleLayout';
import PublicLayout from './components/PublicLayout';

// Pages (Lazy-Loaded für schnelles Laden auf Smartphones)
const ConsentPage = lazy(() => import('./pages/ConsentPage'));
const AdminDashboardPage = lazy(() => import('./pages/AdminDashboardPage'));
const DashboardOverviewPage = lazy(() => import('./pages/DashboardOverviewPage'));
const CouplesManagementPage = lazy(() => import('./pages/CouplesManagementPage'));
const SessionsManagementPage = lazy(() => import('./pages/SessionsManagementPage'));
const SessionDetailPage = lazy(() => import('./pages/SessionDetailPage'));
const CoupleDashboardPage = lazy(() => import('./pages/CoupleDashboardPage'));
const CoupleHistoryPage = lazy(() => import('./pages/CoupleHistoryPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const ImpressumPage = lazy(() => import('./pages/ImpressumPage'));
const DatenschutzPage = lazy(() => import('./pages/DatenschutzPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const AdminTrainerManagementPage = lazy(() => import('./pages/AdminTrainerManagementPage'));
const CouplesRatingPage = lazy(() => import('./pages/CouplesRatingPage'));
const AdminConsentPage = lazy(() => import('./pages/AdminConsentPage'));
const ForgotPasswordPage = lazy(() => import('./pages/ForgotPasswordPage'));
const ResetPasswordPage = lazy(() => import('./pages/ResetPasswordPage'));

const PageFallback = () => (
  <div className="flex items-center justify-center min-h-[40vh]">
    <div className="text-sm font-medium text-gray-500 dark:text-gray-400">Lade Seite...</div>
  </div>
);

function App() {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-100 dark:bg-gray-900">
        <div className="text-xl font-semibold text-gray-600 dark:text-gray-300">Lade Anwendung...</div>
      </div>
    ); 
  }

  return (
    <div>
      <Suspense fallback={<PageFallback />}>
      <Routes>
        
        {/* 1. Login steht alleine (bringt eigenes Layout mit) */}
        <Route path="/login" element={<LoginPage />} />

        {/* 2. Öffentliche Seiten GRUPPIERT unter PublicLayout (Nutzung von Outlet) */}
        <Route element={<PublicLayout />}>
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route path="/impressum" element={<ImpressumPage />} />
            <Route path="/datenschutz" element={<DatenschutzPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/consent" element={<ConsentPage />} />
        </Route>


        {/* --- ADMIN BEREICH --- */}
        <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboardPage />} />
            <Route path="trainers" element={<AdminTrainerManagementPage />} />
            <Route path="couples" element={<CouplesManagementPage />} />
            <Route path="wertungen/:coupleId" element={<CouplesRatingPage />} />
            <Route path="consent" element={<AdminConsentPage />} />
          </Route>
        </Route>


        {/* --- TRAINER BEREICH --- */}
        <Route element={<ProtectedRoute allowedRoles={['trainer']} />}>
          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route index element={<DashboardOverviewPage />} />
            <Route path="couples" element={<CouplesManagementPage />} />
            <Route path="wertungen/:coupleId" element={<CouplesRatingPage />} />
            <Route path="sessions" element={<SessionsManagementPage />} />
            <Route path="sessions/:sessionId" element={<SessionDetailPage />} />
            <Route path="profile" element={<ProfilePage />} />
          </Route>
        </Route>


        {/* --- PAAR BEREICH --- */}
        <Route element={<ProtectedRoute allowedRoles={['couple']} />}>
          <Route path="/couple-dashboard" element={<CoupleLayout />}>
            <Route index element={<CoupleDashboardPage />} />
            <Route path="history" element={<CoupleHistoryPage />} />
            <Route path="profile" element={<ProfilePage />} />
          </Route>
        </Route>

        
        {/* --- INTELLIGENTE ROOT-ROUTE (REDIRECT) --- */}
        <Route
          path="/"
          element={
            isAuthenticated && user ? (
              user.role === 'admin'   ? <Navigate to="/admin" replace /> :
              user.role === 'trainer' ? <Navigate to="/dashboard" replace /> :
              <Navigate to="/couple-dashboard" replace />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        
        <Route path="*" element={<Navigate to="/" replace />} />

      </Routes>
      </Suspense>
      <Toaster position="top-right" />
    </div>
  );
}

export default App;