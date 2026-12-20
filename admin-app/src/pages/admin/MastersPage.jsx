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
