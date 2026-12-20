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
