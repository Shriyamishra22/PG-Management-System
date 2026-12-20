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
