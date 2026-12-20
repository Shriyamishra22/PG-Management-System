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
