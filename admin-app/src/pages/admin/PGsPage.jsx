import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Copy, Check, ExternalLink, X, Search, Building2, ChevronRight, QrCode } from 'lucide-react';
import api from '../../services/api';

export default function PGsPage() {
  const [pgs, setPgs] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [copiedId, setCopiedId] = useState('');
  const [qrPg, setQrPg] = useState(null);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    name: '',
    address: '',
    city: '',
    contactPhone: '',
    customSlug: ''
  });
  const [slugEdited, setSlugEdited] = useState(false);

  function toSlug(val) {
    return val
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');
  }

  async function fetchPGs() {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/pgs');
      setPgs(data.pgs);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchPGs();
  }, []);

  async function handleCreate(e) {
    e.preventDefault();
    setError('');
    try {
      await api.post('/admin/pgs', form);
      setShowCreate(false);
      setForm({ name: '', address: '', city: '', contactPhone: '', customSlug: '' });
      setSlugEdited(false);
      fetchPGs();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create PG property');
    }
  }

  function copyLink(pg) {
    navigator.clipboard.writeText(pg.publicFormUrl);
    setCopiedId(pg._id);
    setTimeout(() => setCopiedId(''), 2000);
  }

  async function downloadQr(pg) {
    try {
      const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=400x400&data=${encodeURIComponent(
        pg.publicFormUrl
      )}`;
      const res = await fetch(qrUrl);
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${pg.slug}-qr.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      window.open(
        `https://api.qrserver.com/v1/create-qr-code/?size=400x400&data=${encodeURIComponent(
          pg.publicFormUrl
        )}`,
        '_blank'
      );
    }
  }

  const filtered = pgs.filter((pg) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      pg.name.toLowerCase().includes(q) ||
      pg.address.toLowerCase().includes(q) ||
      pg.slug.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-[20px] font-bold text-[#1c1917]">PG Properties</h1>
        <button
          type="button"
          onClick={() => {
            setError('');
            setShowCreate(true);
          }}
          className="inline-flex h-9 items-center gap-1 rounded-xl bg-[#0d9488] px-3.5 text-[13px] font-semibold text-white hover:bg-[#0f766e]"
        >
          <Plus size={15} strokeWidth={2} />
          <span>Add PG</span>
        </button>
      </div>

      <div className="relative">
        <Search
          size={16}
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#71717a]"
        />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search PG..."
          className="h-10 w-full rounded-xl border hairline bg-white pl-10 pr-3 text-[13px] text-[#1c1917] outline-none focus:border-[#0d9488]"
        />
      </div>

      {loading ? (
        <div className="py-12 text-center text-[13px] text-[#71717a]">Loading properties...</div>
      ) : filtered.length === 0 ? (
        <div className="app-card rounded-2xl p-8 text-center text-[13px] text-[#71717a]">
          No PG properties found. Tap + Add PG to create one.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((pg) => (
            <div key={pg._id} className="app-card rounded-2xl p-3.5">
              <Link to={`/pgs/${pg._id}/rooms`} className="flex items-center gap-3">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-[#f0fdfa] text-[#0d9488]">
                  <Building2 size={26} strokeWidth={1.6} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[15px] font-semibold text-[#1c1917]">{pg.name}</div>
                  <div className="truncate text-[12px] text-[#71717a]">
                    {pg.address}
                    {pg.city ? `, ${pg.city}` : ''}
                  </div>
                  <div className="mt-1 flex items-center gap-2 text-[12px]">
                    <span className="tabular font-semibold text-[#0d9488]">
                      {pg.roomCount} Rooms
                    </span>
                    <span className="text-[#71717a]">·</span>
                    <span className="tabular text-[#52525b]">
                      {pg.occupiedBeds}/{pg.totalBeds} beds
                    </span>
                  </div>
                </div>
                <ChevronRight size={18} className="shrink-0 text-[#a1a1aa]" />
              </Link>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t hairline pt-2.5">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => copyLink(pg)}
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border hairline bg-[#f8f9fb] px-2.5 text-[11px] font-medium text-[#1c1917]"
                  >
                    {copiedId === pg._id ? (
                      <>
                        <Check size={13} className="text-[#16a34a]" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy size={13} />
                        <span>Copy /{pg.slug}</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setQrPg(pg)}
                    className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#99f6e4] bg-[#f0fdfa] px-2.5 text-[11px] font-medium text-[#0f766e]"
                  >
                    <QrCode size={13} />
                    <span>QR Code</span>
                  </button>
                </div>
                <Link
                  to={`/apply/${pg.slug}`}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border hairline bg-white px-2.5 text-[11px] font-medium text-[#52525b]"
                >
                  <span>Open form</span>
                  <ExternalLink size={12} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-[410px] rounded-2xl border hairline bg-white p-5 shadow-2xl">
            <div className="flex items-center justify-between border-b hairline pb-3">
              <h2 className="text-[17px] font-semibold text-[#1c1917]">Add PG</h2>
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="rounded-md p-1 text-[#71717a]"
              >
                <X size={16} />
              </button>
            </div>

            {error && (
              <div className="mt-3 rounded-lg border border-[#ef4444]/30 bg-[#fef2f2] px-3 py-2 text-[12px] text-[#dc2626]">
                {error}
              </div>
            )}

            <form onSubmit={handleCreate} className="mt-4 space-y-3.5">
              <div>
                <label className="mb-1 block text-[12px] font-medium text-[#1c1917]">
                  PG Name *
                </label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => {
                    const nextName = e.target.value;
                    setForm((prev) => ({
                      ...prev,
                      name: nextName,
                      customSlug: slugEdited ? prev.customSlug : toSlug(nextName)
                    }));
                  }}
                  placeholder="e.g. Simmi Sector C"
                  className="h-10 w-full rounded-xl border hairline bg-[#f8f9fb] px-3 text-[13px] outline-none focus:border-[#0d9488]"
                />
              </div>

              <div>
                <label className="mb-1 block text-[12px] font-medium text-[#1c1917]">
                  Address *
                </label>
                <input
                  required
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  placeholder="Enter full address"
                  className="h-10 w-full rounded-xl border hairline bg-[#f8f9fb] px-3 text-[13px] outline-none focus:border-[#0d9488]"
                />
              </div>

              <button
                type="submit"
                className="h-10 w-full rounded-xl bg-[#0d9488] text-[14px] font-semibold text-white hover:bg-[#0f766e]"
              >
                Add PG
              </button>
            </form>
          </div>
        </div>
      )}
      {qrPg && (
        <div
          onClick={() => setQrPg(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[340px] rounded-2xl border hairline bg-white p-5 text-center shadow-2xl"
          >
            <div className="flex items-center justify-between border-b hairline pb-3">
              <h2 className="text-[16px] font-semibold text-[#1c1917]">{qrPg.name} — QR</h2>
              <button
                type="button"
                onClick={() => setQrPg(null)}
                className="rounded-md p-1 text-[#71717a]"
              >
                <X size={16} />
              </button>
            </div>
            <p className="mt-3 text-[12px] text-[#52525b]">
              Scan this QR code to open the public admission form
            </p>
            <div className="mt-3 flex justify-center rounded-xl border hairline bg-[#f8f9fb] p-4">
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=260x260&data=${encodeURIComponent(
                  `${window.location.origin}/apply/${qrPg.slug}`
                )}`}
                alt={`QR for ${qrPg.name}`}
                className="h-52 w-52 rounded-lg object-contain"
              />
            </div>
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={() => downloadQr(qrPg)}
                className="h-9 flex-1 rounded-xl bg-[#0d9488] text-[13px] font-semibold text-white hover:bg-[#0f766e]"
              >
                Download QR
              </button>
              <button
                type="button"
                onClick={() => setQrPg(null)}
                className="h-9 rounded-xl border hairline bg-[#f8f9fb] px-4 text-[13px] font-medium text-[#1c1917]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
