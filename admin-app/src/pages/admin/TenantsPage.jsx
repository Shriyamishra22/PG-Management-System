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
