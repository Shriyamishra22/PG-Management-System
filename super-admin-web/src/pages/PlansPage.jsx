import { useEffect, useState } from 'react';
import { Plus, X } from 'lucide-react';
import api from '../services/api';

const PLAN_TYPE_LABELS = {
  FREE_TRIAL: 'Free trial',
  WEEKLY: 'Weekly',
  MONTHLY: 'Monthly',
  YEARLY: 'Yearly',
  DAY_WISE: 'Day-wise'
};

const PLAN_DEFAULT_DAYS = {
  FREE_TRIAL: 7,
  WEEKLY: 7,
  MONTHLY: 30,
  YEARLY: 365,
  DAY_WISE: 1
};

export default function PlansPage() {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({
    name: '',
    planType: 'MONTHLY',
    durationInDays: 30,
    price: 999,
    description: ''
  });

  async function fetchPlans() {
    setLoading(true);
    try {
      const { data } = await api.get('/super-admin/plans');
      setPlans(data.plans);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchPlans();
  }, []);

  async function handleCreate(e) {
    e.preventDefault();
    await api.post('/super-admin/plans', {
      ...form,
      durationInDays: Number(form.durationInDays),
      price: Number(form.price)
    });
    setShowCreate(false);
    setForm({
      name: '',
      planType: 'MONTHLY',
      durationInDays: 30,
      price: 999,
      description: ''
    });
    fetchPlans();
  }

  async function toggleActive(plan) {
    await api.patch(`/super-admin/plans/${plan._id}`, { isActive: !plan.isActive });
    fetchPlans();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-semibold leading-tight text-[#1c1917]">
            Subscription plans
          </h1>
          <p className="mt-0.5 text-[13px] text-[#574c53]">
            Define trial, weekly, monthly, yearly, day-wise, and custom billing packages
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCreate(true)}
          className="transition-surface inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#0d9488] px-4 text-[13px] font-medium text-white hover:bg-[#0f766e]"
        >
          <Plus size={15} strokeWidth={1.5} />
          <span>New plan</span>
        </button>
      </div>

      {loading ? (
        <div className="py-12 text-[14px] text-[#7a6b73]">Loading plans...</div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {plans.map((plan) => (
            <div
              key={plan._id}
              className="flex flex-col justify-between rounded-2xl border hairline glass-card p-6"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md bg-[#f0fdfa] px-2 py-0.5 text-[12px] text-[#1c1917]">
                    {PLAN_TYPE_LABELS[plan.planType] || plan.planType}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 text-[12px] ${
                      plan.isActive ? 'text-[#15803d]' : 'text-[#7a6b73]'
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        plan.isActive ? 'bg-[#15803d]' : 'bg-[#71717a]'
                      }`}
                    />
                    {plan.isActive ? 'Active' : 'Archived'}
                  </span>
                </div>

                <h2 className="mt-4 text-[18px] font-medium text-[#1c1917]">{plan.name}</h2>
                <div className="mt-2 flex items-baseline gap-1.5">
                  <span className="tabular text-[28px] font-semibold leading-none text-[#1c1917]">
                    ₹{Number(plan.price).toLocaleString('en-IN')}
                  </span>
                  <span className="tabular text-[13px] text-[#7a6b73]">
                    / {plan.durationInDays} days
                  </span>
                </div>

                <p className="mt-3 text-[13px] text-[#574c53]">
                  {plan.description || 'Standard operator subscription'}
                </p>
              </div>

              <div className="mt-6 flex items-center justify-between border-t hairline pt-4 text-[12px] text-[#7a6b73]">
                <span className="tabular">{plan.durationInDays} days validity</span>
                <button
                  type="button"
                  onClick={() => toggleActive(plan)}
                  className="font-medium text-[#1c1917] hover:underline"
                >
                  {plan.isActive ? 'Disable' : 'Enable'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md rounded-2xl border hairline glass-card p-6 shadow-xl">
            <div className="flex items-center justify-between border-b hairline pb-4">
              <h2 className="text-[18px] font-medium text-[#1c1917]">Create subscription plan</h2>
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="rounded-md p-1 text-[#574c53] hover:bg-[#f0fdfa]"
              >
                <X size={16} strokeWidth={1.5} />
              </button>
            </div>

            <form onSubmit={handleCreate} className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-[13px] font-medium text-[#1c1917]">
                  Plan name
                </label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. 30-Day Standard"
                  className="h-9 w-full rounded-lg border hairline bg-white/85 px-3 text-[14px] text-[#1c1917] outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-[13px] font-medium text-[#1c1917]">
                    Plan type
                  </label>
                  <select
                    value={form.planType}
                    onChange={(e) => {
                      const nextType = e.target.value;
                      setForm({
                        ...form,
                        planType: nextType,
                        durationInDays: PLAN_DEFAULT_DAYS[nextType] ?? form.durationInDays
                      });
                    }}
                    className="h-9 w-full rounded-lg border hairline bg-white/85 px-3 text-[14px] text-[#1c1917] outline-none"
                  >
                    {Object.entries(PLAN_TYPE_LABELS).map(([val, label]) => (
                      <option key={val} value={val}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[13px] font-medium text-[#1c1917]">
                    Duration (days)
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={form.durationInDays}
                    onChange={(e) => setForm({ ...form, durationInDays: e.target.value })}
                    className="tabular h-9 w-full rounded-lg border hairline bg-white/85 px-3 text-[14px] text-[#1c1917] outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[13px] font-medium text-[#1c1917]">
                  Price (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  required
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  className="tabular h-9 w-full rounded-lg border hairline bg-white/85 px-3 text-[14px] text-[#1c1917] outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-[13px] font-medium text-[#1c1917]">
                  Description
                </label>
                <input
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Optional plan notes"
                  className="h-9 w-full rounded-lg border hairline bg-white/85 px-3 text-[14px] text-[#1c1917] outline-none"
                />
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
                  Create plan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
