import axios from 'axios';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api' });

// Attach the JWT to every request.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('tw_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// An expired/invalid token anywhere (except the login form itself) logs the user out.
api.interceptors.response.use(
  (r) => r,
  (err) => {
    if (err.response?.status === 401 && !err.config.url.startsWith('/auth/login')) window.dispatchEvent(new Event('tw:unauthorized'));
    return Promise.reject(err);
  }
);

export const errMsg = (err) => err.response?.data?.message || (err.request ? 'Cannot reach the server. Check your connection.' : err.message) || 'Something went wrong';
export default api;
