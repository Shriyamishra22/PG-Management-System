import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('superadmin@pgplatform.com');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to sign in');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-5">
      <div className="glass-card w-full max-w-[400px] rounded-2xl border hairline p-7 sm:p-8">
        <div className="mb-6 flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#1c1917] text-white">
            <Building2 size={18} strokeWidth={1.5} />
          </div>
          <div>
            <div className="text-[16px] font-semibold leading-none text-[#1c1917]">StayLedger</div>
            <div className="mt-1 text-[12px] text-[#7a6b73]">Super Admin Portal</div>
          </div>
        </div>

        <h1 className="text-[22px] font-medium tracking-[-0.01em] text-[#1c1917]">
          Sign in to operator console
        </h1>
        <p className="mt-1.5 text-[13px] text-[#574c53]">
          Manage PG operator accounts and subscription plans
        </p>

        {error && (
          <div className="mt-4 rounded-lg border border-[#e11d48]/25 bg-[#e11d48]/10 px-3 py-2 text-[13px] text-[#be123c]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-[13px] font-medium text-[#1c1917]">
              Email address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="superadmin@pgplatform.com"
              className="h-10 w-full rounded-xl border hairline bg-white/85 px-3 text-[14px] text-[#1c1917] outline-none focus:border-[#1c1917]/40"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-[13px] font-medium text-[#1c1917]">Password</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="h-10 w-full rounded-xl border hairline bg-white/85 pl-3 pr-10 text-[14px] text-[#1c1917] outline-none focus:border-[#1c1917]/40"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#7a6b73] hover:text-[#1c1917]"
              >
                {showPassword ? (
                  <EyeOff size={16} strokeWidth={1.5} />
                ) : (
                  <Eye size={16} strokeWidth={1.5} />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="transition-surface h-10 w-full rounded-xl bg-[#1c1917] text-[14px] font-medium text-white hover:bg-[#332d29] disabled:opacity-50"
          >
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>
      </div>
    </div>
  );
}
