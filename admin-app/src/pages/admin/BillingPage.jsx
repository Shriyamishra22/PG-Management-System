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
