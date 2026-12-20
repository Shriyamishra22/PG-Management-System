import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, ShieldAlert, Building2, IndianRupee, Plus, CreditCard, ChevronRight } from 'lucide-react';
import api from '../services/api';
import {
  DonutStatusChart,
  SmoothLineChart,
  RevenueBarChart,
  SplitProgressCard
} from '../components/Charts';

function formatCurrency(val) {
  return `₹${Number(val || 0).toLocaleString('en-IN')}`;
}

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/super-admin/dashboard/stats')
      .then((res) => setData(res.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="py-12 text-[14px] text-[#7a6b73]">Loading platform dashboard...</div>;
  }

  const stats = data?.stats || {};
  const recentAdmins = data?.recentAdmins || [];
  const monthlyChart = data?.monthlyChart || [];

  const tintedCards = [
    {
      label: 'Active operators',
      value: stats.activeAdmins ?? 0,
      meta: `${stats.totalAdmins ?? 0} total registered`,
      icon: Users,
      cardClass: 'border-[#f3d9be] bg-[#fdf0e2]/85',
      iconClass: 'bg-white/80 text-[#b45309]',
      valueClass: 'text-[#1c1917]'
    },
    {
      label: 'Managed PGs',
      value: stats.totalPGs ?? 0,
      meta: `${stats.activeTenants ?? 0} active tenants`,
      icon: Building2,
      cardClass: 'border-[#cce7d6] bg-[#edf7f1]/85',
      iconClass: 'bg-white/80 text-[#15803d]',
      valueClass: 'text-[#1c1917]'
    },
    {
      label: 'Blocked or expired',
      value: (stats.blockedAdmins ?? 0) + (stats.expiredAdmins ?? 0),
      meta: `${stats.blockedAdmins ?? 0} blocked, ${stats.expiredAdmins ?? 0} expired`,
      icon: ShieldAlert,
      cardClass: 'border-[#f0cddb] bg-[#fbeaf0]/85',
      iconClass: 'bg-white/80 text-[#be123c]',
      valueClass: 'text-[#1c1917]'
    },
    {
      label: 'Subscription revenue',
      value: formatCurrency(stats.subscriptionRevenue),
      meta: 'Cumulative plan billing',
      icon: IndianRupee,
      cardClass: 'border-[#e0d0f0] bg-[#f3ecfa]/85',
      iconClass: 'bg-white/80 text-[#7e22ce]',
      valueClass: 'text-[#1c1917]'
    }
  ];

  const operatorSegments = [
    { label: 'Active', value: stats.activeAdmins ?? 0, color: '#1c1917' },
    { label: 'Expired', value: stats.expiredAdmins ?? 0, color: '#c08497' },
    { label: 'Blocked', value: stats.blockedAdmins ?? 0, color: '#e8c5d8' }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-semibold leading-tight text-[#1c1917]">
            Platform Management
          </h1>
          <p className="mt-0.5 text-[13px] text-[#574c53]">
            Operator accounts, subscription validity, and PG ecosystem metrics
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/admins"
            className="transition-surface inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#0d9488] px-4 text-[13px] font-medium text-white hover:bg-[#0f766e]"
          >
            <Plus size={15} strokeWidth={1.5} />
            <span>Add New</span>
          </Link>
          <Link
            to="/plans"
            className="transition-surface inline-flex h-9 items-center gap-1.5 rounded-xl border hairline bg-white/80 px-3.5 text-[13px] font-medium text-[#1c1917] hover:bg-white"
          >
            <CreditCard size={15} strokeWidth={1.5} className="text-[#574c53]" />
            <span>Plans</span>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {tintedCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className={`rounded-2xl border p-5 backdrop-blur-sm ${card.cardClass}`}>
              <div className="flex items-start justify-between">
                <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${card.iconClass}`}>
                  <Icon size={17} strokeWidth={1.5} />
                </span>
              </div>
              <div className="mt-4 text-[12px] text-[#574c53]">{card.label}</div>
              <div className={`tabular mt-1 text-[26px] font-semibold leading-none ${card.valueClass}`}>
                {card.value}
              </div>
              <div className="mt-2.5 text-[11px] text-[#7a6b73]">{card.meta}</div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="glass-card rounded-2xl border hairline p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-[15px] font-medium text-[#1c1917]">Operator Status</h2>
            <Link to="/admins" className="text-[12px] text-[#574c53] hover:text-[#1c1917]">
              View all
            </Link>
          </div>
          <DonutStatusChart
            segments={operatorSegments}
            centerLabel="Operators"
            centerValue={stats.totalAdmins ?? 0}
            footerValue={formatCurrency(stats.subscriptionRevenue)}
            footerLabel="Total Plan Revenue"
          />
        </div>

        <div className="glass-card rounded-2xl border hairline p-5 sm:p-6 lg:col-span-2">
          <div className="mb-4 flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="text-[15px] font-medium text-[#1c1917]">Subscription Overview</h2>
              <div className="mt-2 flex flex-wrap gap-6">
                <div>
                  <div className="text-[11px] text-[#7a6b73]">Total PGs</div>
                  <div className="tabular text-[20px] font-semibold text-[#1c1917]">
                    {stats.totalPGs ?? 0}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-[#7a6b73]">Active Tenants</div>
                  <div className="tabular text-[20px] font-semibold text-[#1c1917]">
                    {stats.activeTenants ?? 0}
                  </div>
                </div>
              </div>
            </div>
            <span className="rounded-lg border hairline bg-white/80 px-3 py-1 text-[12px] text-[#574c53]">
              Last 6 months
            </span>
          </div>

          <SmoothLineChart
            data={monthlyChart}
            primaryKey="revenue"
            formatValue={(v) => `₹${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="glass-card rounded-2xl border hairline p-5 sm:p-6">
          <h2 className="mb-4 text-[15px] font-medium text-[#1c1917]">Recent operators</h2>
          <div className="space-y-3.5">
            {recentAdmins.length === 0 ? (
              <div className="py-6 text-center text-[13px] text-[#7a6b73]">
                No PG operators created yet
              </div>
            ) : (
              recentAdmins.slice(0, 4).map((a) => (
                <div key={a._id} className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#f0fdfa] text-[11px] font-medium text-[#1c1917]">
                      {a.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <div className="truncate text-[13px] font-medium text-[#1c1917]">{a.name}</div>
                      <div className="truncate text-[11px] text-[#7a6b73]">
                        {a.currentPlanId?.name || 'Plan'} · {a.mobileNumber}
                      </div>
                    </div>
                  </div>
                  <span className="tabular shrink-0 text-[11px] text-[#7a6b73]">
                    {new Date(a.createdAt).toLocaleDateString('en-IN')}
                  </span>
                </div>
              ))
            )}
          </div>
          <Link
            to="/admins"
            className="transition-surface mt-5 flex h-9 w-full items-center justify-center gap-1 rounded-xl border hairline bg-white/80 text-[13px] text-[#1c1917] hover:bg-white"
          >
            <span>View all</span>
            <ChevronRight size={14} strokeWidth={1.5} />
          </Link>
        </div>

        <div className="glass-card rounded-2xl border hairline p-5 sm:p-6">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-[15px] font-medium text-[#1c1917]">Revenue Stat</h2>
            <span className="rounded-md border hairline bg-white/80 px-2.5 py-0.5 text-[11px] text-[#574c53]">
              Monthly
            </span>
          </div>
          <div className="tabular mb-3 text-[24px] font-semibold text-[#1c1917]">
            {formatCurrency(stats.subscriptionRevenue)}
          </div>
          <RevenueBarChart
            data={monthlyChart}
            valueKey="revenue"
            formatValue={(v) => `${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`}
          />
        </div>

        <div className="glass-card flex flex-col justify-between rounded-2xl border hairline p-5 sm:p-6">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="text-[15px] font-medium text-[#1c1917]">Account Health</h2>
              <span className="text-[12px] text-[#7a6b73]">Live</span>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="tabular text-[26px] font-semibold text-[#1c1917]">
                {stats.totalAdmins ?? 0}
              </span>
              <span className="text-[12px] text-[#7a6b73]">Total Operators</span>
            </div>
          </div>

          <div className="my-5">
            <SplitProgressCard
              leftLabel="Active Accounts"
              leftValue={stats.activeAdmins ?? 0}
              leftAmount={stats.activeAdmins ?? 0}
              rightLabel="Expired / Blocked"
              rightValue={(stats.expiredAdmins ?? 0) + (stats.blockedAdmins ?? 0)}
              rightAmount={(stats.expiredAdmins ?? 0) + (stats.blockedAdmins ?? 0)}
            />
          </div>

          <div className="rounded-xl border hairline bg-white/75 px-3.5 py-2.5 text-[12px] text-[#574c53]">
            Expired accounts automatically pause PG and tenant writes until renewed.
          </div>
        </div>
      </div>
    </div>
  );
}
