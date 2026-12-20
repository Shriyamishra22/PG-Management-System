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
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
import { useState } from 'react';
import { NavLink, Outlet, useNavigate, useLocation, Link } from 'react-router-dom';
import {
  Home,
  Building2,
  Plus,
  Receipt,
  User,
  Bell,
  Menu,
  X,
  ClipboardList,
  Users,
  Clock,
  SlidersHorizontal,
  CreditCard,
  LogOut,
  AlertTriangle,
  ArrowLeft
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const routeTitles = {
  '/': 'StayLedger',
  '/today-reminders': 'Today Reminders',
  '/pgs': 'PG Properties',
  '/masters': 'Room Types',
  '/applications': 'Applications',
  '/tenants': 'Tenants',
  '/billing': 'Rent Ledger',
  '/notifications': 'Notifications',
  '/subscription': 'Subscription',
  '/profile': 'Profile'
};

export default function AdminShell() {
  const { admin, isExpired, unreadCount, liveToast, setLiveToast, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [quickAddOpen, setQuickAddOpen] = useState(false);

  const isHome = location.pathname === '/';
  const pageTitle = location.pathname.includes('/rooms')
    ? 'Rooms'
    : routeTitles[location.pathname] || 'StayLedger';

  const drawerItems = [
    { to: '/', label: 'Home', icon: Home },
    { to: '/pgs', label: 'PG Properties', icon: Building2 },
    { to: '/masters', label: 'Room Types & Facilities', icon: SlidersHorizontal },
    { to: '/applications', label: 'Applications', icon: ClipboardList },
    { to: '/tenants', label: 'Tenants', icon: Users },
    { to: '/billing', label: 'Rent Ledger', icon: Receipt },
    { to: '/today-reminders', label: 'Today Reminders', icon: Clock },
    { to: '/notifications', label: 'Notifications', icon: Bell, badge: unreadCount },
    { to: '/subscription', label: 'Subscription', icon: CreditCard },
    { to: '/profile', label: 'Profile', icon: User }
  ];

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <div className="min-h-screen bg-[#eef0f4] flex justify-center">
      {/* Mobile App Frame (Capacitor-ready) */}
      <div
        style={{
          background:
            'linear-gradient(180deg, #ccfbf1 0%, #f0fdfa 24%, #f8f9fb 52%, #f8f9fb 100%)'
        }}
        className="relative flex min-h-screen w-full max-w-[440px] flex-col shadow-xl"
      >
        {/* Fixed Top App Bar */}
        <header
          className={`fixed top-0 left-1/2 z-30 flex h-14 w-full max-w-[440px] -translate-x-1/2 items-center justify-between px-4 ${
            isHome
              ? 'bg-[#ccfbf1]/90 backdrop-blur-md'
              : 'border-b hairline bg-white/95 backdrop-blur-md'
          }`}
        >
          {isHome ? (
            <>
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="flex h-9 w-9 items-center justify-center rounded-xl text-[#1c1917] hover:bg-white/60"
                aria-label="Open menu"
              >
                <Menu size={20} strokeWidth={1.75} />
              </button>

              <Link
                to="/notifications"
                className="relative flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#1c1917] shadow-xs hover:bg-white"
                aria-label="Notifications"
              >
                <Bell size={19} strokeWidth={1.75} />
                {unreadCount > 0 && (
                  <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#0d9488]" />
                )}
              </Link>
            </>
          ) : (
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="flex h-9 w-9 items-center justify-center rounded-xl text-[#1c1917] hover:bg-[#f4f5f7]"
                aria-label="Go back"
              >
                <ArrowLeft size={20} strokeWidth={1.75} />
              </button>
              <span className="text-[17px] font-semibold text-[#1c1917]">{pageTitle}</span>
            </div>
          )}
        </header>

        {/* Subscription Expired Banner */}
        {isExpired && (
          <div className="border-b border-[#ef4444]/20 bg-[#fef2f2] px-4 py-2.5 text-[12px] text-[#dc2626]">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <AlertTriangle size={14} strokeWidth={1.75} className="shrink-0" />
                <span>Subscription expired.</span>
              </div>
              <Link to="/subscription" className="font-semibold underline">
                Renew
              </Link>
            </div>
          </div>
        )}

        {/* Live Socket Toast */}
        {liveToast && (
          <div className="fixed top-16 left-1/2 z-50 w-[calc(100%-2rem)] max-w-[408px] -translate-x-1/2 rounded-2xl border hairline bg-white p-3.5 shadow-lg">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="text-[13px] font-semibold text-[#1c1917]">{liveToast.title}</div>
                <div className="mt-0.5 text-[12px] text-[#52525b]">{liveToast.message}</div>
              </div>
              <button
                type="button"
                onClick={() => setLiveToast(null)}
                className="shrink-0 text-[#71717a]"
              >
                <X size={14} />
              </button>
            </div>
          </div>
        )}

        {/* Main Scrollable Content */}
        <main className="flex-1 px-4 pb-24 pt-[72px]">
          <Outlet />
        </main>

        {/* Bottom Tab Bar (5 slots with center + FAB) */}
        <nav className="fixed bottom-0 left-1/2 z-30 flex h-16 w-full max-w-[440px] -translate-x-1/2 items-center justify-around border-t hairline bg-white px-2">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 px-2 py-1 text-[11px] font-medium ${
                isActive ? 'text-[#0d9488]' : 'text-[#71717a]'
              }`
            }
          >
            <Home size={20} strokeWidth={1.75} />
            <span>Home</span>
          </NavLink>

          <NavLink
            to="/pgs"
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 px-2 py-1 text-[11px] font-medium ${
                isActive ? 'text-[#0d9488]' : 'text-[#71717a]'
              }`
            }
          >
            <Building2 size={20} strokeWidth={1.75} />
            <span>Properties</span>
          </NavLink>

          <button
            type="button"
            onClick={() => setQuickAddOpen(true)}
            aria-label="Quick actions"
            className="-mt-6 flex h-12 w-12 items-center justify-center rounded-full bg-[#0d9488] text-white shadow-md hover:bg-[#0f766e] active:scale-95 transition-transform"
          >
            <Plus size={24} strokeWidth={2} />
          </button>

          <NavLink
            to="/billing"
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 px-2 py-1 text-[11px] font-medium ${
                isActive ? 'text-[#0d9488]' : 'text-[#71717a]'
              }`
            }
          >
            <Receipt size={20} strokeWidth={1.75} />
            <span>Ledger</span>
          </NavLink>

          <NavLink
            to="/profile"
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 px-2 py-1 text-[11px] font-medium ${
                isActive ? 'text-[#0d9488]' : 'text-[#71717a]'
              }`
            }
          >
            <User size={20} strokeWidth={1.75} />
            <span>Profile</span>
          </NavLink>
        </nav>

        {/* Slide-out Navigation Drawer */}
        {drawerOpen && (
          <div className="fixed inset-0 z-50 flex justify-center">
            <div className="relative flex w-full max-w-[440px]">
              <div className="flex h-full w-72 flex-col justify-between bg-white p-4 shadow-2xl">
                <div>
                  <div className="flex items-center justify-between border-b hairline pb-4">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0d9488] text-white">
                        <Building2 size={18} strokeWidth={1.75} />
                      </div>
                      <div>
                        <div className="text-[15px] font-semibold text-[#1c1917]">StayLedger</div>
                        <div className="text-[11px] text-[#71717a]">{admin?.name}</div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setDrawerOpen(false)}
                      className="rounded-lg p-1 text-[#71717a] hover:bg-[#f4f5f7]"
                    >
                      <X size={18} />
                    </button>
                  </div>

                  <div className="mt-3 space-y-1">
                    {drawerItems.map((item) => {
                      const Icon = item.icon;
                      return (
                        <NavLink
                          key={item.to}
                          to={item.to}
                          end={item.to === '/'}
                          onClick={() => setDrawerOpen(false)}
                          className={({ isActive }) =>
                            `flex h-10 items-center justify-between rounded-xl px-3 text-[14px] ${
                              isActive
                                ? 'bg-[#f0fdfa] font-medium text-[#0d9488]'
                                : 'text-[#52525b] hover:bg-[#f8f9fb]'
                            }`
                          }
                        >
                          <span className="flex items-center gap-3">
                            <Icon size={17} strokeWidth={1.6} />
                            <span>{item.label}</span>
                          </span>
                          {item.badge > 0 && (
                            <span className="tabular rounded-full bg-[#0d9488] px-2 py-0.5 text-[11px] font-medium text-white">
                              {item.badge}
                            </span>
                          )}
                        </NavLink>
                      );
                    })}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex h-10 w-full items-center gap-3 rounded-xl border hairline px-3 text-[14px] font-medium text-[#dc2626] hover:bg-[#fef2f2]"
                >
                  <LogOut size={17} strokeWidth={1.6} />
                  <span>Sign out</span>
                </button>
              </div>
              <div className="flex-1 bg-black/35" onClick={() => setDrawerOpen(false)} />
            </div>
          </div>
        )}

        {/* Quick Actions Sheet (Center + Button) */}
        {quickAddOpen && (
          <div
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/40"
            onClick={() => setQuickAddOpen(false)}
          >
            <div
              className="w-full max-w-[440px] rounded-t-3xl bg-white p-5 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-[16px] font-semibold text-[#1c1917]">Quick actions</h3>
                <button
                  type="button"
                  onClick={() => setQuickAddOpen(false)}
                  className="rounded-lg p-1 text-[#71717a]"
                >
                  <X size={18} />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setQuickAddOpen(false);
                    navigate('/pgs');
                  }}
                  className="flex flex-col items-start gap-2 rounded-2xl border hairline bg-[#f0fdfa] p-4 text-left"
                >
                  <Building2 size={20} className="text-[#0d9488]" />
                  <span className="text-[13px] font-semibold text-[#1c1917]">Add PG</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setQuickAddOpen(false);
                    navigate('/applications');
                  }}
                  className="flex flex-col items-start gap-2 rounded-2xl border hairline bg-[#f0fdf4] p-4 text-left"
                >
                  <ClipboardList size={20} className="text-[#16a34a]" />
                  <span className="text-[13px] font-semibold text-[#1c1917]">Applications</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setQuickAddOpen(false);
                    navigate('/today-reminders');
                  }}
                  className="flex flex-col items-start gap-2 rounded-2xl border hairline bg-[#fefce8] p-4 text-left"
                >
                  <Clock size={20} className="text-[#ca8a04]" />
                  <span className="text-[13px] font-semibold text-[#1c1917]">Today Reminders</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setQuickAddOpen(false);
                    navigate('/masters');
                  }}
                  className="flex flex-col items-start gap-2 rounded-2xl border hairline bg-[#f0fdfa] p-4 text-left"
                >
                  <SlidersHorizontal size={20} className="text-[#7c3aed]" />
                  <span className="text-[13px] font-semibold text-[#1c1917]">Room Types</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
export function RevenueBarChart({ data = [], valueKey, formatValue }) {
  const maxVal = Math.max(1, ...data.map((d) => Number(d[valueKey] || 0)));
  const yTicks = [maxVal, Math.round(maxVal * 0.5), 0];

  return (
    <div className="flex gap-2.5">
      <div className="tabular flex h-36 flex-col justify-between pb-5 text-right text-[10px] text-[#71717a]">
        {yTicks.map((t, i) => (
          <span key={i}>{formatValue ? formatValue(t) : t}</span>
        ))}
      </div>

      <div className="relative flex flex-1 flex-col min-w-0">
        <div className="pointer-events-none absolute inset-x-0 top-0 bottom-5 flex flex-col justify-between">
          {yTicks.map((_, i) => (
            <div key={i} className="border-b border-dashed border-[#e4e4e7]" />
          ))}
        </div>

        <div
          style={{ gridTemplateColumns: `repeat(${Math.max(data.length, 1)}, minmax(0, 1fr))` }}
          className="relative z-10 grid h-36 items-end gap-1.5 pb-5 pt-1"
        >
          {data.map((item) => {
            const val = Number(item[valueKey] || 0);
            const pct = Math.max((val / maxVal) * 100, val > 0 ? 10 : 4);

            return (
              <div
                key={item.label}
                className="relative flex h-full min-w-0 flex-col items-center justify-end"
                title={`${item.label}: ${formatValue ? formatValue(val) : val}`}
              >
                <div
                  style={{ height: `${pct}%` }}
                  className="w-3.5 rounded-t-md bg-[#0d9488] transition-all duration-200"
                />
                <span className="absolute -bottom-0.5 max-w-full truncate text-[10px] text-[#71717a]">
                  {item.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
import { useEffect, useState } from 'react';
import api from '../services/api';

export default function SecureKycImage({ tenantId, side, alt }) {
  const [src, setSrc] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    let objectUrl = null;

    api
      .get(`/admin/tenants/${tenantId}/kyc/${side}`, { responseType: 'blob' })
      .then((res) => {
        if (!active) return;
        objectUrl = URL.createObjectURL(res.data);
        setSrc(objectUrl);
      })
      .catch(() => {
        if (active) setError(true);
      });

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [tenantId, side]);

  if (error) {
    return (
      <div className="flex h-36 items-center justify-center rounded-lg border hairline bg-white/85 text-[12px] text-[#7a6b73]">
        Document unavailable
      </div>
    );
  }

  if (!src) {
    return (
      <div className="flex h-36 items-center justify-center rounded-lg border hairline bg-white/85 text-[12px] text-[#7a6b73]">
        Loading document...
      </div>
    );
  }

  return (
    <a
      href={src}
      target="_blank"
      rel="noreferrer"
      className="block overflow-hidden rounded-lg border hairline bg-white/85"
    >
      <img src={src} alt={alt} className="h-36 w-full object-cover" />
    </a>
  );
}
import StayLedgerLogo from './StayLedgerLogo';

export default function SplashScreen() {
  return (
    <div className="flex min-h-screen justify-center bg-[#eef0f4]">
      <div className="relative flex min-h-screen w-full max-w-[440px] flex-col items-center justify-between overflow-hidden bg-white px-6 py-12 shadow-xl">
        {/* Top Teal-Indigo Wave */}
        <svg
          viewBox="0 0 440 60"
          className="pointer-events-none absolute top-0 left-0 w-full"
          preserveAspectRatio="none"
        >
          <path d="M0 0 L440 0 L440 28 Q 290 56 140 22 T 0 32 Z" fill="#0d9488" opacity="0.9" />
        </svg>

        <div className="mt-14 flex flex-col items-center text-center">
          <StayLedgerLogo size="lg" />
          <p className="mt-2 text-[14px] font-medium text-[#52525b]">
            PG Management System
            <br />
            Manage · Track · Grow
          </p>
        </div>

        {/* Clean PG Building Illustration */}
        <svg
          width="220"
          height="160"
          viewBox="0 0 220 160"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="my-4"
        >
          <ellipse cx="110" cy="142" rx="95" ry="12" fill="#ccfbf1" />
          <rect x="55" y="42" width="110" height="96" rx="6" fill="#ccfbf1" stroke="#0d9488" strokeWidth="2" />
          <rect x="49" y="34" width="122" height="12" rx="3" fill="#0d9488" />
          <rect x="70" y="56" width="18" height="20" rx="2" fill="#ffffff" stroke="#818cf8" strokeWidth="1.5" />
          <rect x="101" y="56" width="18" height="20" rx="2" fill="#ffffff" stroke="#818cf8" strokeWidth="1.5" />
          <rect x="132" y="56" width="18" height="20" rx="2" fill="#ffffff" stroke="#818cf8" strokeWidth="1.5" />
          <rect x="70" y="86" width="18" height="20" rx="2" fill="#ffffff" stroke="#818cf8" strokeWidth="1.5" />
          <rect x="132" y="86" width="18" height="20" rx="2" fill="#ffffff" stroke="#818cf8" strokeWidth="1.5" />
          <rect x="99" y="102" width="22" height="36" rx="3" fill="#312e81" />
          <circle cx="38" cy="112" r="18" fill="#5eead4" />
          <rect x="36" y="124" width="4" height="16" fill="#0f766e" />
          <circle cx="182" cy="114" r="16" fill="#5eead4" />
          <rect x="180" y="124" width="4" height="16" fill="#0f766e" />
        </svg>

        <div className="flex flex-col items-center gap-2 pb-4">
          <div className="h-7 w-7 animate-spin rounded-full border-2 border-[#99f6e4] border-t-[#0d9488]" />
          <span className="text-[12px] font-medium text-[#71717a]">Loading...</span>
        </div>

        {/* Bottom Teal-Indigo Wave */}
        <svg
          viewBox="0 0 440 60"
          className="pointer-events-none absolute bottom-0 left-0 w-full"
          preserveAspectRatio="none"
        >
          <path d="M0 24 Q 140 58 290 24 T 440 30 L 440 60 L 0 60 Z" fill="#0d9488" opacity="0.9" />
        </svg>
      </div>
    </div>
  );
}
export default function StayLedgerLogo({ size = 'md' }) {
  const iconSize = size === 'lg' ? 68 : 48;
  const textSize = size === 'lg' ? 'text-[28px]' : 'text-[22px]';

  return (
    <div className="flex flex-col items-center">
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 64 56"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M8 28L32 8L56 28"
          stroke="#0d9488"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect x="25" y="21" width="6" height="6" rx="1" fill="#312e81" />
        <rect x="33" y="21" width="6" height="6" rx="1" fill="#312e81" />
        <rect x="25" y="29" width="6" height="6" rx="1" fill="#312e81" />
        <rect x="33" y="29" width="6" height="6" rx="1" fill="#312e81" />
        <path
          d="M10 44C22 39 38 36 54 38"
          stroke="#0d9488"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <path
          d="M14 49C26 44 40 42 52 44"
          stroke="#0d9488"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>
      <div className={`mt-1 font-bold tracking-tight ${textSize}`}>
        <span className="text-[#312e81]">Stay</span>
        <span className="text-[#0d9488]">Ledger</span>
      </div>
    </div>
  );
}
import { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('admin_token'));
  const [admin, setAdmin] = useState(() => {
    const raw = localStorage.getItem('admin_user');
    return raw ? JSON.parse(raw) : null;
  });
  const [unreadCount, setUnreadCount] = useState(0);
  const [liveToast, setLiveToast] = useState(null);

  async function refreshProfile() {
    if (!localStorage.getItem('admin_token')) return;
    try {
      const { data } = await api.get('/admin/profile');
      localStorage.setItem('admin_user', JSON.stringify(data.admin));
      setAdmin(data.admin);
      if (data.admin.subscriptionStatus === 'ACTIVE') {
        const notifRes = await api.get('/admin/notifications');
        setUnreadCount(notifRes.data.unreadCount || 0);
      }
    } catch {
      // Handled by interceptor
    }
  }

  useEffect(() => {
    if (!token) return;
    refreshProfile();

    const socketUrl = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';
    const socket = io(socketUrl, { auth: { token } });

    socket.on('notification:new', (notif) => {
      setUnreadCount((c) => c + 1);
      setLiveToast(notif);
      setTimeout(() => setLiveToast(null), 6000);
    });

    return () => {
      socket.disconnect();
    };
  }, [token]);

  async function login(mobileNumber, password) {
    localStorage.removeItem('admin_blocked_reason');
    const { data } = await api.post('/admin/auth/login', { mobileNumber, password });
    localStorage.setItem('admin_token', data.token);
    localStorage.setItem('admin_user', JSON.stringify(data.admin));
    setToken(data.token);
    setAdmin(data.admin);
    return data.admin;
  }

  function logout() {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_user');
    setToken(null);
    setAdmin(null);
    setUnreadCount(0);
  }

  return (
    <AuthContext.Provider
      value={{
        token,
        admin,
        isAuthenticated: Boolean(token),
        isExpired: admin?.subscriptionStatus === 'EXPIRED',
        unreadCount,
        setUnreadCount,
        liveToast,
        setLiveToast,
        refreshProfile,
        login,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { X, Plus } from 'lucide-react';
import api from '../../services/api';
import SecureKycImage from '../../components/SecureKycImage';

export default function ApplicationsPage() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [pgRooms, setPgRooms] = useState([]);
  const [error, setError] = useState('');

  const [assignForm, setAssignForm] = useState({
    roomId: '',
    packageType: 'ROOM_ONLY',
    monthlyRent: 0,
    paidAmount: 0,
    paymentMode: 'CASH',
    nextPaymentDate: '',
    notes: ''
  });

  async function fetchApplications() {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/tenants', { params: { status: 'PENDING' } });
      setApplications(data.tenants);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchApplications();
  }, []);

  async function openReviewModal(app) {
    setError('');
    setSelected(app);
    const { data } = await api.get(`/admin/pgs/${app.pgId._id}/rooms`);
    const available = data.rooms.filter((r) => r.occupiedBeds < r.capacity && r.isActive);
    setPgRooms(available);

    const firstRoom = available[0];
    const defaultRent = firstRoom ? firstRoom.baseRent : 0;
    setAssignForm({
      roomId: firstRoom?._id || '',
      packageType: 'ROOM_ONLY',
      monthlyRent: defaultRent,
      paidAmount: defaultRent,
      paymentMode: 'CASH',
      nextPaymentDate: '',
      notes: ''
    });
  }

  function handleRoomOrPackageChange(roomId, packageType) {
    const room = pgRooms.find((r) => r._id === roomId);
    if (!room) {
      setAssignForm((prev) => ({ ...prev, roomId, packageType }));
      return;
    }
    const rent = room.baseRent + (packageType === 'ROOM_WITH_FOOD' ? room.foodAddonRent : 0);
    setAssignForm((prev) => ({
      ...prev,
      roomId,
      packageType,
      monthlyRent: rent,
      paidAmount: rent
    }));
  }

  async function handleAssignSubmit(e) {
    e.preventDefault();
    setError('');
    try {
      await api.post(`/admin/tenants/${selected._id}/assign`, {
        roomId: assignForm.roomId,
        packageType: assignForm.packageType,
        monthlyRent: Number(assignForm.monthlyRent),
        paidAmount: Number(assignForm.paidAmount),
        paymentMode: assignForm.paymentMode,
        nextPaymentDate: assignForm.nextPaymentDate || null,
        notes: assignForm.notes
      });
      setSelected(null);
      fetchApplications();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to assign room');
    }
  }

  async function handleReject(appId) {
    await api.post(`/admin/tenants/${appId}/reject`);
    setSelected(null);
    fetchApplications();
  }

  const needsNextDate = Number(assignForm.paidAmount) < Number(assignForm.monthlyRent);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[24px] font-semibold leading-tight text-[#1c1917]">
          Pending applications
        </h1>
        <p className="mt-0.5 text-[13px] text-[#71717a]">
          Verify student KYC documents, assign a bed, and start the monthly rent cycle
        </p>
      </div>

      <div className="overflow-hidden rounded-2xl border hairline app-card">
        {/* Mobile Cards */}
        <div className="divide-y divide-[#eceef2] md:hidden">
          {loading ? (
            <div className="px-5 py-8 text-center text-[13px] text-[#71717a]">
              Loading applications...
            </div>
          ) : applications.length === 0 ? (
            <div className="px-5 py-8 text-center text-[13px] text-[#71717a]">
              No pending form submissions
            </div>
          ) : (
            applications.map((app) => (
              <div key={app._id} className="space-y-3 px-4 py-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="truncate text-[15px] font-medium text-[#1c1917]">
                      {app.fullName}
                    </div>
                    <div className="tabular text-[12px] text-[#52525b]">
                      Mobile: {app.mobileNumber}
                    </div>
                  </div>
                  <span className="shrink-0 rounded-md bg-[#f0fdfa] px-2 py-0.5 text-[11px] font-medium text-[#1c1917]">
                    {app.pgId?.name}
                  </span>
                </div>

                <div className="rounded-lg border hairline bg-[#f8f9fb] px-3 py-2 text-[12px] text-[#52525b]">
                  Father: <span className="font-medium text-[#1c1917]">{app.fatherName}</span> (
                  <span className="tabular">{app.fatherMobileNumber}</span>)
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <span className="tabular text-[12px] text-[#71717a]">
                    {new Date(app.createdAt).toLocaleDateString('en-IN')}
                  </span>
                  <button
                    type="button"
                    onClick={() => openReviewModal(app)}
                    className="h-9 rounded-lg bg-[#0d9488] px-4 text-[13px] font-medium text-white hover:bg-[#0f766e]"
                  >
                    Review & assign
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Desktop Table */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b hairline text-[12px] text-[#71717a]">
                <th className="px-6 py-3 font-medium">Applicant</th>
                <th className="px-6 py-3 font-medium">Mobile</th>
                <th className="px-6 py-3 font-medium">Father details</th>
                <th className="px-6 py-3 font-medium">PG property</th>
                <th className="px-6 py-3 font-medium">Submitted</th>
                <th className="px-6 py-3 text-right font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eceef2] text-[14px]">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-[#71717a]">
                    Loading applications...
                  </td>
                </tr>
              ) : applications.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-[#71717a]">
                    No pending form submissions
                  </td>
                </tr>
              ) : (
                applications.map((app) => (
                  <tr key={app._id} className="hover:bg-[#f8f9fb]">
                    <td className="px-6 py-4 font-medium text-[#1c1917]">{app.fullName}</td>
                    <td className="tabular px-6 py-4 text-[#52525b]">{app.mobileNumber}</td>
                    <td className="px-6 py-4">
                      <div className="text-[#1c1917]">{app.fatherName}</div>
                      <div className="tabular text-[12px] text-[#71717a]">
                        {app.fatherMobileNumber}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-[#52525b]">{app.pgId?.name}</td>
                    <td className="tabular px-6 py-4 text-[#71717a]">
                      {new Date(app.createdAt).toLocaleDateString('en-IN')}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => openReviewModal(app)}
                        className="h-8 rounded-lg bg-[#0d9488] px-3 text-[12px] font-medium text-white hover:bg-[#0f766e]"
                      >
                        Review & assign
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3 sm:p-4">
          <div className="flex max-h-[92vh] w-full max-w-2xl flex-col rounded-2xl border hairline app-card shadow-2xl">
            <div className="flex items-center justify-between border-b hairline px-5 py-4">
              <div className="min-w-0">
                <h2 className="truncate text-[17px] font-medium text-[#1c1917]">
                  Review & assign — {selected.fullName}
                </h2>
                <p className="truncate text-[12px] text-[#71717a]">
                  {selected.pgId?.name} · Mobile {selected.mobileNumber}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="shrink-0 rounded-md p-1.5 text-[#52525b] hover:bg-[#f0fdfa]"
              >
                <X size={16} strokeWidth={1.5} />
              </button>
            </div>

            <div className="space-y-4 overflow-y-auto p-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <div className="mb-1.5 text-[12px] text-[#71717a]">Aadhaar front</div>
                  <SecureKycImage tenantId={selected._id} side="front" alt="Aadhaar front" />
                </div>
                <div>
                  <div className="mb-1.5 text-[12px] text-[#71717a]">Aadhaar back</div>
                  <SecureKycImage tenantId={selected._id} side="back" alt="Aadhaar back" />
                </div>
              </div>

              <div className="rounded-xl border hairline bg-[#f8f9fb] px-4 py-3 text-[13px] text-[#52525b]">
                Father: <span className="font-medium text-[#1c1917]">{selected.fatherName}</span> (
                <span className="tabular">{selected.fatherMobileNumber}</span>)
              </div>

              {error && (
                <div className="rounded-lg border border-[#ef4444]/30 bg-[#ef4444]/10 px-3 py-2 text-[13px] text-[#be123c]">
                  {error}
                </div>
              )}

              {pgRooms.length === 0 ? (
                <div className="space-y-4 rounded-xl border border-[#f59e0b]/30 bg-[#f59e0b]/10 p-4">
                  <div className="text-[13px] text-[#b45309]">
                    No vacant beds are available in {selected.pgId?.name}. Add rooms to this PG
                    first so you can assign a room to {selected.fullName}.
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => handleReject(selected._id)}
                      className="h-9 rounded-lg border border-[#ef4444]/40 px-3.5 text-[13px] font-medium text-[#be123c] hover:bg-[#ef4444]/10"
                    >
                      Reject application
                    </button>
                    <Link
                      to={`/pgs/${selected.pgId._id}/rooms`}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0d9488] px-4 text-[13px] font-medium text-white hover:bg-[#0f766e]"
                    >
                      <Plus size={14} strokeWidth={1.5} />
                      <span>Add rooms to {selected.pgId?.name}</span>
                    </Link>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleAssignSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-[13px] font-medium text-[#1c1917]">
                        Assign room
                      </label>
                      <select
                        required
                        value={assignForm.roomId}
                        onChange={(e) =>
                          handleRoomOrPackageChange(e.target.value, assignForm.packageType)
                        }
                        className="h-9 w-full rounded-lg border hairline bg-[#f8f9fb] px-3 text-[14px] text-[#1c1917] outline-none"
                      >
                        {pgRooms.map((r) => (
                          <option key={r._id} value={r._id}>
                            Room {r.roomNumber} ({r.roomTypeId?.name} · {r.capacity - r.occupiedBeds}{' '}
                            free)
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="mb-1 block text-[13px] font-medium text-[#1c1917]">
                        Meal option
                      </label>
                      <select
                        value={assignForm.packageType}
                        onChange={(e) =>
                          handleRoomOrPackageChange(assignForm.roomId, e.target.value)
                        }
                        className="h-9 w-full rounded-lg border hairline bg-[#f8f9fb] px-3 text-[14px] text-[#1c1917] outline-none"
                      >
                        <option value="ROOM_ONLY">Room only</option>
                        <option value="ROOM_WITH_FOOD">Room with food</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div>
                      <label className="mb-1 block text-[13px] font-medium text-[#1c1917]">
                        Monthly rent (₹)
                      </label>
                      <input
                        type="number"
                        min={0}
                        required
                        value={assignForm.monthlyRent}
                        onChange={(e) =>
                          setAssignForm({ ...assignForm, monthlyRent: e.target.value })
                        }
                        className="tabular h-9 w-full rounded-lg border hairline bg-[#f8f9fb] px-3 text-[14px] text-[#1c1917] outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[13px] font-medium text-[#1c1917]">
                        Paid now (₹)
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={assignForm.monthlyRent}
                        required
                        value={assignForm.paidAmount}
                        onChange={(e) =>
                          setAssignForm({ ...assignForm, paidAmount: e.target.value })
                        }
                        className="tabular h-9 w-full rounded-lg border hairline bg-[#f8f9fb] px-3 text-[14px] text-[#1c1917] outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[13px] font-medium text-[#1c1917]">
                        Payment mode
                      </label>
                      <select
                        value={assignForm.paymentMode}
                        onChange={(e) =>
                          setAssignForm({ ...assignForm, paymentMode: e.target.value })
                        }
                        className="h-9 w-full rounded-lg border hairline bg-[#f8f9fb] px-3 text-[14px] text-[#1c1917] outline-none"
                      >
                        <option value="CASH">Cash</option>
                        <option value="UPI">UPI</option>
                        <option value="BANK_TRANSFER">Bank transfer</option>
                      </select>
                    </div>
                  </div>

                  {needsNextDate && (
                    <div>
                      <label className="mb-1 block text-[13px] font-medium text-[#b45309]">
                        Next payment date for remaining ₹
                        {Number(assignForm.monthlyRent) - Number(assignForm.paidAmount)}
                      </label>
                      <input
                        type="date"
                        required
                        value={assignForm.nextPaymentDate}
                        onChange={(e) =>
                          setAssignForm({ ...assignForm, nextPaymentDate: e.target.value })
                        }
                        className="tabular h-9 w-full rounded-lg border border-[#f59e0b]/40 bg-[#f8f9fb] px-3 text-[14px] text-[#1c1917] outline-none"
                      />
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t hairline pt-4">
                    <button
                      type="button"
                      onClick={() => handleReject(selected._id)}
                      className="h-9 rounded-lg border border-[#ef4444]/30 px-4 text-[13px] font-medium text-[#be123c] hover:bg-[#ef4444]/10"
                    >
                      Reject
                    </button>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setSelected(null)}
                        className="h-9 rounded-lg border hairline px-4 text-[14px] text-[#52525b]"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="h-9 rounded-lg bg-[#0d9488] px-4 text-[14px] font-medium text-white hover:bg-[#0f766e]"
                      >
                        Approve & assign
                      </button>
                    </div>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import api from '../../services/api';

export default function BillingPage() {
  const [invoices, setInvoices] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [payTarget, setPayTarget] = useState(null);
  const [payForm, setPayForm] = useState({
    amount: '',
    paymentMode: 'CASH',
    nextPaymentDate: '',
    notes: ''
  });
  const [error, setError] = useState('');

  async function fetchInvoices(status = statusFilter) {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/invoices', {
        params: status ? { status } : {}
      });
      setInvoices(data.invoices);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchInvoices('');
  }, []);

  function openPaymentModal(inv) {
    setError('');
    setPayTarget(inv);
    setPayForm({
      amount: inv.dueAmount,
      paymentMode: 'UPI',
      nextPaymentDate: inv.nextPaymentDate
        ? new Date(inv.nextPaymentDate).toISOString().slice(0, 10)
        : '',
      notes: ''
    });
  }

  async function handleRecordPayment(e) {
    e.preventDefault();
    setError('');
    try {
      await api.post(`/admin/invoices/${payTarget._id}/payments`, {
        amount: Number(payForm.amount),
        paymentMode: payForm.paymentMode,
        nextPaymentDate: payForm.nextPaymentDate || null,
        notes: payForm.notes
      });
      setPayTarget(null);
      fetchInvoices(statusFilter);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to record payment');
    }
  }

  const remainingAfter = payTarget ? payTarget.dueAmount - Number(payForm.amount || 0) : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-semibold leading-tight text-[#1c1917]">Rent ledger</h1>
          <p className="mt-0.5 text-[13px] text-[#71717a]">
            Track monthly rent balances, partial installments, and upcoming due dates
          </p>
        </div>

        <div className="flex flex-wrap gap-1 rounded-lg border hairline app-card p-1">
          {[
            { label: 'All', value: '' },
            { label: 'Partial', value: 'PARTIAL' },
            { label: 'Unpaid', value: 'UNPAID' },
            { label: 'Paid', value: 'PAID' }
          ].map((tab) => (
            <button
              key={tab.label}
              type="button"
              onClick={() => {
                setStatusFilter(tab.value);
                fetchInvoices(tab.value);
              }}
              className={`rounded-md px-3 py-1.5 text-[13px] font-medium ${
                statusFilter === tab.value ? 'bg-[#f0fdfa] text-[#1c1917]' : 'text-[#52525b]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border hairline app-card">
        {/* Mobile Cards */}
        <div className="divide-y divide-[#eceef2] md:hidden">
          {loading ? (
            <div className="px-5 py-8 text-center text-[13px] text-[#71717a]">
              Loading invoices...
            </div>
          ) : invoices.length === 0 ? (
            <div className="px-5 py-8 text-center text-[13px] text-[#71717a]">
              No invoices found
            </div>
          ) : (
            invoices.map((inv) => (
              <div key={inv._id} className="space-y-2.5 px-4 py-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="truncate text-[15px] font-medium text-[#1c1917]">
                      {inv.tenantId?.fullName || 'Resident'}
                    </div>
                    <div className="truncate text-[12px] text-[#71717a]">
                      {inv.pgId?.name} · Room {inv.tenantId?.roomId?.roomNumber || '-'}
                    </div>
                  </div>
                  <span
                    className={`shrink-0 rounded-md px-2 py-0.5 text-[11px] font-medium ${
                      inv.status === 'PAID'
                        ? 'bg-[#22c55e]/15 text-[#15803d]'
                        : inv.status === 'PARTIAL'
                        ? 'bg-[#f59e0b]/15 text-[#b45309]'
                        : 'bg-[#ef4444]/15 text-[#be123c]'
                    }`}
                  >
                    {inv.status}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 rounded-lg border hairline bg-[#f8f9fb] p-2.5 text-[12px]">
                  <div>
                    <div className="text-[#71717a]">Total</div>
                    <div className="tabular font-medium text-[#1c1917]">
                      ₹{inv.totalAmount.toLocaleString('en-IN')}
                    </div>
                  </div>
                  <div>
                    <div className="text-[#71717a]">Paid</div>
                    <div className="tabular font-medium text-[#15803d]">
                      ₹{inv.paidAmount.toLocaleString('en-IN')}
                    </div>
                  </div>
                  <div>
                    <div className="text-[#71717a]">Due</div>
                    <div className="tabular font-medium text-[#be123c]">
                      ₹{inv.dueAmount.toLocaleString('en-IN')}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span className="tabular text-[12px] text-[#71717a]">
                    {inv.nextPaymentDate
                      ? `Due ${new Date(inv.nextPaymentDate).toLocaleDateString('en-IN')}`
                      : 'Balance cleared'}
                  </span>
                  {inv.dueAmount > 0 && (
                    <button
                      type="button"
                      onClick={() => openPaymentModal(inv)}
                      className="h-8 rounded-lg bg-[#0d9488] px-3.5 text-[12px] font-medium text-white hover:bg-[#0f766e]"
                    >
                      Collect rent
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Desktop Table */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b hairline text-[12px] text-[#71717a]">
                <th className="px-6 py-3 font-medium">Resident</th>
                <th className="px-6 py-3 font-medium">Billing cycle</th>
                <th className="px-6 py-3 font-medium">Total</th>
                <th className="px-6 py-3 font-medium">Paid</th>
                <th className="px-6 py-3 font-medium">Due</th>
                <th className="px-6 py-3 font-medium">Next payment</th>
                <th className="px-6 py-3 font-medium">Status</th>
                <th className="px-6 py-3 text-right font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eceef2] text-[14px]">
              {loading ? (
                <tr>
                  <td colSpan={8} className="px-6 py-8 text-center text-[#71717a]">
                    Loading invoices...
                  </td>
                </tr>
              ) : invoices.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-8 text-center text-[#71717a]">
                    No invoices found
                  </td>
                </tr>
              ) : (
                invoices.map((inv) => (
                  <tr key={inv._id} className="hover:bg-[#f8f9fb]">
                    <td className="px-6 py-4">
                      <div className="font-medium text-[#1c1917]">
                        {inv.tenantId?.fullName || 'Resident'}
                      </div>
                      <div className="text-[12px] text-[#71717a]">
                        {inv.pgId?.name} · Room {inv.tenantId?.roomId?.roomNumber || '-'}
                      </div>
                    </td>
                    <td className="tabular px-6 py-4 text-[13px] text-[#52525b]">
                      {new Date(inv.cycleStartDate).toLocaleDateString('en-IN')} –{' '}
                      {new Date(inv.cycleEndDate).toLocaleDateString('en-IN')}
                    </td>
                    <td className="tabular px-6 py-4 text-[#1c1917]">
                      ₹{inv.totalAmount.toLocaleString('en-IN')}
                    </td>
                    <td className="tabular px-6 py-4 text-[#15803d]">
                      ₹{inv.paidAmount.toLocaleString('en-IN')}
                    </td>
                    <td className="tabular px-6 py-4 font-medium text-[#be123c]">
                      ₹{inv.dueAmount.toLocaleString('en-IN')}
                    </td>
                    <td className="tabular px-6 py-4 text-[#52525b]">
                      {inv.nextPaymentDate
                        ? new Date(inv.nextPaymentDate).toLocaleDateString('en-IN')
                        : 'Cleared'}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`rounded-md px-2 py-0.5 text-[11px] font-medium ${
                          inv.status === 'PAID'
                            ? 'bg-[#22c55e]/15 text-[#15803d]'
                            : inv.status === 'PARTIAL'
                            ? 'bg-[#f59e0b]/15 text-[#b45309]'
                            : 'bg-[#ef4444]/15 text-[#be123c]'
                        }`}
                      >
                        {inv.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      {inv.dueAmount > 0 && (
                        <button
                          type="button"
                          onClick={() => openPaymentModal(inv)}
                          className="h-8 rounded-lg bg-[#0d9488] px-3 text-[12px] font-medium text-white hover:bg-[#0f766e]"
                        >
                          Collect rent
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {payTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4">
          <div className="w-full max-w-md rounded-2xl border hairline app-card p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b hairline pb-4">
              <h2 className="text-[18px] font-medium text-[#1c1917]">
                Record payment — {payTarget.tenantId?.fullName}
              </h2>
              <button
                type="button"
                onClick={() => setPayTarget(null)}
                className="rounded-md p-1 text-[#52525b] hover:bg-[#f0fdfa]"
              >
                <X size={16} strokeWidth={1.5} />
              </button>
            </div>

            {error && (
              <div className="mt-4 rounded-lg border border-[#ef4444]/30 bg-[#ef4444]/10 px-3 py-2 text-[13px] text-[#be123c]">
                {error}
              </div>
            )}

            <form onSubmit={handleRecordPayment} className="mt-4 space-y-4">
              <div className="rounded-xl border hairline bg-[#f8f9fb] px-4 py-3 text-[13px] text-[#52525b]">
                Remaining balance:{' '}
                <span className="tabular font-medium text-[#1c1917]">
                  ₹{payTarget.dueAmount.toLocaleString('en-IN')}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-[13px] font-medium text-[#1c1917]">
                    Amount received (₹)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={payTarget.dueAmount}
                    required
                    value={payForm.amount}
                    onChange={(e) => setPayForm({ ...payForm, amount: e.target.value })}
                    className="tabular h-9 w-full rounded-lg border hairline bg-[#f8f9fb] px-3 text-[14px] text-[#1c1917] outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[13px] font-medium text-[#1c1917]">Mode</label>
                  <select
                    value={payForm.paymentMode}
                    onChange={(e) => setPayForm({ ...payForm, paymentMode: e.target.value })}
                    className="h-9 w-full rounded-lg border hairline bg-[#f8f9fb] px-3 text-[14px] text-[#1c1917] outline-none"
                  >
                    <option value="CASH">Cash</option>
                    <option value="UPI">UPI</option>
                    <option value="BANK_TRANSFER">Bank transfer</option>
                  </select>
                </div>
              </div>

              {remainingAfter > 0 && (
                <div>
                  <label className="mb-1 block text-[13px] font-medium text-[#b45309]">
                    Next payment date for remaining ₹{remainingAfter}
                  </label>
                  <input
                    type="date"
                    required
                    value={payForm.nextPaymentDate}
                    onChange={(e) => setPayForm({ ...payForm, nextPaymentDate: e.target.value })}
                    className="tabular h-9 w-full rounded-lg border border-[#f59e0b]/40 bg-[#f8f9fb] px-3 text-[14px] text-[#1c1917] outline-none"
                  />
                </div>
              )}

              <div>
                <label className="mb-1 block text-[13px] font-medium text-[#1c1917]">
                  Notes (optional)
                </label>
                <input
                  value={payForm.notes}
                  onChange={(e) => setPayForm({ ...payForm, notes: e.target.value })}
                  className="h-9 w-full rounded-lg border hairline bg-[#f8f9fb] px-3 text-[14px] text-[#1c1917] outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPayTarget(null)}
                  className="h-9 rounded-lg border hairline px-4 text-[14px] text-[#52525b]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-9 rounded-lg bg-[#0d9488] px-4 text-[14px] font-medium text-white hover:bg-[#0f766e]"
                >
                  Save payment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Home,
  BedDouble,
  Users,
  Clock,
  ChevronRight,
  UserPlus,
  CalendarClock
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

function formatCurrency(val) {
  return `₹${Number(val || 0).toLocaleString('en-IN')}`;
}

export default function DashboardPage() {
  const { admin } = useAuth();
  const [summary, setSummary] = useState(null);
  const [todayReminders, setTodayReminders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/admin/dashboard/summary', { params: { range: 'month' } })
      .then(({ data }) => {
        setSummary(data.stats);
        setTodayReminders(data.todayRemindersPreview || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="py-12 text-center text-[13px] text-[#71717a]">Loading overview...</div>;
  }

  const stats = summary || {};
  const firstName = admin?.name ? admin.name.split(' ')[0] : 'Admin';

  return (
    <div className="space-y-4">
      {/* Greeting */}
      <div className="pt-0.5">
        <h1 className="text-[21px] font-bold tracking-tight text-[#1c1917]">
          Hello, {firstName} 👋
        </h1>
        <p className="text-[12px] text-[#71717a]">Here&apos;s your PG overview</p>
      </div>

      {/* Indigo-Violet Promo Banner */}
      <div
        style={{ background: 'linear-gradient(135deg, #0f766e 0%, #1e3a8a 100%)' }}
        className="flex items-center justify-between rounded-2xl px-4 py-3.5 text-white shadow-sm"
      >
        <div>
          <div className="text-[14px] font-semibold">Grow Your PG Business</div>
          <div className="mt-0.5 text-[11px] text-white/80">
            Manage rooms, KYC &amp; rent effortlessly
          </div>
        </div>
        <Link
          to="/pgs"
          className="shrink-0 rounded-xl bg-white/20 px-3 py-1.5 text-[12px] font-semibold text-white hover:bg-white/30"
        >
          Manage
        </Link>
      </div>

      {/* 3 Compact Stat Cards (Total PG, Rooms, Tenants) */}
      <div className="grid grid-cols-3 gap-2.5">
        <Link
          to="/pgs"
          className="app-card flex flex-col items-center rounded-2xl p-3 text-center"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#ccfbf1] text-[#0d9488]">
            <Home size={19} strokeWidth={1.75} fill="currentColor" />
          </span>
          <div className="tabular mt-2 text-[19px] font-bold leading-none text-[#1c1917]">
            {stats.pgCount ?? 0}
          </div>
          <div className="mt-1 text-[11px] text-[#71717a]">Total PG</div>
        </Link>

        <Link
          to="/pgs"
          className="app-card flex flex-col items-center rounded-2xl p-3 text-center"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#ccfbf1] text-[#7c3aed]">
            <BedDouble size={19} strokeWidth={1.75} fill="currentColor" />
          </span>
          <div className="tabular mt-2 text-[19px] font-bold leading-none text-[#1c1917]">
            {stats.totalRooms ?? 0}
          </div>
          <div className="mt-1 text-[11px] text-[#71717a]">Rooms</div>
        </Link>

        <Link
          to="/tenants"
          className="app-card flex flex-col items-center rounded-2xl p-3 text-center"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#dcfce7] text-[#16a34a]">
            <Users size={19} strokeWidth={1.75} fill="currentColor" />
          </span>
          <div className="tabular mt-2 text-[19px] font-bold leading-none text-[#1c1917]">
            {stats.activeTenants ?? 0}
          </div>
          <div className="mt-1 text-[11px] text-[#71717a]">Tenants</div>
        </Link>
      </div>

      {/* Compact Total Collections Banner Card */}
      <Link
        to="/billing"
        style={{ background: 'linear-gradient(135deg, #f0fdfa 0%, #ccfbf1 100%)' }}
        className="flex items-center justify-between rounded-2xl border border-[#99f6e4] px-4 py-4 shadow-xs"
      >
        <div>
          <div className="flex items-center gap-2 text-[12px] font-medium text-[#52525b]">
            <span>Total Collections</span>
            <span className="text-[11px] font-semibold text-[#16a34a]">This Month</span>
          </div>
          <div className="tabular mt-1.5 text-[26px] font-bold leading-none text-[#1c1917]">
            {formatCurrency(stats.thisMonthCollected ?? stats.totalCollectedAmount)}
          </div>
          <div className="mt-1.5 text-[11px] text-[#71717a]">
            Vacant rooms: {stats.vacantRoomsCount ?? 0} · Due:{' '}
            {formatCurrency(stats.totalDueAmount)}
          </div>
        </div>

        {/* Clean SVG Money Bag */}
        <svg width="54" height="54" viewBox="0 0 56 56" fill="none" className="shrink-0">
          <path d="M22 12L28 16L34 12L31 8H25L22 12Z" fill="#f59e0b" />
          <path
            d="M16 32C16 23 21 17 28 17C35 17 40 23 40 32C40 42 35 47 28 47C21 47 16 42 16 32Z"
            fill="#fbbf24"
            stroke="#d97706"
            strokeWidth="1.5"
          />
          <rect x="22" y="15" width="12" height="3" rx="1.5" fill="#0f766e" />
          <text
            x="28"
            y="37"
            textAnchor="middle"
            fill="#78350f"
            fontSize="15"
            fontWeight="700"
            fontFamily="sans-serif"
          >
            ₹
          </text>
        </svg>
      </Link>

      {/* Today Reminders */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-[15px] font-semibold text-[#1c1917]">Today Reminders</h2>
          <Link
            to="/today-reminders"
            className="inline-flex items-center gap-0.5 text-[12px] font-semibold text-[#0d9488]"
          >
            <span>View All</span>
            <ChevronRight size={14} />
          </Link>
        </div>

        <div className="app-card divide-y divide-[#eceef2] rounded-2xl">
          {todayReminders.length === 0 ? (
            <div className="flex items-center justify-between gap-2 px-4 py-3.5">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#fef2f2] text-[#dc2626]">
                  <Clock size={16} />
                </span>
                <div>
                  <div className="text-[13px] font-semibold text-[#1c1917]">Rent Due Today</div>
                  <div className="text-[11px] text-[#71717a]">No pending collections today</div>
                </div>
              </div>
              <span className="tabular text-[13px] font-bold text-[#16a34a]">₹0</span>
            </div>
          ) : (
            todayReminders.slice(0, 2).map((inv) => (
              <Link
                key={inv._id}
                to="/today-reminders"
                className="flex items-center justify-between gap-2 px-4 py-3"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#fef2f2] text-[#dc2626]">
                    <Clock size={16} />
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-[13px] font-semibold text-[#1c1917]">
                      {inv.tenantId?.fullName}
                    </div>
                    <div className="truncate text-[11px] text-[#71717a]">
                      ({inv.pgId?.name} - Room {inv.tenantId?.roomId?.roomNumber || '-'})
                    </div>
                  </div>
                </div>
                <span className="tabular shrink-0 text-[13px] font-bold text-[#0d9488]">
                  {formatCurrency(inv.dueAmount)}
                </span>
              </Link>
            ))
          )}

          <Link
            to="/subscription"
            className="flex items-center justify-between gap-2 px-4 py-3"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#f0fdfa] text-[#0d9488]">
                <CalendarClock size={16} />
              </span>
              <div>
                <div className="text-[13px] font-semibold text-[#1c1917]">Subscription Status</div>
                <div className="text-[11px] text-[#71717a]">
                  {admin?.subscriptionStatus === 'ACTIVE' ? 'Active Plan' : 'Renewal Needed'}
                </div>
              </div>
            </div>
            <ChevronRight size={15} className="text-[#a1a1aa]" />
          </Link>
        </div>
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="mb-2 text-[15px] font-semibold text-[#1c1917]">Quick Actions</h2>
        <div className="grid grid-cols-3 gap-2.5">
          <Link
            to="/pgs"
            className="flex flex-col items-center gap-1.5 rounded-2xl border border-[#fde68a] bg-[#fef3c7]/65 p-3.5 text-center"
          >
            <Home size={22} strokeWidth={1.75} fill="currentColor" className="text-[#f59e0b]" />
            <span className="text-[12px] font-semibold text-[#1c1917]">Add PG</span>
          </Link>

          <Link
            to="/pgs"
            className="flex flex-col items-center gap-1.5 rounded-2xl border border-[#ddd6fe] bg-[#ccfbf1]/65 p-3.5 text-center"
          >
            <BedDouble size={22} strokeWidth={1.75} fill="currentColor" className="text-[#7c3aed]" />
            <span className="text-[12px] font-semibold text-[#1c1917]">Add Room</span>
          </Link>

          <Link
            to="/applications"
            className="flex flex-col items-center gap-1.5 rounded-2xl border border-[#bbf7d0] bg-[#dcfce7]/65 p-3.5 text-center"
          >
            <UserPlus size={22} strokeWidth={1.75} fill="currentColor" className="text-[#16a34a]" />
            <span className="text-[12px] font-semibold text-[#1c1917]">Add Tenant</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Phone, Lock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import StayLedgerLogo from '../../components/StayLedgerLogo';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [mobileNumber, setMobileNumber] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState(() => localStorage.getItem('admin_blocked_reason') || '');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const admin = await login(mobileNumber, password);
      if (admin.subscriptionStatus === 'EXPIRED') {
        navigate('/subscription');
      } else {
        navigate('/');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to sign in');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen justify-center bg-[#eef0f4]">
      <div className="relative flex min-h-screen w-full max-w-[440px] flex-col justify-center overflow-hidden bg-white px-6 py-10 shadow-xl">
        {/* Top-right decorative indigo-violet corner wave */}
        <svg
          viewBox="0 0 200 120"
          className="pointer-events-none absolute right-0 top-0 h-24 w-44"
          preserveAspectRatio="none"
        >
          <path d="M40 0 C 80 55, 140 65, 200 110 L 200 0 Z" fill="#0d9488" opacity="0.9" />
          <path d="M85 0 C 115 38, 155 48, 200 75 L 200 0 Z" fill="#0d9488" opacity="0.5" />
        </svg>

        <div className="mb-6 flex justify-center">
          <StayLedgerLogo size="md" />
        </div>

        <div className="mb-6 text-center">
          <h1 className="text-[22px] font-bold text-[#1e293b]">Welcome Back!</h1>
          <p className="mt-1 text-[13px] text-[#71717a]">Login to continue</p>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-[#ef4444]/30 bg-[#fef2f2] px-3.5 py-2.5 text-[13px] text-[#dc2626]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <Phone
              size={16}
              strokeWidth={1.75}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#71717a]"
            />
            <input
              type="tel"
              required
              value={mobileNumber}
              onChange={(e) => setMobileNumber(e.target.value)}
              placeholder="Mobile Number"
              className="tabular h-11 w-full rounded-xl border hairline bg-[#f8f9fb] pl-10 pr-3 text-[14px] text-[#1c1917] outline-none focus:border-[#0d9488] focus:bg-white"
            />
          </div>

          <div className="relative">
            <Lock
              size={16}
              strokeWidth={1.75}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#71717a]"
            />
            <input
              type={showPassword ? 'text' : 'password'}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="h-11 w-full rounded-xl border hairline bg-[#f8f9fb] pl-10 pr-10 text-[14px] text-[#1c1917] outline-none focus:border-[#0d9488] focus:bg-white"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#71717a] hover:text-[#1c1917]"
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>

          <div className="flex items-center justify-between text-[12px]">
            <label className="flex items-center gap-2 text-[#52525b]">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-4 w-4 rounded border-[#d4d4d8] accent-[#0d9488]"
              />
              <span>Remember Me</span>
            </label>
            <span className="text-[#71717a]">Contact operator for reset</span>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="transition-surface h-11 w-full rounded-xl bg-[#0d9488] text-[15px] font-semibold text-white shadow-sm hover:bg-[#0f766e] disabled:opacity-50"
          >
            {loading ? 'Signing in...' : 'Login'}
          </button>
        </form>
      </div>
    </div>
  );
}
import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import api from '../../services/api';

export default function MastersPage() {
  const [roomTypes, setRoomTypes] = useState([]);
  const [facilities, setFacilities] = useState([]);
  const [rtForm, setRtForm] = useState({ name: '', defaultCapacity: 1 });
  const [facName, setFacName] = useState('');
  const [error, setError] = useState('');

  async function loadMasters() {
    const { data } = await api.get('/admin/masters', { params: { all: 'true' } });
    setRoomTypes(data.roomTypes);
    setFacilities(data.facilities);
  }

  useEffect(() => {
    loadMasters();
  }, []);

  async function addRoomType(e) {
    e.preventDefault();
    setError('');
    if (!rtForm.name.trim()) return;
    try {
      await api.post('/admin/masters/room-types', {
        name: rtForm.name,
        defaultCapacity: Number(rtForm.defaultCapacity)
      });
      setRtForm({ name: '', defaultCapacity: 1 });
      loadMasters();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to add room type');
    }
  }

  async function addFacility(e) {
    e.preventDefault();
    setError('');
    if (!facName.trim()) return;
    try {
      await api.post('/admin/masters/facilities', { name: facName });
      setFacName('');
      loadMasters();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to add facility');
    }
  }

  async function toggleRoomType(rt) {
    await api.patch(`/admin/masters/room-types/${rt._id}`, { isActive: !rt.isActive });
    loadMasters();
  }

  async function toggleFacility(fac) {
    await api.patch(`/admin/masters/facilities/${fac._id}`, { isActive: !fac.isActive });
    loadMasters();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[24px] font-semibold leading-tight text-[#1c1917]">
          Room types & facilities
        </h1>
        <p className="mt-0.5 text-[13px] text-[#71717a]">
          Customize your own PG room categories and amenities
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-[#ef4444]/30 bg-[#ef4444]/10 px-3 py-2 text-[13px] text-[#be123c]">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border hairline app-card p-5 sm:p-6">
          <h2 className="text-[16px] font-medium text-[#1c1917]">Room types</h2>
          <form onSubmit={addRoomType} className="mt-4 flex flex-wrap gap-2">
            <input
              required
              value={rtForm.name}
              onChange={(e) => setRtForm({ ...rtForm, name: e.target.value })}
              placeholder="Room type (e.g. AC Single)"
              className="h-9 min-w-[160px] flex-1 rounded-lg border hairline bg-[#f8f9fb] px-3 text-[14px] text-[#1c1917] outline-none"
            />
            <input
              type="number"
              min={1}
              required
              value={rtForm.defaultCapacity}
              onChange={(e) => setRtForm({ ...rtForm, defaultCapacity: e.target.value })}
              className="tabular h-9 w-20 rounded-lg border hairline bg-[#f8f9fb] px-3 text-[14px] text-[#1c1917] outline-none"
              title="Default bed capacity"
            />
            <button
              type="submit"
              className="inline-flex h-9 items-center gap-1 rounded-lg bg-[#0d9488] px-3.5 text-[13px] font-medium text-white hover:bg-[#0f766e]"
            >
              <Plus size={15} strokeWidth={1.5} />
              <span>Add</span>
            </button>
          </form>

          <ul className="mt-4 divide-y divide-[#eceef2]">
            {roomTypes.map((rt) => (
              <li key={rt._id} className="flex items-center justify-between py-3 text-[14px]">
                <div>
                  <span className="font-medium text-[#1c1917]">{rt.name}</span>
                  <span className="tabular ml-2 text-[12px] text-[#71717a]">
                    {rt.defaultCapacity} {rt.defaultCapacity === 1 ? 'bed' : 'beds'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => toggleRoomType(rt)}
                  className={`text-[12px] font-medium ${
                    rt.isActive ? 'text-[#15803d]' : 'text-[#71717a]'
                  }`}
                >
                  {rt.isActive ? 'Active' : 'Disabled'}
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-2xl border hairline app-card p-5 sm:p-6">
          <h2 className="text-[16px] font-medium text-[#1c1917]">Facilities</h2>
          <form onSubmit={addFacility} className="mt-4 flex flex-wrap gap-2">
            <input
              required
              value={facName}
              onChange={(e) => setFacName(e.target.value)}
              placeholder="Facility (e.g. Power Backup)"
              className="h-9 min-w-[160px] flex-1 rounded-lg border hairline bg-[#f8f9fb] px-3 text-[14px] text-[#1c1917] outline-none"
            />
            <button
              type="submit"
              className="inline-flex h-9 items-center gap-1 rounded-lg bg-[#0d9488] px-3.5 text-[13px] font-medium text-white hover:bg-[#0f766e]"
            >
              <Plus size={15} strokeWidth={1.5} />
              <span>Add</span>
            </button>
          </form>

          <ul className="mt-4 divide-y divide-[#eceef2]">
            {facilities.map((fac) => (
              <li key={fac._id} className="flex items-center justify-between py-3 text-[14px]">
                <span className="font-medium text-[#1c1917]">{fac.name}</span>
                <button
                  type="button"
                  onClick={() => toggleFacility(fac)}
                  className={`text-[12px] font-medium ${
                    fac.isActive ? 'text-[#15803d]' : 'text-[#71717a]'
                  }`}
                >
                  {fac.isActive ? 'Active' : 'Disabled'}
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
import { useEffect, useState } from 'react';
import { Bell, UserPlus, Crown, CheckCircle2, ChevronRight, CheckCheck } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function NotificationsPage() {
  const { setUnreadCount } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  async function fetchNotifications() {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/notifications');
      setNotifications(data.notifications);
      setUnreadCount(data.unreadCount);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchNotifications();
  }, []);

  async function markRead(id) {
    await api.patch(`/admin/notifications/${id}/read`);
    fetchNotifications();
  }

  async function markAllRead() {
    await api.patch('/admin/notifications/read-all');
    fetchNotifications();
  }

  function getIconConfig(type) {
    switch (type) {
      case 'NEW_FORM_SUBMISSION':
        return { icon: UserPlus, bg: 'bg-[#eff6ff]', color: 'text-[#2563eb]' };
      case 'SUBSCRIPTION_ALERT':
        return { icon: Crown, bg: 'bg-[#fefce8]', color: 'text-[#ca8a04]' };
      case 'RENT_DUE_TODAY':
      case 'RENT_OVERDUE':
        return { icon: Bell, bg: 'bg-[#fef2f2]', color: 'text-[#dc2626]' };
      default:
        return { icon: CheckCircle2, bg: 'bg-[#f0fdf4]', color: 'text-[#16a34a]' };
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-[20px] font-bold text-[#1c1917]">Notifications</h1>
        <button
          type="button"
          onClick={markAllRead}
          className="inline-flex h-8 items-center gap-1 rounded-lg border hairline bg-white px-2.5 text-[12px] font-medium text-[#52525b]"
        >
          <CheckCheck size={14} />
          <span>Mark all read</span>
        </button>
      </div>

      {loading ? (
        <div className="py-10 text-center text-[13px] text-[#71717a]">
          Loading notifications...
        </div>
      ) : notifications.length === 0 ? (
        <div className="app-card rounded-2xl p-8 text-center text-[13px] text-[#71717a]">
          No notifications received yet
        </div>
      ) : (
        <div className="space-y-2.5">
          {notifications.map((n) => {
            const cfg = getIconConfig(n.type);
            const Icon = cfg.icon;
            return (
              <div
                key={n._id}
                onClick={() => !n.isRead && markRead(n._id)}
                className={`app-card flex cursor-pointer items-center justify-between gap-3 rounded-2xl p-3.5 ${
                  !n.isRead ? 'border-[#99f6e4] bg-[#f0fdfa]' : ''
                }`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${cfg.bg} ${cfg.color}`}
                  >
                    <Icon size={18} strokeWidth={1.75} />
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-[14px] font-semibold text-[#1c1917]">
                      {n.title}
                    </div>
                    <div className="line-clamp-2 text-[12px] text-[#71717a]">{n.message}</div>
                  </div>
                </div>
                <ChevronRight size={16} className="shrink-0 text-[#a1a1aa]" />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Copy, Check, ExternalLink, X, Search, Building2, ChevronRight } from 'lucide-react';
import api from '../../services/api';

export default function PGsPage() {
  const [pgs, setPgs] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [copiedId, setCopiedId] = useState('');
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    name: '',
    address: '',
    city: '',
    contactPhone: '',
    customSlug: ''
  });
  const [slugEdited, setSlugEdited] = useState(false);

  function toSlug(val) {
    return val
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');
  }

  async function fetchPGs() {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/pgs');
      setPgs(data.pgs);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchPGs();
  }, []);

  async function handleCreate(e) {
    e.preventDefault();
    setError('');
    try {
      await api.post('/admin/pgs', form);
      setShowCreate(false);
      setForm({ name: '', address: '', city: '', contactPhone: '', customSlug: '' });
      setSlugEdited(false);
      fetchPGs();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create PG property');
    }
  }

  function copyLink(pg) {
    navigator.clipboard.writeText(pg.publicFormUrl);
    setCopiedId(pg._id);
    setTimeout(() => setCopiedId(''), 2000);
  }

  const filtered = pgs.filter((pg) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      pg.name.toLowerCase().includes(q) ||
      pg.address.toLowerCase().includes(q) ||
      pg.slug.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-[20px] font-bold text-[#1c1917]">PG Properties</h1>
        <button
          type="button"
          onClick={() => {
            setError('');
            setShowCreate(true);
          }}
          className="inline-flex h-9 items-center gap-1 rounded-xl bg-[#0d9488] px-3.5 text-[13px] font-semibold text-white hover:bg-[#0f766e]"
        >
          <Plus size={15} strokeWidth={2} />
          <span>Add PG</span>
        </button>
      </div>

      <div className="relative">
        <Search
          size={16}
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#71717a]"
        />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search PG..."
          className="h-10 w-full rounded-xl border hairline bg-white pl-10 pr-3 text-[13px] text-[#1c1917] outline-none focus:border-[#0d9488]"
        />
      </div>

      {loading ? (
        <div className="py-12 text-center text-[13px] text-[#71717a]">Loading properties...</div>
      ) : filtered.length === 0 ? (
        <div className="app-card rounded-2xl p-8 text-center text-[13px] text-[#71717a]">
          No PG properties found. Tap + Add PG to create one.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((pg) => (
            <div key={pg._id} className="app-card rounded-2xl p-3.5">
              <Link to={`/pgs/${pg._id}/rooms`} className="flex items-center gap-3">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-[#f0fdfa] text-[#0d9488]">
                  <Building2 size={26} strokeWidth={1.6} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[15px] font-semibold text-[#1c1917]">{pg.name}</div>
                  <div className="truncate text-[12px] text-[#71717a]">
                    {pg.address}
                    {pg.city ? `, ${pg.city}` : ''}
                  </div>
                  <div className="mt-1 flex items-center gap-2 text-[12px]">
                    <span className="tabular font-semibold text-[#0d9488]">
                      {pg.roomCount} Rooms
                    </span>
                    <span className="text-[#71717a]">·</span>
                    <span className="tabular text-[#52525b]">
                      {pg.occupiedBeds}/{pg.totalBeds} beds
                    </span>
                  </div>
                </div>
                <ChevronRight size={18} className="shrink-0 text-[#a1a1aa]" />
              </Link>

              <div className="mt-3 flex items-center justify-between gap-2 border-t hairline pt-2.5">
                <button
                  type="button"
                  onClick={() => copyLink(pg)}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border hairline bg-[#f8f9fb] px-2.5 text-[11px] font-medium text-[#1c1917]"
                >
                  {copiedId === pg._id ? (
                    <>
                      <Check size={13} className="text-[#16a34a]" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy size={13} />
                      <span>Copy /{pg.slug}</span>
                    </>
                  )}
                </button>
                <Link
                  to={`/apply/${pg.slug}`}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border hairline bg-white px-2.5 text-[11px] font-medium text-[#52525b]"
                >
                  <span>Open form</span>
                  <ExternalLink size={12} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-[410px] rounded-2xl border hairline bg-white p-5 shadow-2xl">
            <div className="flex items-center justify-between border-b hairline pb-3">
              <h2 className="text-[17px] font-semibold text-[#1c1917]">Add PG</h2>
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="rounded-md p-1 text-[#71717a]"
              >
                <X size={16} />
              </button>
            </div>

            {error && (
              <div className="mt-3 rounded-lg border border-[#ef4444]/30 bg-[#fef2f2] px-3 py-2 text-[12px] text-[#dc2626]">
                {error}
              </div>
            )}

            <form onSubmit={handleCreate} className="mt-4 space-y-3.5">
              <div>
                <label className="mb-1 block text-[12px] font-medium text-[#1c1917]">
                  PG Name *
                </label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => {
                    const nextName = e.target.value;
                    setForm((prev) => ({
                      ...prev,
                      name: nextName,
                      customSlug: slugEdited ? prev.customSlug : toSlug(nextName)
                    }));
                  }}
                  placeholder="e.g. Simmi Sector C"
                  className="h-10 w-full rounded-xl border hairline bg-[#f8f9fb] px-3 text-[13px] outline-none focus:border-[#0d9488]"
                />
              </div>

              <div>
                <label className="mb-1 block text-[12px] font-medium text-[#1c1917]">
                  Address *
                </label>
                <input
                  required
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  placeholder="Enter full address"
                  className="h-10 w-full rounded-xl border hairline bg-[#f8f9fb] px-3 text-[13px] outline-none focus:border-[#0d9488]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="mb-1 block text-[12px] font-medium text-[#1c1917]">City</label>
                  <input
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className="h-10 w-full rounded-xl border hairline bg-[#f8f9fb] px-3 text-[13px] outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[12px] font-medium text-[#1c1917]">
                    Contact Phone
                  </label>
                  <input
                    value={form.contactPhone}
                    onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
                    className="tabular h-10 w-full rounded-xl border hairline bg-[#f8f9fb] px-3 text-[13px] outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[12px] font-medium text-[#1c1917]">
                  Public Form Slug
                </label>
                <input
                  value={form.customSlug}
                  onChange={(e) => {
                    setSlugEdited(true);
                    setForm({ ...form, customSlug: toSlug(e.target.value) });
                  }}
                  placeholder="simmi-sector-c"
                  className="h-10 w-full rounded-xl border hairline bg-[#f8f9fb] px-3 text-[13px] outline-none focus:border-[#0d9488]"
                />
              </div>

              <button
                type="submit"
                className="h-10 w-full rounded-xl bg-[#0d9488] text-[14px] font-semibold text-white hover:bg-[#0f766e]"
              >
                Add PG
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  User,
  Lock,
  SlidersHorizontal,
  CreditCard,
  LogOut,
  ChevronRight,
  X
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function ProfilePage() {
  const { admin, refreshProfile, logout } = useAuth();
  const navigate = useNavigate();
  const [showEdit, setShowEdit] = useState(false);
  const [form, setForm] = useState({
    name: '',
    mobileNumber: '',
    email: '',
    address: '',
    currentPassword: '',
    newPassword: ''
  });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/admin/profile').then(({ data }) => {
      setForm((prev) => ({
        ...prev,
        name: data.admin.name,
        mobileNumber: data.admin.mobileNumber,
        email: data.admin.email,
        address: data.admin.address || ''
      }));
    });
  }, []);

  async function handleSave(e) {
    e.preventDefault();
    setMessage('');
    setError('');
    try {
      await api.patch('/admin/profile', {
        name: form.name,
        address: form.address,
        ...(form.newPassword
          ? { currentPassword: form.currentPassword, newPassword: form.newPassword }
          : {})
      });
      setForm((prev) => ({ ...prev, currentPassword: '', newPassword: '' }));
      await refreshProfile();
      setMessage('Profile updated');
      setTimeout(() => setShowEdit(false), 800);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to update profile');
    }
  }

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <div className="space-y-5">
      <h1 className="text-[20px] font-bold text-[#1c1917]">Profile</h1>

      {/* Centered Avatar Header */}
      <div className="app-card flex flex-col items-center rounded-2xl p-6 text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#f0fdfa] text-[24px] font-bold text-[#0d9488] ring-4 ring-[#99f6e4]/40">
          {(admin?.name || 'PG').slice(0, 2).toUpperCase()}
        </div>
        <div className="mt-3 text-[18px] font-bold text-[#1c1917]">{admin?.name}</div>
        <div className="tabular text-[13px] text-[#71717a]">{admin?.mobileNumber}</div>
        <div className="text-[12px] text-[#71717a]">{admin?.email}</div>
      </div>

      {/* Menu List */}
      <div className="app-card divide-y divide-[#eceef2] overflow-hidden rounded-2xl">
        <button
          type="button"
          onClick={() => {
            setMessage('');
            setError('');
            setShowEdit(true);
          }}
          className="flex w-full items-center justify-between px-4 py-3.5 text-left hover:bg-[#f8f9fb]"
        >
          <span className="flex items-center gap-3 text-[14px] font-medium text-[#1c1917]">
            <User size={18} className="text-[#52525b]" />
            <span>My Profile &amp; Address</span>
          </span>
          <ChevronRight size={16} className="text-[#a1a1aa]" />
        </button>

        <button
          type="button"
          onClick={() => {
            setMessage('');
            setError('');
            setShowEdit(true);
          }}
          className="flex w-full items-center justify-between px-4 py-3.5 text-left hover:bg-[#f8f9fb]"
        >
          <span className="flex items-center gap-3 text-[14px] font-medium text-[#1c1917]">
            <Lock size={18} className="text-[#52525b]" />
            <span>Change Password</span>
          </span>
          <ChevronRight size={16} className="text-[#a1a1aa]" />
        </button>

        <Link
          to="/masters"
          className="flex w-full items-center justify-between px-4 py-3.5 hover:bg-[#f8f9fb]"
        >
          <span className="flex items-center gap-3 text-[14px] font-medium text-[#1c1917]">
            <SlidersHorizontal size={18} className="text-[#52525b]" />
            <span>Room Types &amp; Facilities</span>
          </span>
          <ChevronRight size={16} className="text-[#a1a1aa]" />
        </Link>

        <Link
          to="/subscription"
          className="flex w-full items-center justify-between px-4 py-3.5 hover:bg-[#f8f9fb]"
        >
          <span className="flex items-center gap-3 text-[14px] font-medium text-[#1c1917]">
            <CreditCard size={18} className="text-[#52525b]" />
            <span>Subscription</span>
          </span>
          <ChevronRight size={16} className="text-[#a1a1aa]" />
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center justify-between px-4 py-3.5 text-left hover:bg-[#fef2f2]"
        >
          <span className="flex items-center gap-3 text-[14px] font-medium text-[#dc2626]">
            <LogOut size={18} />
            <span>Logout</span>
          </span>
          <ChevronRight size={16} className="text-[#fca5a5]" />
        </button>
      </div>

      {showEdit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-[410px] rounded-2xl border hairline bg-white p-5 shadow-2xl">
            <div className="flex items-center justify-between border-b hairline pb-3">
              <h2 className="text-[17px] font-semibold text-[#1c1917]">Edit Profile</h2>
              <button
                type="button"
                onClick={() => setShowEdit(false)}
                className="rounded-md p-1 text-[#71717a]"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-4 space-y-3.5">
              {message && (
                <div className="rounded-lg bg-[#f0fdf4] px-3 py-2 text-[12px] text-[#16a34a]">
                  {message}
                </div>
              )}
              {error && (
                <div className="rounded-lg bg-[#fef2f2] px-3 py-2 text-[12px] text-[#dc2626]">
                  {error}
                </div>
              )}

              <div>
                <label className="mb-1 block text-[12px] font-medium text-[#1c1917]">
                  Full Name
                </label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="h-10 w-full rounded-xl border hairline bg-[#f8f9fb] px-3 text-[13px] outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-[12px] font-medium text-[#1c1917]">
                  Address
                </label>
                <input
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  className="h-10 w-full rounded-xl border hairline bg-[#f8f9fb] px-3 text-[13px] outline-none"
                />
              </div>

              <div className="border-t hairline pt-3">
                <div className="mb-2 text-[12px] font-medium text-[#71717a]">
                  Change Password (optional)
                </div>
                <div className="space-y-2.5">
                  <input
                    type="password"
                    placeholder="Current password"
                    value={form.currentPassword}
                    onChange={(e) => setForm({ ...form, currentPassword: e.target.value })}
                    className="h-10 w-full rounded-xl border hairline bg-[#f8f9fb] px-3 text-[13px] outline-none"
                  />
                  <input
                    type="password"
                    placeholder="New password"
                    value={form.newPassword}
                    onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
                    className="h-10 w-full rounded-xl border hairline bg-[#f8f9fb] px-3 text-[13px] outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="h-10 w-full rounded-xl bg-[#0d9488] text-[14px] font-semibold text-white hover:bg-[#0f766e]"
              >
                Save Changes
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Plus, X } from 'lucide-react';
import api from '../../services/api';

export default function RoomsPage() {
  const { pgId } = useParams();
  const [pg, setPg] = useState(null);
  const [rooms, setRooms] = useState([]);
  const [roomTypes, setRoomTypes] = useState([]);
  const [facilities, setFacilities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [manualRoom, setManualRoom] = useState(null);
  const [manualError, setManualError] = useState('');
  const [manualForm, setManualForm] = useState({
    fullName: '',
    mobileNumber: '',
    fatherName: '',
    fatherMobileNumber: '',
    address: '',
    packageType: 'ROOM_ONLY',
    monthlyRent: 0,
    paidAmount: 0,
    paymentMode: 'CASH',
    nextPaymentDate: ''
  });
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    mode: 'single',
    roomNumber: '',
    bulkCount: 5,
    startingNumber: 101,
    roomPrefix: '',
    roomTypeId: '',
    facilityIds: [],
    capacity: 1,
    baseRent: 5000,
    foodAddonRent: 2000
  });

  async function loadData() {
    setLoading(true);
    try {
      const [roomsRes, mastersRes] = await Promise.all([
        api.get(`/admin/pgs/${pgId}/rooms`),
        api.get('/admin/masters')
      ]);
      setPg(roomsRes.data.pg);
      setRooms(roomsRes.data.rooms);
      setRoomTypes(mastersRes.data.roomTypes);
      setFacilities(mastersRes.data.facilities);

      if (mastersRes.data.roomTypes.length > 0 && !form.roomTypeId) {
        const first = mastersRes.data.roomTypes[0];
        setForm((prev) => ({
          ...prev,
          roomTypeId: first._id,
          capacity: first.defaultCapacity
        }));
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, [pgId]);

  function toggleFacility(id) {
    setForm((prev) => ({
      ...prev,
      facilityIds: prev.facilityIds.includes(id)
        ? prev.facilityIds.filter((f) => f !== id)
        : [...prev.facilityIds, id]
    }));
  }

  async function handleAddRooms(e) {
    e.preventDefault();
    setError('');
    try {
      const payload =
        form.mode === 'single'
          ? {
              roomNumber: form.roomNumber,
              roomTypeId: form.roomTypeId,
              facilityIds: form.facilityIds,
              capacity: Number(form.capacity),
              baseRent: Number(form.baseRent),
              foodAddonRent: Number(form.foodAddonRent)
            }
          : {
              bulkCount: Number(form.bulkCount),
              startingNumber: Number(form.startingNumber),
              roomPrefix: form.roomPrefix,
              roomTypeId: form.roomTypeId,
              facilityIds: form.facilityIds,
              capacity: Number(form.capacity),
              baseRent: Number(form.baseRent),
              foodAddonRent: Number(form.foodAddonRent)
            };

      await api.post(`/admin/pgs/${pgId}/rooms`, payload);
      setShowAdd(false);
      setForm((prev) => ({ ...prev, roomNumber: '' }));
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to add rooms');
    }
  }

  function openManualModal(room) {
    setManualError('');
    setManualRoom(room);
    setManualForm({
      fullName: '',
      mobileNumber: '',
      fatherName: '',
      fatherMobileNumber: '',
      address: '',
      packageType: 'ROOM_ONLY',
      monthlyRent: room.baseRent,
      paidAmount: room.baseRent,
      paymentMode: 'CASH',
      nextPaymentDate: ''
    });
  }

  async function handleManualSubmit(e) {
    e.preventDefault();
    setManualError('');
    try {
      await api.post('/admin/tenants/manual', {
        pgId,
        roomId: manualRoom._id,
        fullName: manualForm.fullName,
        mobileNumber: manualForm.mobileNumber,
        fatherName: manualForm.fatherName,
        fatherMobileNumber: manualForm.fatherMobileNumber,
        address: manualForm.address,
        packageType: manualForm.packageType,
        monthlyRent: Number(manualForm.monthlyRent),
        paidAmount: Number(manualForm.paidAmount),
        paymentMode: manualForm.paymentMode,
        nextPaymentDate: manualForm.nextPaymentDate || null
      });
      setManualRoom(null);
      loadData();
    } catch (err) {
      setManualError(err.response?.data?.message || 'Unable to add tenant');
    }
  }

  if (loading) {
    return <div className="py-12 text-[14px] text-[#71717a]">Loading rooms...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/pgs"
          className="inline-flex items-center gap-1.5 text-[13px] text-[#52525b] hover:text-[#1c1917]"
        >
          <ArrowLeft size={14} strokeWidth={1.5} />
          <span>Back to PG properties</span>
        </Link>

        <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0">
            <h1 className="text-[24px] font-semibold leading-tight text-[#1c1917]">
              {pg?.name} — Rooms
            </h1>
            <p className="mt-0.5 text-[13px] text-[#71717a]">
              {pg?.address} · Public form: <span className="tabular">/apply/{pg?.slug}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/masters"
              className="transition-surface inline-flex h-9 items-center rounded-lg border hairline app-card px-3.5 text-[13px] font-medium text-[#1c1917] hover:bg-[#f0fdfa]"
            >
              Manage room types
            </Link>
            <button
              type="button"
              onClick={() => {
                setError('');
                setShowAdd(true);
              }}
              className="transition-surface inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0d9488] px-4 text-[13px] font-medium text-white hover:bg-[#0f766e]"
            >
              <Plus size={15} strokeWidth={1.5} />
              <span>Add rooms</span>
            </button>
          </div>
        </div>
      </div>

      {rooms.length === 0 ? (
        <div className="rounded-2xl border hairline app-card p-10 text-center text-[14px] text-[#52525b]">
          No rooms configured for this PG yet. Add single or multiple rooms to begin assigning
          tenants.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rooms.map((room) => {
            const vacant = Math.max(room.capacity - room.occupiedBeds, 0);
            return (
              <div
                key={room._id}
                className="rounded-2xl border hairline app-card p-5"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <div className="tabular text-[18px] font-medium text-[#1c1917]">
                      Room {room.roomNumber}
                    </div>
                    <div className="text-[13px] text-[#52525b]">{room.roomTypeId?.name}</div>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[12px] ${
                      vacant > 0
                        ? 'bg-[#22c55e]/15 text-[#15803d]'
                        : 'bg-[#f0fdfa] text-[#52525b]'
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        vacant > 0 ? 'bg-[#15803d]' : 'bg-[#71717a]'
                      }`}
                    />
                    {vacant > 0 ? `${vacant} vacant` : 'Full'}
                  </span>
                </div>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {room.facilityIds?.map((f) => (
                    <span
                      key={f._id}
                      className="rounded-md border hairline bg-[#f8f9fb] px-2 py-0.5 text-[12px] text-[#52525b]"
                    >
                      {f.name}
                    </span>
                  ))}
                </div>

                <div className="mt-4 flex items-center justify-between border-t hairline pt-3 text-[13px]">
                  <span className="tabular text-[#52525b]">
                    Beds: {room.occupiedBeds}/{room.capacity}
                  </span>
                  <span className="tabular font-medium text-[#1c1917]">
                    ₹{Number(room.baseRent).toLocaleString('en-IN')}
                    {room.foodAddonRent > 0 && ` (+₹${room.foodAddonRent} food)`}
                  </span>
                </div>

                {/* Residents living in this room */}
                <div className="mt-3 border-t hairline pt-3">
                  <div className="mb-1.5 flex items-center justify-between text-[11px] font-medium text-[#71717a]">
                    <span>Residents in Room {room.roomNumber}</span>
                    {vacant > 0 && (
                      <button
                        type="button"
                        onClick={() => openManualModal(room)}
                        className="font-semibold text-[#0d9488] hover:underline"
                      >
                        + Add tenant
                      </button>
                    )}
                  </div>
                  {room.residents?.length > 0 ? (
                    <div className="space-y-1">
                      {room.residents.map((res) => (
                        <div
                          key={res._id}
                          className="flex items-center justify-between rounded-lg bg-[#f8f9fb] px-2.5 py-1.5 text-[12px]"
                        >
                          <span className="truncate font-medium text-[#1c1917]">{res.fullName}</span>
                          <span className="tabular shrink-0 text-[#71717a]">{res.mobileNumber}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-[12px] text-[#71717a]">No residents assigned yet</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3 sm:p-4">
          <div className="flex max-h-[92vh] w-full max-w-lg flex-col rounded-2xl border hairline app-card shadow-2xl">
            <div className="flex items-center justify-between border-b hairline px-6 py-4">
              <h2 className="truncate text-[18px] font-medium text-[#1c1917]">
                Add rooms to {pg?.name}
              </h2>
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="rounded-md p-1 text-[#52525b] hover:bg-[#f0fdfa]"
              >
                <X size={16} strokeWidth={1.5} />
              </button>
            </div>

            <form onSubmit={handleAddRooms} className="space-y-4 overflow-y-auto p-6">
              {error && (
                <div className="rounded-lg border border-[#ef4444]/30 bg-[#ef4444]/10 px-3 py-2 text-[13px] text-[#be123c]">
                  {error}
                </div>
              )}

              <div className="flex gap-2 rounded-lg border hairline bg-[#f8f9fb] p-1">
                <button
                  type="button"
                  onClick={() => setForm({ ...form, mode: 'single' })}
                  className={`flex-1 rounded-md py-1.5 text-[13px] font-medium ${
                    form.mode === 'single' ? 'bg-[#f0fdfa] text-[#1c1917]' : 'text-[#52525b]'
                  }`}
                >
                  Single room
                </button>
                <button
                  type="button"
                  onClick={() => setForm({ ...form, mode: 'bulk' })}
                  className={`flex-1 rounded-md py-1.5 text-[13px] font-medium ${
                    form.mode === 'bulk' ? 'bg-[#f0fdfa] text-[#1c1917]' : 'text-[#52525b]'
                  }`}
                >
                  Multiple rooms
                </button>
              </div>

              {form.mode === 'single' ? (
                <div>
                  <label className="mb-1 block text-[13px] font-medium text-[#1c1917]">
                    Room number / label
                  </label>
                  <input
                    required
                    value={form.roomNumber}
                    onChange={(e) => setForm({ ...form, roomNumber: e.target.value })}
                    placeholder="e.g. 101 or G-01"
                    className="h-9 w-full rounded-lg border hairline bg-[#f8f9fb] px-3 text-[14px] text-[#1c1917] outline-none"
                  />
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="mb-1 block text-[13px] font-medium text-[#1c1917]">
                      No. of rooms
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={50}
                      required
                      value={form.bulkCount}
                      onChange={(e) => setForm({ ...form, bulkCount: e.target.value })}
                      className="tabular h-9 w-full rounded-lg border hairline bg-[#f8f9fb] px-3 text-[14px] text-[#1c1917] outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[13px] font-medium text-[#1c1917]">
                      Start number
                    </label>
                    <input
                      type="number"
                      required
                      value={form.startingNumber}
                      onChange={(e) => setForm({ ...form, startingNumber: e.target.value })}
                      className="tabular h-9 w-full rounded-lg border hairline bg-[#f8f9fb] px-3 text-[14px] text-[#1c1917] outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[13px] font-medium text-[#1c1917]">
                      Prefix (opt)
                    </label>
                    <input
                      value={form.roomPrefix}
                      onChange={(e) => setForm({ ...form, roomPrefix: e.target.value })}
                      placeholder="e.g. A-"
                      className="h-9 w-full rounded-lg border hairline bg-[#f8f9fb] px-3 text-[14px] text-[#1c1917] outline-none"
                    />
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-[13px] font-medium text-[#1c1917]">
                    Room type
                  </label>
                  <select
                    value={form.roomTypeId}
                    onChange={(e) => {
                      const rt = roomTypes.find((r) => r._id === e.target.value);
                      setForm({
                        ...form,
                        roomTypeId: e.target.value,
                        capacity: rt ? rt.defaultCapacity : form.capacity
                      });
                    }}
                    className="h-9 w-full rounded-lg border hairline bg-[#f8f9fb] px-3 text-[14px] text-[#1c1917] outline-none"
                  >
                    {roomTypes.map((rt) => (
                      <option key={rt._id} value={rt._id}>
                        {rt.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[13px] font-medium text-[#1c1917]">
                    Bed capacity
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={form.capacity}
                    onChange={(e) => setForm({ ...form, capacity: e.target.value })}
                    className="tabular h-9 w-full rounded-lg border hairline bg-[#f8f9fb] px-3 text-[14px] text-[#1c1917] outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-[13px] font-medium text-[#1c1917]">
                    Room only rent (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={form.baseRent}
                    onChange={(e) => setForm({ ...form, baseRent: e.target.value })}
                    className="tabular h-9 w-full rounded-lg border hairline bg-[#f8f9fb] px-3 text-[14px] text-[#1c1917] outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[13px] font-medium text-[#1c1917]">
                    Food add-on (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={form.foodAddonRent}
                    onChange={(e) => setForm({ ...form, foodAddonRent: e.target.value })}
                    className="tabular h-9 w-full rounded-lg border hairline bg-[#f8f9fb] px-3 text-[14px] text-[#1c1917] outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-[#1c1917]">
                  Facilities
                </label>
                <div className="flex flex-wrap gap-2">
                  {facilities.map((fac) => {
                    const selected = form.facilityIds.includes(fac._id);
                    return (
                      <button
                        key={fac._id}
                        type="button"
                        onClick={() => toggleFacility(fac._id)}
                        className={`rounded-lg border px-3 py-1 text-[12px] font-medium transition-surface ${
                          selected
                            ? 'border-[#fafafa] bg-[#0d9488] text-white'
                            : 'hairline bg-[#f8f9fb] text-[#52525b] hover:text-[#1c1917]'
                        }`}
                      >
                        {fac.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAdd(false)}
                  className="h-9 rounded-lg border hairline px-4 text-[14px] text-[#52525b]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-9 rounded-lg bg-[#0d9488] px-4 text-[14px] font-medium text-white hover:bg-[#0f766e]"
                >
                  Save rooms
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {manualRoom && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3 sm:p-4">
          <div className="flex max-h-[92vh] w-full max-w-lg flex-col rounded-2xl border hairline app-card shadow-2xl">
            <div className="flex items-center justify-between border-b hairline px-5 py-4">
              <h2 className="truncate text-[17px] font-semibold text-[#1c1917]">
                Add tenant — Room {manualRoom.roomNumber}
              </h2>
              <button
                type="button"
                onClick={() => setManualRoom(null)}
                className="rounded-md p-1 text-[#52525b]"
              >
                <X size={16} strokeWidth={1.5} />
              </button>
            </div>

            <form onSubmit={handleManualSubmit} className="space-y-3.5 overflow-y-auto p-5">
              {manualError && (
                <div className="rounded-lg border border-[#ef4444]/30 bg-[#ef4444]/10 px-3 py-2 text-[13px] text-[#be123c]">
                  {manualError}
                </div>
              )}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[12px] font-medium text-[#1c1917]">
                    Student full name
                  </label>
                  <input
                    required
                    value={manualForm.fullName}
                    onChange={(e) => setManualForm({ ...manualForm, fullName: e.target.value })}
                    className="h-9 w-full rounded-lg border hairline bg-[#f8f9fb] px-3 text-[13px] outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[12px] font-medium text-[#1c1917]">
                    Mobile number
                  </label>
                  <input
                    required
                    type="tel"
                    pattern="[0-9]{10,15}"
                    value={manualForm.mobileNumber}
                    onChange={(e) => setManualForm({ ...manualForm, mobileNumber: e.target.value })}
                    className="tabular h-9 w-full rounded-lg border hairline bg-[#f8f9fb] px-3 text-[13px] outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[12px] font-medium text-[#1c1917]">
                    Father name
                  </label>
                  <input
                    required
                    value={manualForm.fatherName}
                    onChange={(e) => setManualForm({ ...manualForm, fatherName: e.target.value })}
                    className="h-9 w-full rounded-lg border hairline bg-[#f8f9fb] px-3 text-[13px] outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[12px] font-medium text-[#1c1917]">
                    Father mobile
                  </label>
                  <input
                    required
                    type="tel"
                    pattern="[0-9]{10,15}"
                    value={manualForm.fatherMobileNumber}
                    onChange={(e) =>
                      setManualForm({ ...manualForm, fatherMobileNumber: e.target.value })
                    }
                    className="tabular h-9 w-full rounded-lg border hairline bg-[#f8f9fb] px-3 text-[13px] outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[12px] font-medium text-[#1c1917]">
                  Home address (optional)
                </label>
                <input
                  value={manualForm.address}
                  onChange={(e) => setManualForm({ ...manualForm, address: e.target.value })}
                  placeholder="City / Village / Permanent address"
                  className="h-9 w-full rounded-lg border hairline bg-[#f8f9fb] px-3 text-[13px] outline-none"
                />
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="mb-1 block text-[12px] font-medium text-[#1c1917]">
                    Meal option
                  </label>
                  <select
                    value={manualForm.packageType}
                    onChange={(e) => {
                      const pkg = e.target.value;
                      const rent =
                        manualRoom.baseRent +
                        (pkg === 'ROOM_WITH_FOOD' ? manualRoom.foodAddonRent : 0);
                      setManualForm({
                        ...manualForm,
                        packageType: pkg,
                        monthlyRent: rent,
                        paidAmount: rent
                      });
                    }}
                    className="h-9 w-full rounded-lg border hairline bg-[#f8f9fb] px-2 text-[12px] outline-none"
                  >
                    <option value="ROOM_ONLY">Room only</option>
                    <option value="ROOM_WITH_FOOD">Room + food</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[12px] font-medium text-[#1c1917]">
                    Rent (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={manualForm.monthlyRent}
                    onChange={(e) => setManualForm({ ...manualForm, monthlyRent: e.target.value })}
                    className="tabular h-9 w-full rounded-lg border hairline bg-[#f8f9fb] px-2.5 text-[13px] outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[12px] font-medium text-[#1c1917]">
                    Paid now (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={manualForm.monthlyRent}
                    required
                    value={manualForm.paidAmount}
                    onChange={(e) => setManualForm({ ...manualForm, paidAmount: e.target.value })}
                    className="tabular h-9 w-full rounded-lg border hairline bg-[#f8f9fb] px-2.5 text-[13px] outline-none"
                  />
                </div>
              </div>

              {Number(manualForm.paidAmount) < Number(manualForm.monthlyRent) && (
                <div>
                  <label className="mb-1 block text-[12px] font-medium text-[#b45309]">
                    Next payment date for remaining ₹
                    {Number(manualForm.monthlyRent) - Number(manualForm.paidAmount)}
                  </label>
                  <input
                    type="date"
                    required
                    value={manualForm.nextPaymentDate}
                    onChange={(e) =>
                      setManualForm({ ...manualForm, nextPaymentDate: e.target.value })
                    }
                    className="tabular h-9 w-full rounded-lg border border-[#f59e0b]/40 bg-[#f8f9fb] px-3 text-[13px] outline-none"
                  />
                </div>
              )}

              <div className="flex justify-end gap-2 border-t hairline pt-3">
                <button
                  type="button"
                  onClick={() => setManualRoom(null)}
                  className="h-9 rounded-lg border hairline px-4 text-[13px] text-[#52525b]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-9 rounded-lg bg-[#0d9488] px-4 text-[13px] font-medium text-white hover:bg-[#0f766e]"
                >
                  Add tenant
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
import { useEffect, useState } from 'react';
import { Crown, Check } from 'lucide-react';
import api from '../../services/api';

export default function SubscriptionPage() {
  const [sub, setSub] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/admin/subscription')
      .then((res) => setSub(res.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="py-12 text-center text-[13px] text-[#71717a]">Loading subscription...</div>;
  }

  const current = sub?.current || {};
  const history = sub?.history || [];

  return (
    <div className="space-y-4">
      <h1 className="text-[20px] font-bold text-[#1c1917]">Subscription</h1>

      <div
        style={{ background: 'linear-gradient(135deg, #f0fdfa 0%, #ccfbf1 100%)' }}
        className="rounded-2xl border border-[#99f6e4] p-5 shadow-xs"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#fef3c7] text-[#d97706]">
              <Crown size={24} strokeWidth={1.75} />
            </span>
            <div>
              <div className="text-[17px] font-bold text-[#1c1917]">
                {current.plan?.name || 'Premium Plan'}
              </div>
              <div className="text-[12px] text-[#52525b]">
                {current.status === 'ACTIVE'
                  ? `${current.daysRemaining} days remaining`
                  : 'Subscription expired'}
              </div>
            </div>
          </div>

          <span
            className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold ${
              current.status === 'ACTIVE'
                ? 'bg-[#f59e0b] text-white'
                : 'bg-[#dc2626] text-white'
            }`}
          >
            {current.status === 'ACTIVE' ? 'Current Plan' : 'Expired'}
          </span>
        </div>

        <div className="mt-4 flex items-baseline gap-1">
          <span className="tabular text-[26px] font-bold text-[#1c1917]">
            ₹{Number(current.plan?.price ?? 0).toLocaleString('en-IN')}
          </span>
          <span className="tabular text-[13px] text-[#52525b]">
            / {current.plan?.durationInDays ?? 30} days
          </span>
        </div>

        <div className="mt-4 space-y-2 border-t border-[#99f6e4] pt-4 text-[13px] text-[#1c1917]">
          <div className="flex items-center gap-2">
            <Check size={15} className="text-[#0d9488]" />
            <span>Unlimited PGs &amp; Rooms</span>
          </div>
          <div className="flex items-center gap-2">
            <Check size={15} className="text-[#0d9488]" />
            <span>Automated Rent Due Reminders</span>
          </div>
          <div className="flex items-center gap-2">
            <Check size={15} className="text-[#0d9488]" />
            <span>Public Slug KYC Forms</span>
          </div>
        </div>

        <div className="mt-4 rounded-xl bg-white/80 px-3.5 py-2.5 text-[12px] text-[#52525b]">
          Valid until{' '}
          <span className="tabular font-semibold text-[#1c1917]">
            {current.endDate ? new Date(current.endDate).toLocaleDateString('en-IN') : '-'}
          </span>
        </div>
      </div>

      <div className="app-card overflow-hidden rounded-2xl">
        <div className="border-b hairline px-4 py-3">
          <h2 className="text-[14px] font-semibold text-[#1c1917]">Plan History</h2>
        </div>
        <div className="divide-y divide-[#eceef2]">
          {history.map((h) => (
            <div key={h._id} className="flex items-center justify-between px-4 py-3 text-[13px]">
              <div>
                <div className="font-medium text-[#1c1917]">{h.planSnapshot?.name}</div>
                <div className="tabular text-[11px] text-[#71717a]">
                  {new Date(h.startDate).toLocaleDateString('en-IN')} –{' '}
                  {new Date(h.endDate).toLocaleDateString('en-IN')}
                </div>
              </div>
              <div className="text-right">
                <div className="tabular font-semibold text-[#1c1917]">
                  ₹{Number(h.amountPaid).toLocaleString('en-IN')}
                </div>
                <div className="text-[11px] text-[#71717a]">{h.status}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
import { useEffect, useState } from 'react';
import { Search, ChevronRight, X } from 'lucide-react';
import api from '../../services/api';
import SecureKycImage from '../../components/SecureKycImage';

export default function TenantsPage() {
  const [tenants, setTenants] = useState([]);
  const [filter, setFilter] = useState('ACTIVE');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState(null);

  async function fetchTenants(status = filter) {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/tenants', { params: { status } });
      setTenants(data.tenants);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchTenants(filter);
  }, [filter]);

  async function openDetail(id) {
    const { data } = await api.get(`/admin/tenants/${id}`);
    setDetail(data);
  }

  async function handleVacate(id) {
    if (!window.confirm('Mark this resident as vacated and free the bed?')) return;
    await api.post(`/admin/tenants/${id}/vacate`);
    setDetail(null);
    fetchTenants(filter);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-semibold leading-tight text-[#1c1917]">Tenants</h1>
          <p className="mt-0.5 text-[13px] text-[#71717a]">
            Active and past residents with assigned rooms, meal plans, and KYC records
          </p>
        </div>

        <div className="flex gap-1 rounded-lg border hairline app-card p-1">
          {['ACTIVE', 'VACATED'].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setFilter(s)}
              className={`rounded-md px-3 py-1.5 text-[13px] font-medium ${
                filter === s ? 'bg-[#f0fdfa] text-[#1c1917]' : 'text-[#52525b]'
              }`}
            >
              {s === 'ACTIVE' ? 'Active' : 'Vacated'}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border hairline app-card">
        {/* Mobile Cards */}
        <div className="divide-y divide-[#eceef2] md:hidden">
          {loading ? (
            <div className="px-5 py-8 text-center text-[13px] text-[#71717a]">
              Loading tenants...
            </div>
          ) : tenants.length === 0 ? (
            <div className="px-5 py-8 text-center text-[13px] text-[#71717a]">
              No {filter.toLowerCase()} tenants found
            </div>
          ) : (
            tenants.map((t) => (
              <div key={t._id} className="space-y-2.5 px-4 py-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="truncate text-[15px] font-medium text-[#1c1917]">
                      {t.fullName}
                    </div>
                    <div className="tabular text-[12px] text-[#52525b]">{t.mobileNumber}</div>
                  </div>
                  <span className="tabular shrink-0 rounded-md bg-[#22c55e]/15 px-2 py-0.5 text-[12px] font-medium text-[#15803d]">
                    ₹{Number(t.monthlyRent || 0).toLocaleString('en-IN')}/mo
                  </span>
                </div>

                <div className="flex items-center justify-between text-[12px] text-[#52525b]">
                  <span className="truncate">
                    {t.pgId?.name} · Room {t.roomId?.roomNumber || '-'}
                  </span>
                  <span className="shrink-0">
                    {t.packageType === 'ROOM_WITH_FOOD' ? 'Room + food' : 'Room only'}
                  </span>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span className="tabular text-[12px] text-[#71717a]">
                    {t.billingDayOfMonth ? `Billing day: ${t.billingDayOfMonth}` : ''}
                  </span>
                  <button
                    type="button"
                    onClick={() => openDetail(t._id)}
                    className="h-8 rounded-lg border hairline bg-[#f8f9fb] px-3 text-[12px] font-medium text-[#1c1917]"
                  >
                    View details
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Desktop Table */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b hairline text-[12px] text-[#71717a]">
                <th className="px-6 py-3 font-medium">Resident</th>
                <th className="px-6 py-3 font-medium">PG & room</th>
                <th className="px-6 py-3 font-medium">Package</th>
                <th className="px-6 py-3 font-medium">Monthly rent</th>
                <th className="px-6 py-3 font-medium">Billing day</th>
                <th className="px-6 py-3 text-right font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eceef2] text-[14px]">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-[#71717a]">
                    Loading tenants...
                  </td>
                </tr>
              ) : tenants.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-[#71717a]">
                    No {filter.toLowerCase()} tenants found
                  </td>
                </tr>
              ) : (
                tenants.map((t) => (
                  <tr key={t._id} className="hover:bg-[#f8f9fb]">
                    <td className="px-6 py-4">
                      <div className="font-medium text-[#1c1917]">{t.fullName}</div>
                      <div className="tabular text-[12px] text-[#71717a]">{t.mobileNumber}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-[#1c1917]">{t.pgId?.name}</div>
                      <div className="text-[12px] text-[#71717a]">
                        Room {t.roomId?.roomNumber || '-'}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-[#52525b]">
                      {t.packageType === 'ROOM_WITH_FOOD' ? 'Room with food' : 'Room only'}
                    </td>
                    <td className="tabular px-6 py-4 font-medium text-[#1c1917]">
                      ₹{Number(t.monthlyRent || 0).toLocaleString('en-IN')}
                    </td>
                    <td className="tabular px-6 py-4 text-[#52525b]">
                      {t.billingDayOfMonth ? `Day ${t.billingDayOfMonth}` : '-'}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => openDetail(t._id)}
                        className="h-8 rounded-lg border hairline bg-[#f8f9fb] px-3 text-[12px] font-medium text-[#1c1917] hover:bg-[#f0fdfa]"
                      >
                        Details
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {detail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3 sm:p-4">
          <div className="flex max-h-[92vh] w-full max-w-2xl flex-col rounded-2xl border hairline app-card shadow-2xl">
            <div className="flex items-center justify-between border-b hairline px-5 py-4">
              <div className="min-w-0">
                <h2 className="truncate text-[18px] font-medium text-[#1c1917]">
                  {detail.tenant.fullName}
                </h2>
                <p className="truncate text-[12px] text-[#71717a]">
                  {detail.tenant.pgId?.name} · Room {detail.tenant.roomId?.roomNumber || '-'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDetail(null)}
                className="shrink-0 rounded-md p-1.5 text-[#52525b] hover:bg-[#f0fdfa]"
              >
                <X size={16} strokeWidth={1.5} />
              </button>
            </div>

            <div className="space-y-4 overflow-y-auto p-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <SecureKycImage tenantId={detail.tenant._id} side="front" alt="Aadhaar front" />
                <SecureKycImage tenantId={detail.tenant._id} side="back" alt="Aadhaar back" />
              </div>

              <div className="grid grid-cols-1 gap-3 rounded-xl border hairline bg-[#f8f9fb] p-4 text-[13px] sm:grid-cols-2">
                <div>
                  <div className="text-[#71717a]">Student mobile</div>
                  <div className="tabular font-medium text-[#1c1917]">
                    {detail.tenant.mobileNumber}
                  </div>
                </div>
                <div>
                  <div className="text-[#71717a]">Father</div>
                  <div className="font-medium text-[#1c1917]">
                    {detail.tenant.fatherName} ({detail.tenant.fatherMobileNumber})
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-[14px] font-medium text-[#1c1917]">Rent invoices</h3>
                <div className="mt-2 divide-y divide-[#eceef2] rounded-xl border hairline bg-[#f8f9fb]">
                  {detail.invoices.map((inv) => (
                    <div
                      key={inv._id}
                      className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-[13px]"
                    >
                      <span className="tabular text-[#52525b]">
                        {new Date(inv.cycleStartDate).toLocaleDateString('en-IN')} –{' '}
                        {new Date(inv.cycleEndDate).toLocaleDateString('en-IN')}
                      </span>
                      <span className="tabular font-medium text-[#1c1917]">
                        Paid ₹{inv.paidAmount} / ₹{inv.totalAmount} ({inv.status})
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {detail.tenant.status === 'ACTIVE' && (
                <div className="flex justify-end border-t hairline pt-4">
                  <button
                    type="button"
                    onClick={() => handleVacate(detail.tenant._id)}
                    className="h-9 rounded-lg border border-[#ef4444]/30 px-4 text-[13px] font-medium text-[#be123c] hover:bg-[#ef4444]/10"
                  >
                    Vacate resident
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Phone, Search, X } from 'lucide-react';
import api from '../../services/api';

export default function TodayRemindersPage() {
  const [data, setData] = useState(null);
  const [tab, setTab] = useState('TODAY_AND_OVERDUE');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [payTarget, setPayTarget] = useState(null);
  const [payForm, setPayForm] = useState({
    amount: '',
    paymentMode: 'UPI',
    nextPaymentDate: '',
    notes: ''
  });
  const [error, setError] = useState('');

  async function fetchReminders() {
    setLoading(true);
    try {
      const res = await api.get('/admin/today-reminders');
      setData(res.data);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchReminders();
  }, []);

  function openCollectModal(inv) {
    setError('');
    setPayTarget(inv);
    setPayForm({
      amount: inv.dueAmount,
      paymentMode: 'UPI',
      nextPaymentDate: inv.nextPaymentDate
        ? new Date(inv.nextPaymentDate).toISOString().slice(0, 10)
        : '',
      notes: ''
    });
  }

  async function handleCollectSubmit(e) {
    e.preventDefault();
    setError('');
    try {
      await api.post(`/admin/invoices/${payTarget._id}/payments`, {
        amount: Number(payForm.amount),
        paymentMode: payForm.paymentMode,
        nextPaymentDate: payForm.nextPaymentDate || null,
        notes: payForm.notes
      });
      setPayTarget(null);
      fetchReminders();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to record payment');
    }
  }

  const dueToday = data?.dueToday || [];
  const overdue = data?.overdue || [];
  const upcoming = data?.upcoming || [];
  const summary = data?.summary || {};

  const activeList =
    tab === 'DUE_TODAY'
      ? dueToday
      : tab === 'OVERDUE'
      ? overdue
      : tab === 'UPCOMING'
      ? upcoming
      : [...overdue, ...dueToday];

  const filtered = activeList.filter((inv) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      inv.tenantId?.fullName?.toLowerCase().includes(q) ||
      inv.tenantId?.mobileNumber?.includes(q) ||
      inv.pgId?.name?.toLowerCase().includes(q) ||
      inv.tenantId?.roomId?.roomNumber?.toLowerCase().includes(q)
    );
  });

  const remainingAfter = payTarget ? payTarget.dueAmount - Number(payForm.amount || 0) : 0;

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-[13px] text-[#52525b] hover:text-[#1c1917]"
        >
          <ArrowLeft size={14} strokeWidth={1.5} />
          <span>Back to Dashboard</span>
        </Link>

        <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-[24px] font-semibold leading-tight text-[#1c1917]">
              Today payment reminders
            </h1>
            <p className="mt-0.5 text-[13px] text-[#71717a]">
              Residents scheduled for rent collection today or overdue
            </p>
          </div>

          <div className="rounded-xl border hairline app-card px-4 py-2 text-right">
            <div className="text-[11px] text-[#71717a]">To collect today</div>
            <div className="tabular text-[18px] font-semibold text-[#b45309]">
              ₹{Number(summary.todayTotalAmount || 0).toLocaleString('en-IN')}
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1 rounded-lg border hairline app-card p-1">
          {[
            {
              key: 'TODAY_AND_OVERDUE',
              label: `All due (${(summary.dueTodayCount || 0) + (summary.overdueCount || 0)})`
            },
            { key: 'DUE_TODAY', label: `Due today (${summary.dueTodayCount || 0})` },
            { key: 'OVERDUE', label: `Overdue (${summary.overdueCount || 0})` },
            { key: 'UPCOMING', label: `Next 7 days (${summary.upcomingCount || 0})` }
          ].map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={`rounded-md px-3 py-1.5 text-[12px] font-medium ${
                tab === item.key ? 'bg-[#f0fdfa] text-[#1c1917]' : 'text-[#52525b]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search
            size={15}
            strokeWidth={1.5}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#71717a]"
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search resident, room, PG"
            className="h-9 w-full rounded-lg border hairline app-card pl-9 pr-3 text-[13px] text-[#1c1917] outline-none"
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border hairline app-card">
        {loading ? (
          <div className="px-6 py-10 text-center text-[13px] text-[#71717a]">
            Loading payment reminders...
          </div>
        ) : filtered.length === 0 ? (
          <div className="px-6 py-10 text-center text-[14px] text-[#71717a]">
            No payment reminders in this category
          </div>
        ) : (
          <div className="divide-y divide-[#eceef2]">
            {filtered.map((inv) => (
              <div
                key={inv._id}
                className="flex flex-wrap items-center justify-between gap-4 px-5 py-4"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[15px] font-medium text-[#1c1917]">
                      {inv.tenantId?.fullName}
                    </span>
                    <span
                      className={`rounded-md px-2 py-0.5 text-[11px] font-medium ${
                        inv.reminderCategory === 'OVERDUE'
                          ? 'bg-[#ef4444]/15 text-[#be123c]'
                          : inv.reminderCategory === 'DUE_TODAY'
                          ? 'bg-[#f59e0b]/15 text-[#b45309]'
                          : 'bg-[#f0fdfa] text-[#52525b]'
                      }`}
                    >
                      {inv.reminderCategory === 'OVERDUE'
                        ? 'Overdue'
                        : inv.reminderCategory === 'DUE_TODAY'
                        ? 'Due today'
                        : 'Upcoming'}
                    </span>
                  </div>
                  <div className="text-[12px] text-[#52525b]">
                    {inv.pgId?.name} · Room {inv.tenantId?.roomId?.roomNumber || '-'} · Due date{' '}
                    <span className="tabular text-[#1c1917]">
                      {new Date(inv.nextPaymentDate).toLocaleDateString('en-IN')}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-[12px] text-[#71717a]">
                    <a
                      href={`tel:${inv.tenantId?.mobileNumber}`}
                      className="tabular inline-flex items-center gap-1 hover:text-[#1c1917]"
                    >
                      <Phone size={12} strokeWidth={1.5} />
                      <span>Student: {inv.tenantId?.mobileNumber}</span>
                    </a>
                    {inv.tenantId?.fatherMobileNumber && (
                      <a
                        href={`tel:${inv.tenantId?.fatherMobileNumber}`}
                        className="tabular inline-flex items-center gap-1 hover:text-[#1c1917]"
                      >
                        <Phone size={12} strokeWidth={1.5} />
                        <span>Father: {inv.tenantId?.fatherMobileNumber}</span>
                      </a>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className="text-[11px] text-[#71717a]">Amount due</div>
                    <div className="tabular text-[18px] font-semibold text-[#1c1917]">
                      ₹{inv.dueAmount.toLocaleString('en-IN')}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => openCollectModal(inv)}
                    className="h-9 rounded-lg bg-[#0d9488] px-4 text-[13px] font-medium text-white hover:bg-[#0f766e]"
                  >
                    Collect
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {payTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4">
          <div className="w-full max-w-md rounded-2xl border hairline app-card p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b hairline pb-4">
              <h2 className="text-[18px] font-medium text-[#1c1917]">
                Collect rent — {payTarget.tenantId?.fullName}
              </h2>
              <button
                type="button"
                onClick={() => setPayTarget(null)}
                className="rounded-md p-1 text-[#52525b] hover:bg-[#f0fdfa]"
              >
                <X size={16} strokeWidth={1.5} />
              </button>
            </div>

            {error && (
              <div className="mt-4 rounded-lg border border-[#ef4444]/30 bg-[#ef4444]/10 px-3 py-2 text-[13px] text-[#be123c]">
                {error}
              </div>
            )}

            <form onSubmit={handleCollectSubmit} className="mt-4 space-y-4">
              <div className="rounded-xl border hairline bg-[#f8f9fb] px-4 py-3 text-[13px] text-[#52525b]">
                Remaining balance:{' '}
                <span className="tabular font-medium text-[#1c1917]">
                  ₹{payTarget.dueAmount.toLocaleString('en-IN')}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-[13px] font-medium text-[#1c1917]">
                    Amount received (₹)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={payTarget.dueAmount}
                    required
                    value={payForm.amount}
                    onChange={(e) => setPayForm({ ...payForm, amount: e.target.value })}
                    className="tabular h-9 w-full rounded-lg border hairline bg-[#f8f9fb] px-3 text-[14px] text-[#1c1917] outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[13px] font-medium text-[#1c1917]">Mode</label>
                  <select
                    value={payForm.paymentMode}
                    onChange={(e) => setPayForm({ ...payForm, paymentMode: e.target.value })}
                    className="h-9 w-full rounded-lg border hairline bg-[#f8f9fb] px-3 text-[14px] text-[#1c1917] outline-none"
                  >
                    <option value="CASH">Cash</option>
                    <option value="UPI">UPI</option>
                    <option value="BANK_TRANSFER">Bank transfer</option>
                  </select>
                </div>
              </div>

              {remainingAfter > 0 && (
                <div>
                  <label className="mb-1 block text-[13px] font-medium text-[#b45309]">
                    Next payment date for remaining ₹{remainingAfter}
                  </label>
                  <input
                    type="date"
                    required
                    value={payForm.nextPaymentDate}
                    onChange={(e) => setPayForm({ ...payForm, nextPaymentDate: e.target.value })}
                    className="tabular h-9 w-full rounded-lg border border-[#f59e0b]/40 bg-[#f8f9fb] px-3 text-[14px] text-[#1c1917] outline-none"
                  />
                </div>
              )}

              <div>
                <label className="mb-1 block text-[13px] font-medium text-[#1c1917]">
                  Notes (optional)
                </label>
                <input
                  value={payForm.notes}
                  onChange={(e) => setPayForm({ ...payForm, notes: e.target.value })}
                  className="h-9 w-full rounded-lg border hairline bg-[#f8f9fb] px-3 text-[14px] text-[#1c1917] outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPayTarget(null)}
                  className="h-9 rounded-lg border hairline px-4 text-[14px] text-[#52525b]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-9 rounded-lg bg-[#0d9488] px-4 text-[14px] font-medium text-white hover:bg-[#0f766e]"
                >
                  Save payment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Building2, Upload, CheckCircle2, ArrowLeft, RotateCcw } from 'lucide-react';
import api from '../../services/api';

export default function PublicFormPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [pg, setPg] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [form, setForm] = useState({
    fullName: '',
    mobileNumber: '',
    fatherName: '',
    fatherMobileNumber: ''
  });
  const [aadhaarFront, setAadhaarFront] = useState(null);
  const [aadhaarBack, setAadhaarBack] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submittedId, setSubmittedId] = useState('');

  useEffect(() => {
    setLoading(true);
    api
      .get(`/public/pg/${slug}`)
      .then((res) => setPg(res.data.pg))
      .catch((err) => setLoadError(err.response?.data?.message || 'PG form unavailable'))
      .finally(() => setLoading(false));
  }, [slug]);

  function handleBack() {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      window.close();
    }
  }

  function handleResetForm() {
    setForm({
      fullName: '',
      mobileNumber: '',
      fatherName: '',
      fatherMobileNumber: ''
    });
    setAadhaarFront(null);
    setAadhaarBack(null);
    setSubmitError('');
    setSubmittedId('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitError('');
    if (!aadhaarFront || !aadhaarBack) {
      setSubmitError('Please upload both Aadhaar front and back photos');
      return;
    }

    const fd = new FormData();
    fd.append('fullName', form.fullName);
    fd.append('mobileNumber', form.mobileNumber);
    fd.append('fatherName', form.fatherName);
    fd.append('fatherMobileNumber', form.fatherMobileNumber);
    fd.append('aadhaarFront', aadhaarFront);
    fd.append('aadhaarBack', aadhaarBack);

    setSubmitting(true);
    try {
      const { data } = await api.post(`/public/pg/${slug}/apply`, fd);
      setSubmittedId(data.applicationId);
    } catch (err) {
      setSubmitError(err.response?.data?.message || 'Failed to submit application');
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-transparent p-6 text-[14px] text-[#71717a]">
        Loading registration form...
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-transparent p-6">
        <div className="w-full max-w-md rounded-2xl border hairline app-card p-8 text-center">
          <h1 className="text-[20px] font-medium text-[#1c1917]">Form unavailable</h1>
          <p className="mt-2 text-[14px] text-[#52525b]">{loadError}</p>
          <button
            type="button"
            onClick={handleBack}
            className="mt-6 inline-flex h-9 items-center gap-1.5 rounded-lg border hairline bg-[#f8f9fb] px-4 text-[13px] font-medium text-[#1c1917]"
          >
            <ArrowLeft size={14} strokeWidth={1.5} />
            <span>Go back</span>
          </button>
        </div>
      </div>
    );
  }

  if (submittedId) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-transparent p-5">
        <div className="w-full max-w-md rounded-2xl border hairline app-card p-7 sm:p-8">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#22c55e]/15 text-[#15803d]">
            <CheckCircle2 size={20} strokeWidth={1.5} />
          </div>
          <h1 className="mt-4 text-[22px] font-medium text-[#1c1917]">Application submitted</h1>
          <p className="mt-2 text-[14px] leading-relaxed text-[#52525b]">
            Your KYC details have been sent to {pg.name}. The PG manager will verify your documents
            and assign your room.
          </p>
          <div className="mt-5 rounded-xl border hairline bg-[#f8f9fb] p-4 text-[13px]">
            <div className="text-[#71717a]">Reference ID</div>
            <div className="tabular mt-1 break-all font-medium text-[#1c1917]">{submittedId}</div>
          </div>

          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
            <button
              type="button"
              onClick={handleResetForm}
              className="transition-surface inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#0d9488] px-4 text-[13px] font-medium text-white hover:bg-[#0f766e]"
            >
              <RotateCcw size={14} strokeWidth={1.5} />
              <span>Submit another</span>
            </button>
            <button
              type="button"
              onClick={handleBack}
              className="transition-surface inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg border hairline bg-[#f8f9fb] px-4 text-[13px] font-medium text-[#1c1917] hover:bg-[#f0fdfa]"
            >
              <ArrowLeft size={14} strokeWidth={1.5} />
              <span>Go back</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-transparent px-4 py-6 sm:py-10">
      <div className="mx-auto max-w-xl">
        <button
          type="button"
          onClick={handleBack}
          className="mb-4 inline-flex items-center gap-1.5 text-[13px] text-[#52525b] hover:text-[#1c1917]"
        >
          <ArrowLeft size={14} strokeWidth={1.5} />
          <span>Back</span>
        </button>

        <div className="rounded-2xl border hairline app-card p-6 sm:p-8">
          <div className="flex items-start gap-3 border-b hairline pb-5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#0d9488] text-white">
              <Building2 size={18} strokeWidth={1.5} />
            </div>
            <div className="min-w-0">
              <h1 className="text-[20px] sm:text-[22px] font-medium leading-tight text-[#1c1917]">
                {pg.name}
              </h1>
              <p className="mt-1 text-[13px] text-[#52525b]">
                {pg.address}
                {pg.city ? `, ${pg.city}` : ''}
              </p>
            </div>
          </div>

          <div className="mt-5">
            <h2 className="text-[16px] font-medium text-[#1c1917]">Resident admission form</h2>
            <p className="mt-1 text-[13px] text-[#71717a]">
              Enter your personal details and upload Aadhaar front and back photos
            </p>
          </div>

          {submitError && (
            <div className="mt-4 rounded-lg border border-[#ef4444]/30 bg-[#ef4444]/10 px-3 py-2 text-[13px] text-[#be123c]">
              {submitError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-[#1c1917]">
                  Student full name
                </label>
                <input
                  required
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  placeholder="Full legal name"
                  className="h-10 w-full rounded-lg border hairline bg-[#f8f9fb] px-3 text-[14px] text-[#1c1917] outline-none focus:border-[#fafafa]/40"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-[#1c1917]">
                  Mobile number
                </label>
                <input
                  required
                  type="tel"
                  pattern="[0-9]{10,15}"
                  value={form.mobileNumber}
                  onChange={(e) => setForm({ ...form, mobileNumber: e.target.value })}
                  placeholder="10-digit number"
                  className="tabular h-10 w-full rounded-lg border hairline bg-[#f8f9fb] px-3 text-[14px] text-[#1c1917] outline-none focus:border-[#fafafa]/40"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-[#1c1917]">
                  Father name
                </label>
                <input
                  required
                  value={form.fatherName}
                  onChange={(e) => setForm({ ...form, fatherName: e.target.value })}
                  placeholder="Father full name"
                  className="h-10 w-full rounded-lg border hairline bg-[#f8f9fb] px-3 text-[14px] text-[#1c1917] outline-none focus:border-[#fafafa]/40"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-[#1c1917]">
                  Father mobile number
                </label>
                <input
                  required
                  type="tel"
                  pattern="[0-9]{10,15}"
                  value={form.fatherMobileNumber}
                  onChange={(e) => setForm({ ...form, fatherMobileNumber: e.target.value })}
                  placeholder="10-digit number"
                  className="tabular h-10 w-full rounded-lg border hairline bg-[#f8f9fb] px-3 text-[14px] text-[#1c1917] outline-none focus:border-[#fafafa]/40"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 pt-1 sm:grid-cols-2">
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-[#c08497]/35 bg-[#f8f9fb] p-5 text-center hover:border-[#1c1917]/40">
                <Upload size={18} strokeWidth={1.5} className="text-[#52525b]" />
                <span className="mt-2 text-[13px] font-medium text-[#1c1917]">
                  Aadhaar front photo
                </span>
                <span className="mt-1 max-w-full truncate text-[12px] text-[#71717a]">
                  {aadhaarFront ? aadhaarFront.name : 'JPG, PNG or WebP (max 5 MB)'}
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => setAadhaarFront(e.target.files?.[0] || null)}
                />
              </label>

              <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-[#c08497]/35 bg-[#f8f9fb] p-5 text-center hover:border-[#1c1917]/40">
                <Upload size={18} strokeWidth={1.5} className="text-[#52525b]" />
                <span className="mt-2 text-[13px] font-medium text-[#1c1917]">
                  Aadhaar back photo
                </span>
                <span className="mt-1 max-w-full truncate text-[12px] text-[#71717a]">
                  {aadhaarBack ? aadhaarBack.name : 'JPG, PNG or WebP (max 5 MB)'}
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => setAadhaarBack(e.target.files?.[0] || null)}
                />
              </label>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="transition-surface mt-2 h-11 w-full rounded-lg bg-[#0d9488] text-[14px] font-medium text-white hover:bg-[#0f766e] disabled:opacity-50"
            >
              {submitting ? 'Submitting details...' : 'Submit application'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
