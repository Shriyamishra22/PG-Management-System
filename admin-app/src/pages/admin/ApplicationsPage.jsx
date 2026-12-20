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
