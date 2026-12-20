import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  User,
  Lock,
  SlidersHorizontal,
  CreditCard,
  LogOut,
  ChevronRight,
  X
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function ProfilePage() {
  const { admin, refreshProfile, logout } = useAuth();
  const navigate = useNavigate();
  const [showEdit, setShowEdit] = useState(false);
  const [form, setForm] = useState({
    name: '',
    mobileNumber: '',
    email: '',
    address: '',
    currentPassword: '',
    newPassword: ''
  });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/admin/profile').then(({ data }) => {
      setForm((prev) => ({
        ...prev,
        name: data.admin.name,
        mobileNumber: data.admin.mobileNumber,
        email: data.admin.email,
        address: data.admin.address || ''
      }));
    });
  }, []);

  async function handleSave(e) {
    e.preventDefault();
    setMessage('');
    setError('');
    try {
      await api.patch('/admin/profile', {
        name: form.name,
        address: form.address,
        ...(form.newPassword
          ? { currentPassword: form.currentPassword, newPassword: form.newPassword }
          : {})
      });
      setForm((prev) => ({ ...prev, currentPassword: '', newPassword: '' }));
      await refreshProfile();
      setMessage('Profile updated');
      setTimeout(() => setShowEdit(false), 800);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to update profile');
    }
  }

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <div className="space-y-5">
      <h1 className="text-[20px] font-bold text-[#1c1917]">Profile</h1>

      {/* Centered Avatar Header */}
      <div className="app-card flex flex-col items-center rounded-2xl p-6 text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#f0fdfa] text-[24px] font-bold text-[#0d9488] ring-4 ring-[#99f6e4]/40">
          {(admin?.name || 'PG').slice(0, 2).toUpperCase()}
        </div>
        <div className="mt-3 text-[18px] font-bold text-[#1c1917]">{admin?.name}</div>
        <div className="tabular text-[13px] text-[#71717a]">{admin?.mobileNumber}</div>
        <div className="text-[12px] text-[#71717a]">{admin?.email}</div>
      </div>

      {/* Menu List */}
      <div className="app-card divide-y divide-[#eceef2] overflow-hidden rounded-2xl">
        <button
          type="button"
          onClick={() => {
            setMessage('');
            setError('');
            setShowEdit(true);
          }}
          className="flex w-full items-center justify-between px-4 py-3.5 text-left hover:bg-[#f8f9fb]"
        >
          <span className="flex items-center gap-3 text-[14px] font-medium text-[#1c1917]">
            <User size={18} className="text-[#52525b]" />
            <span>My Profile &amp; Address</span>
          </span>
          <ChevronRight size={16} className="text-[#a1a1aa]" />
        </button>

        <button
          type="button"
          onClick={() => {
            setMessage('');
            setError('');
            setShowEdit(true);
          }}
          className="flex w-full items-center justify-between px-4 py-3.5 text-left hover:bg-[#f8f9fb]"
        >
          <span className="flex items-center gap-3 text-[14px] font-medium text-[#1c1917]">
            <Lock size={18} className="text-[#52525b]" />
            <span>Change Password</span>
          </span>
          <ChevronRight size={16} className="text-[#a1a1aa]" />
        </button>

        <Link
          to="/masters"
          className="flex w-full items-center justify-between px-4 py-3.5 hover:bg-[#f8f9fb]"
        >
          <span className="flex items-center gap-3 text-[14px] font-medium text-[#1c1917]">
            <SlidersHorizontal size={18} className="text-[#52525b]" />
            <span>Room Types &amp; Facilities</span>
          </span>
          <ChevronRight size={16} className="text-[#a1a1aa]" />
        </Link>

        <Link
          to="/subscription"
          className="flex w-full items-center justify-between px-4 py-3.5 hover:bg-[#f8f9fb]"
        >
          <span className="flex items-center gap-3 text-[14px] font-medium text-[#1c1917]">
            <CreditCard size={18} className="text-[#52525b]" />
            <span>Subscription</span>
          </span>
          <ChevronRight size={16} className="text-[#a1a1aa]" />
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center justify-between px-4 py-3.5 text-left hover:bg-[#fef2f2]"
        >
          <span className="flex items-center gap-3 text-[14px] font-medium text-[#dc2626]">
            <LogOut size={18} />
            <span>Logout</span>
          </span>
          <ChevronRight size={16} className="text-[#fca5a5]" />
        </button>
      </div>

      {showEdit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-[410px] rounded-2xl border hairline bg-white p-5 shadow-2xl">
            <div className="flex items-center justify-between border-b hairline pb-3">
              <h2 className="text-[17px] font-semibold text-[#1c1917]">Edit Profile</h2>
              <button
                type="button"
                onClick={() => setShowEdit(false)}
                className="rounded-md p-1 text-[#71717a]"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-4 space-y-3.5">
              {message && (
                <div className="rounded-lg bg-[#f0fdf4] px-3 py-2 text-[12px] text-[#16a34a]">
                  {message}
                </div>
              )}
              {error && (
                <div className="rounded-lg bg-[#fef2f2] px-3 py-2 text-[12px] text-[#dc2626]">
                  {error}
                </div>
              )}

              <div>
                <label className="mb-1 block text-[12px] font-medium text-[#1c1917]">
                  Full Name
                </label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="h-10 w-full rounded-xl border hairline bg-[#f8f9fb] px-3 text-[13px] outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-[12px] font-medium text-[#1c1917]">
                  Address
                </label>
                <input
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  className="h-10 w-full rounded-xl border hairline bg-[#f8f9fb] px-3 text-[13px] outline-none"
                />
              </div>

              <div className="border-t hairline pt-3">
                <div className="mb-2 text-[12px] font-medium text-[#71717a]">
                  Change Password (optional)
                </div>
                <div className="space-y-2.5">
                  <input
                    type="password"
                    placeholder="Current password"
                    value={form.currentPassword}
                    onChange={(e) => setForm({ ...form, currentPassword: e.target.value })}
                    className="h-10 w-full rounded-xl border hairline bg-[#f8f9fb] px-3 text-[13px] outline-none"
                  />
                  <input
                    type="password"
                    placeholder="New password"
                    value={form.newPassword}
                    onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
                    className="h-10 w-full rounded-xl border hairline bg-[#f8f9fb] px-3 text-[13px] outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="h-10 w-full rounded-xl bg-[#0d9488] text-[14px] font-semibold text-white hover:bg-[#0f766e]"
              >
                Save Changes
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
