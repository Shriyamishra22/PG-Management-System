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
