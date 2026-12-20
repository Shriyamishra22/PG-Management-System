import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
});

api.interceptors.request.use((config) => {
  if (!config.url?.startsWith('/public')) {
    const token = localStorage.getItem('admin_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const status = err.response?.status;
    const code = err.response?.data?.code;
    if (status === 401 && !err.config.url?.includes('/auth/login')) {
      localStorage.removeItem('admin_token');
      localStorage.removeItem('admin_user');
      window.location.href = '/login';
    }
    if (status === 403 && code === 'ACCOUNT_BLOCKED') {
      localStorage.setItem('admin_blocked_reason', err.response?.data?.message || 'Account blocked');
    }
    return Promise.reject(err);
  }
);

export default api;
