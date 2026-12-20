import { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import SplashScreen from './components/SplashScreen';
import AdminShell from './components/AdminShell';
import PublicFormPage from './pages/public/PublicFormPage';
import LoginPage from './pages/admin/LoginPage';
import DashboardPage from './pages/admin/DashboardPage';
import TodayRemindersPage from './pages/admin/TodayRemindersPage';
import PGsPage from './pages/admin/PGsPage';
import RoomsPage from './pages/admin/RoomsPage';
import MastersPage from './pages/admin/MastersPage';
import ApplicationsPage from './pages/admin/ApplicationsPage';
import TenantsPage from './pages/admin/TenantsPage';
import BillingPage from './pages/admin/BillingPage';
import NotificationsPage from './pages/admin/NotificationsPage';
import ProfilePage from './pages/admin/ProfilePage';
import SubscriptionPage from './pages/admin/SubscriptionPage';

function ProtectedRoute({ children, allowWhenExpired = false }) {
  const { isAuthenticated, isExpired } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (isExpired && !allowWhenExpired) return <Navigate to="/subscription" replace />;
  return children;
}

export default function App() {
  const [showSplash, setShowSplash] = useState(() => !sessionStorage.getItem('stayledger_splash_seen'));

  useEffect(() => {
    if (!showSplash) return undefined;
    const timer = setTimeout(() => {
      sessionStorage.setItem('stayledger_splash_seen', '1');
      setShowSplash(false);
    }, 1200);
    return () => clearTimeout(timer);
  }, [showSplash]);

  if (showSplash) {
    return <SplashScreen />;
  }

  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Slug Form - No Auth Required */}
          <Route path="/apply/:slug" element={<PublicFormPage />} />

          <Route path="/login" element={<LoginPage />} />

          <Route
            path="/"
            element={
              <ProtectedRoute allowWhenExpired>
                <AdminShell />
              </ProtectedRoute>
            }
          >
            <Route
              index
              element={
                <ProtectedRoute>
                  <DashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="today-reminders"
              element={
                <ProtectedRoute>
                  <TodayRemindersPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="pgs"
              element={
                <ProtectedRoute>
                  <PGsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="pgs/:pgId/rooms"
              element={
                <ProtectedRoute>
                  <RoomsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="masters"
              element={
                <ProtectedRoute>
                  <MastersPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="applications"
              element={
                <ProtectedRoute>
                  <ApplicationsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="tenants"
              element={
                <ProtectedRoute>
                  <TenantsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="billing"
              element={
                <ProtectedRoute>
                  <BillingPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="notifications"
              element={
                <ProtectedRoute>
                  <NotificationsPage />
                </ProtectedRoute>
              }
            />
            <Route path="subscription" element={<SubscriptionPage />} />
            <Route path="profile" element={<ProfilePage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
