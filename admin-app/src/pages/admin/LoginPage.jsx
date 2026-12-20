import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Phone, Lock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import StayLedgerLogo from '../../components/StayLedgerLogo';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [mobileNumber, setMobileNumber] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState(() => localStorage.getItem('admin_blocked_reason') || '');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const admin = await login(mobileNumber, password);
      if (admin.subscriptionStatus === 'EXPIRED') {
        navigate('/subscription');
      } else {
        navigate('/');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to sign in');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen justify-center bg-[#eef0f4]">
      <div className="relative flex min-h-screen w-full max-w-[440px] flex-col justify-center overflow-hidden bg-white px-6 py-10 shadow-xl">
        {/* Top-right decorative indigo-violet corner wave */}
        <svg
          viewBox="0 0 200 120"
          className="pointer-events-none absolute right-0 top-0 h-24 w-44"
          preserveAspectRatio="none"
        >
          <path d="M40 0 C 80 55, 140 65, 200 110 L 200 0 Z" fill="#0d9488" opacity="0.9" />
          <path d="M85 0 C 115 38, 155 48, 200 75 L 200 0 Z" fill="#0d9488" opacity="0.5" />
        </svg>

        <div className="mb-6 flex justify-center">
          <StayLedgerLogo size="md" />
        </div>

        <div className="mb-6 text-center">
          <h1 className="text-[22px] font-bold text-[#1e293b]">Welcome Back!</h1>
          <p className="mt-1 text-[13px] text-[#71717a]">Login to continue</p>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-[#ef4444]/30 bg-[#fef2f2] px-3.5 py-2.5 text-[13px] text-[#dc2626]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <Phone
              size={16}
              strokeWidth={1.75}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#71717a]"
            />
            <input
              type="tel"
              required
              value={mobileNumber}
              onChange={(e) => setMobileNumber(e.target.value)}
              placeholder="Mobile Number"
              className="tabular h-11 w-full rounded-xl border hairline bg-[#f8f9fb] pl-10 pr-3 text-[14px] text-[#1c1917] outline-none focus:border-[#0d9488] focus:bg-white"
            />
          </div>

          <div className="relative">
            <Lock
              size={16}
              strokeWidth={1.75}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#71717a]"
            />
            <input
              type={showPassword ? 'text' : 'password'}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="h-11 w-full rounded-xl border hairline bg-[#f8f9fb] pl-10 pr-10 text-[14px] text-[#1c1917] outline-none focus:border-[#0d9488] focus:bg-white"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#71717a] hover:text-[#1c1917]"
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>

          <div className="flex items-center justify-between text-[12px]">
            <label className="flex items-center gap-2 text-[#52525b]">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-4 w-4 rounded border-[#d4d4d8] accent-[#0d9488]"
              />
              <span>Remember Me</span>
            </label>
            <span className="text-[#71717a]">Contact operator for reset</span>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="transition-surface h-11 w-full rounded-xl bg-[#0d9488] text-[15px] font-semibold text-white shadow-sm hover:bg-[#0f766e] disabled:opacity-50"
          >
            {loading ? 'Signing in...' : 'Login'}
          </button>
        </form>
      </div>
    </div>
  );
}
