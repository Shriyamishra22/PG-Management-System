import { useEffect, useState } from 'react';
import { Plus, Search, ShieldOff, ShieldCheck, RefreshCw, X } from 'lucide-react';
import api from '../services/api';

export default function AdminsPage() {
  const [admins, setAdmins] = useState([]);
  const [plans, setPlans] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [renewTarget, setRenewTarget] = useState(null);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    name: '',
    mobileNumber: '',
    email: '',
    password: '',
    address: '',
    planId: '',
    customDays: ''
  });

  const [renewForm, setRenewForm] = useState({
    planId: '',
    customDays: '',
    paymentReference: ''
  });

  async function fetchData(q = search) {
    setLoading(true);
    try {
      const [adminsRes, plansRes] = await Promise.all([
        api.get('/super-admin/admins', { params: q ? { search: q } : {} }),
        api.get('/super-admin/plans')
      ]);
      setAdmins(adminsRes.data.admins);
      setPlans(plansRes.data.plans);
      if (plansRes.data.plans.length > 0 && !form.planId) {
        setForm((prev) => ({ ...prev, planId: plansRes.data.plans[0]._id }));
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchData('');
  }, []);

  async function handleCreateAdmin(e) {
    e.preventDefault();
    setError('');
    try {
      await api.post('/super-admin/admins', {
        ...form,
        customDays: form.customDays ? Number(form.customDays) : undefined
      });
      setShowCreate(false);
      setForm({
        name: '',
        mobileNumber: '',
        email: '',
        password: '',
        address: '',
        planId: plans[0]?._id || '',
        customDays: ''
      });
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create operator');
    }
  }

  async function handleToggleBlock(admin) {
    const nextBlocked = !admin.isBlocked;
    const blockReason = nextBlocked
      ? window.prompt('Reason for blocking this operator:', 'Subscription or policy review')
      : '';
    if (nextBlocked && blockReason === null) return;
    await api.patch(`/super-admin/admins/${admin._id}/block`, {
      isBlocked: nextBlocked,
      blockReason
    });
    fetchData();
  }

  async function handleRenewSubmit(e) {
    e.preventDefault();
    if (!renewTarget) return;
    await api.post(`/super-admin/admins/${renewTarget._id}/renew`, {
      planId: renewForm.planId,
      customDays: renewForm.customDays ? Number(renewForm.customDays) : undefined,
      paymentReference: renewForm.paymentReference
    });
    setRenewTarget(null);
    fetchData();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-semibold leading-tight text-[#1c1917]">PG operators</h1>
          <p className="mt-0.5 text-[13px] text-[#7a6b73]">
            Create admin accounts, control access status, and manage subscription validity
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setError('');
            setShowCreate(true);
          }}
          className="transition-surface inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0d9488] px-4 text-[13px] font-medium text-white hover:bg-[#0f766e]"
        >
          <Plus size={15} strokeWidth={1.5} />
          <span>Create operator</span>
        </button>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative w-full max-w-sm">
          <Search
            size={16}
            strokeWidth={1.5}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#7a6b73]"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              fetchData(e.target.value);
            }}
            placeholder="Search"
            className="h-9 w-full rounded-lg border hairline glass-card pl-9 pr-3 text-[14px] text-[#1c1917] outline-none focus:border-[#fafafa]/40"
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border hairline glass-card">
        {/* Mobile Cards */}
        <div className="divide-y divide-[#c08497]/15 md:hidden">
          {loading ? (
            <div className="px-5 py-8 text-center text-[13px] text-[#7a6b73]">
              Loading operators...
            </div>
          ) : admins.length === 0 ? (
            <div className="px-5 py-8 text-center text-[13px] text-[#7a6b73]">
              No matching operators found
            </div>
          ) : (
            admins.map((admin) => (
              <div key={admin._id} className="space-y-3 px-5 py-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="truncate font-medium text-[#1c1917]">{admin.name}</div>
                    <div className="tabular text-[12px] text-[#574c53]">
                      {admin.mobileNumber} · {admin.pgCount} PGs
                    </div>
                  </div>
                  {admin.isBlocked ? (
                    <span className="shrink-0 rounded-md bg-[#ef4444]/15 px-2 py-0.5 text-[12px] text-[#be123c]">
                      Blocked
                    </span>
                  ) : admin.isExpired ? (
                    <span className="shrink-0 rounded-md bg-[#f59e0b]/15 px-2 py-0.5 text-[12px] text-[#b45309]">
                      Expired
                    </span>
                  ) : (
                    <span className="shrink-0 rounded-md bg-[#22c55e]/15 px-2 py-0.5 text-[12px] text-[#15803d]">
                      Active
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between text-[12px] text-[#574c53]">
                  <span>{admin.currentPlanId?.name || 'Custom'}</span>
                  <span className="tabular">
                    {admin.isExpired ? 'Expired' : `${admin.daysRemaining}d left`} ·{' '}
                    {new Date(admin.subscriptionEndDate).toLocaleDateString('en-IN')}
                  </span>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setRenewTarget(admin);
                      setRenewForm({
                        planId: admin.currentPlanId?._id || plans[0]?._id || '',
                        customDays: '',
                        paymentReference: ''
                      });
                    }}
                    className="inline-flex h-8 flex-1 items-center justify-center gap-1 rounded-lg border hairline bg-white/85 text-[12px] font-medium text-[#1c1917]"
                  >
                    <RefreshCw size={13} strokeWidth={1.5} />
                    <span>Renew</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleBlock(admin)}
                    className={`inline-flex h-8 flex-1 items-center justify-center gap-1 rounded-lg border text-[12px] font-medium ${
                      admin.isBlocked
                        ? 'border-[#22c55e]/30 bg-[#22c55e]/10 text-[#15803d]'
                        : 'border-[#ef4444]/30 bg-[#ef4444]/10 text-[#be123c]'
                    }`}
                  >
                    {admin.isBlocked ? 'Unblock' : 'Block'}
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
              <tr className="border-b hairline text-[12px] text-[#7a6b73]">
                <th className="px-6 py-3 font-medium">Operator</th>
                <th className="px-6 py-3 font-medium">Mobile login</th>
                <th className="px-6 py-3 font-medium">PGs</th>
                <th className="px-6 py-3 font-medium">Plan</th>
                <th className="px-6 py-3 font-medium">Validity</th>
                <th className="px-6 py-3 font-medium">Status</th>
                <th className="px-6 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#c08497]/15 text-[14px]">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-[#7a6b73]">
                    Loading operators...
                  </td>
                </tr>
              ) : admins.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-[#7a6b73]">
                    No matching operators found
                  </td>
                </tr>
              ) : (
                admins.map((admin) => (
                  <tr key={admin._id} className="hover:bg-white/85">
                    <td className="px-6 py-4">
                      <div className="font-medium text-[#1c1917]">{admin.name}</div>
                      <div className="text-[12px] text-[#7a6b73]">{admin.email}</div>
                    </td>
                    <td className="tabular px-6 py-4 text-[#1c1917]">{admin.mobileNumber}</td>
                    <td className="tabular px-6 py-4 text-[#574c53]">{admin.pgCount}</td>
                    <td className="px-6 py-4 text-[#574c53]">
                      {admin.currentPlanId?.name || 'Custom'}
                    </td>
                    <td className="px-6 py-4">
                      <div className="tabular text-[13px] text-[#1c1917]">
                        {new Date(admin.subscriptionEndDate).toLocaleDateString('en-IN')}
                      </div>
                      <div className="tabular text-[12px] text-[#7a6b73]">
                        {admin.isExpired ? 'Expired' : `${admin.daysRemaining} days left`}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {admin.isBlocked ? (
                        <span className="inline-flex items-center gap-1.5 rounded-md bg-[#ef4444]/15 px-2 py-0.5 text-[12px] text-[#be123c]">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#be123c]" />
                          Blocked
                        </span>
                      ) : admin.isExpired ? (
                        <span className="inline-flex items-center gap-1.5 rounded-md bg-[#f59e0b]/15 px-2 py-0.5 text-[12px] text-[#b45309]">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#b45309]" />
                          Expired
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-md bg-[#22c55e]/15 px-2 py-0.5 text-[12px] text-[#15803d]">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#15803d]" />
                          Active
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setRenewTarget(admin);
                            setRenewForm({
                              planId: admin.currentPlanId?._id || plans[0]?._id || '',
                              customDays: '',
                              paymentReference: ''
                            });
                          }}
                          className="transition-surface inline-flex h-8 items-center gap-1 rounded-md border hairline bg-white/85 px-2.5 text-[12px] font-medium text-[#1c1917] hover:bg-[#f0fdfa]"
                        >
                          <RefreshCw size={13} strokeWidth={1.5} />
                          <span>Renew</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleBlock(admin)}
                          className={`transition-surface inline-flex h-8 items-center gap-1 rounded-md border px-2.5 text-[12px] font-medium ${
                            admin.isBlocked
                              ? 'border-[#22c55e]/30 bg-[#22c55e]/10 text-[#15803d]'
                              : 'border-[#ef4444]/30 bg-[#ef4444]/10 text-[#be123c]'
                          }`}
                        >
                          {admin.isBlocked ? (
                            <>
                              <ShieldCheck size={13} strokeWidth={1.5} />
                              <span>Unblock</span>
                            </>
                          ) : (
                            <>
                              <ShieldOff size={13} strokeWidth={1.5} />
                              <span>Block</span>
                            </>
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="flex max-h-[90vh] w-full max-w-lg flex-col rounded-2xl border hairline glass-card shadow-xl">
            <div className="flex items-center justify-between border-b hairline px-6 py-4">
              <h2 className="text-[18px] font-medium text-[#1c1917]">Create PG operator</h2>
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="rounded-md p-1 text-[#574c53] hover:bg-[#f0fdfa]"
              >
                <X size={16} strokeWidth={1.5} />
              </button>
            </div>

            <form onSubmit={handleCreateAdmin} className="space-y-4 overflow-y-auto p-6">
              {error && (
                <div className="rounded-lg border border-[#ef4444]/30 bg-[#ef4444]/10 px-3 py-2 text-[13px] text-[#be123c]">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[13px] font-medium text-[#1c1917]">Full name</label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="h-9 w-full rounded-lg border hairline bg-white/85 px-3 text-[14px] text-[#1c1917] outline-none focus:border-[#fafafa]/40"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[13px] font-medium text-[#1c1917]">
                    Mobile number (Login ID)
                  </label>
                  <input
                    required
                    value={form.mobileNumber}
                    onChange={(e) => setForm({ ...form, mobileNumber: e.target.value })}
                    className="tabular h-9 w-full rounded-lg border hairline bg-white/85 px-3 text-[14px] text-[#1c1917] outline-none focus:border-[#0d9488]/40"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[13px] font-medium text-[#1c1917]">Email address</label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="h-9 w-full rounded-lg border hairline bg-white/85 px-3 text-[14px] text-[#1c1917] outline-none focus:border-[#fafafa]/40"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[13px] font-medium text-[#1c1917]">Initial password</label>
                  <input
                    type="password"
                    required
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    className="h-9 w-full rounded-lg border hairline bg-white/85 px-3 text-[14px] text-[#1c1917] outline-none focus:border-[#fafafa]/40"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[13px] font-medium text-[#1c1917]">Business address</label>
                <input
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  className="h-9 w-full rounded-lg border hairline bg-white/85 px-3 text-[14px] text-[#1c1917] outline-none focus:border-[#fafafa]/40"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[13px] font-medium text-[#1c1917]">Subscription plan</label>
                  <select
                    required
                    value={form.planId}
                    onChange={(e) => setForm({ ...form, planId: e.target.value })}
                    className="h-9 w-full rounded-lg border hairline bg-white/85 px-3 text-[14px] text-[#1c1917] outline-none focus:border-[#fafafa]/40"
                  >
                    {plans.map((p) => (
                      <option key={p._id} value={p._id}>
                        {p.name} ({p.durationInDays}d — ₹{p.price})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[13px] font-medium text-[#1c1917]">
                    Custom validity days (optional)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={form.customDays}
                    onChange={(e) => setForm({ ...form, customDays: e.target.value })}
                    placeholder="Override plan days"
                    className="tabular h-9 w-full rounded-lg border hairline bg-white/85 px-3 text-[14px] text-[#1c1917] outline-none focus:border-[#fafafa]/40"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreate(false)}
                  className="h-9 rounded-lg border hairline px-4 text-[14px] text-[#574c53]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-9 rounded-lg bg-[#0d9488] px-4 text-[14px] font-medium text-white hover:bg-[#0f766e]"
                >
                  Create operator
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {renewTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md rounded-2xl border hairline glass-card p-6 shadow-xl">
            <div className="flex items-center justify-between border-b hairline pb-4">
              <h2 className="text-[18px] font-medium text-[#1c1917]">
                Renew plan — {renewTarget.name}
              </h2>
              <button
                type="button"
                onClick={() => setRenewTarget(null)}
                className="rounded-md p-1 text-[#574c53] hover:bg-[#f0fdfa]"
              >
                <X size={16} strokeWidth={1.5} />
              </button>
            </div>

            <form onSubmit={handleRenewSubmit} className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-[13px] font-medium text-[#1c1917]">Select plan</label>
                <select
                  required
                  value={renewForm.planId}
                  onChange={(e) => setRenewForm({ ...renewForm, planId: e.target.value })}
                  className="h-9 w-full rounded-lg border hairline bg-white/85 px-3 text-[14px] text-[#1c1917] outline-none"
                >
                  {plans.map((p) => (
                    <option key={p._id} value={p._id}>
                      {p.name} ({p.durationInDays}d — ₹{p.price})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[13px] font-medium text-[#1c1917]">
                  Custom days override (optional)
                </label>
                <input
                  type="number"
                  min={1}
                  value={renewForm.customDays}
                  onChange={(e) => setRenewForm({ ...renewForm, customDays: e.target.value })}
                  className="tabular h-9 w-full rounded-lg border hairline bg-white/85 px-3 text-[14px] text-[#1c1917] outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-[13px] font-medium text-[#1c1917]">
                  Payment reference (optional)
                </label>
                <input
                  value={renewForm.paymentReference}
                  onChange={(e) => setRenewForm({ ...renewForm, paymentReference: e.target.value })}
                  placeholder="UTR / Cash receipt"
                  className="h-9 w-full rounded-lg border hairline bg-white/85 px-3 text-[14px] text-[#1c1917] outline-none"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setRenewTarget(null)}
                  className="h-9 rounded-lg border hairline px-4 text-[14px] text-[#574c53]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-9 rounded-lg bg-[#0d9488] px-4 text-[14px] font-medium text-white hover:bg-[#0f766e]"
                >
                  Apply renewal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
