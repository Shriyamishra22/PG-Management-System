import { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('admin_token'));
  const [admin, setAdmin] = useState(() => {
    const raw = localStorage.getItem('admin_user');
    return raw ? JSON.parse(raw) : null;
  });
  const [unreadCount, setUnreadCount] = useState(0);
  const [liveToast, setLiveToast] = useState(null);

  async function refreshProfile() {
    if (!localStorage.getItem('admin_token')) return;
    try {
      const { data } = await api.get('/admin/profile');
      localStorage.setItem('admin_user', JSON.stringify(data.admin));
      setAdmin(data.admin);
      if (data.admin.subscriptionStatus === 'ACTIVE') {
        const notifRes = await api.get('/admin/notifications');
        setUnreadCount(notifRes.data.unreadCount || 0);
      }
    } catch {
      // Handled by interceptor
    }
  }

  useEffect(() => {
    if (!token) return;
    refreshProfile();

    const socketUrl = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';
    const socket = io(socketUrl, { auth: { token } });

    socket.on('notification:new', (notif) => {
      setUnreadCount((c) => c + 1);
      setLiveToast(notif);
      setTimeout(() => setLiveToast(null), 6000);
    });

    return () => {
      socket.disconnect();
    };
  }, [token]);

  async function login(mobileNumber, password) {
    localStorage.removeItem('admin_blocked_reason');
    const { data } = await api.post('/admin/auth/login', { mobileNumber, password });
    localStorage.setItem('admin_token', data.token);
    localStorage.setItem('admin_user', JSON.stringify(data.admin));
    setToken(data.token);
    setAdmin(data.admin);
    return data.admin;
  }

  function logout() {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_user');
    setToken(null);
    setAdmin(null);
    setUnreadCount(0);
  }

  return (
    <AuthContext.Provider
      value={{
        token,
        admin,
        isAuthenticated: Boolean(token),
        isExpired: admin?.subscriptionStatus === 'EXPIRED',
        unreadCount,
        setUnreadCount,
        liveToast,
        setLiveToast,
        refreshProfile,
        login,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
