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
                    className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[12px] ${vacant > 0
                        ? 'bg-[#22c55e]/15 text-[#15803d]'
                        : 'bg-[#f0fdfa] text-[#52525b]'
                      }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${vacant > 0 ? 'bg-[#15803d]' : 'bg-[#71717a]'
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
                  className={`flex-1 rounded-md py-1.5 text-[13px] font-medium ${form.mode === 'single' ? 'bg-[#f0fdfa] text-[#1c1917]' : 'text-[#52525b]'
                    }`}
                >
                  Single room
                </button>
                <button
                  type="button"
                  onClick={() => setForm({ ...form, mode: 'bulk' })}
                  className={`flex-1 rounded-md py-1.5 text-[13px] font-medium ${form.mode === 'bulk' ? 'bg-[#f0fdfa] text-[#1c1917]' : 'text-[#52525b]'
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
                        className={`rounded-lg border px-3 py-1 text-[12px] font-medium transition-surface ${selected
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
