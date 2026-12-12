import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api from '../services/api.js';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(!!localStorage.getItem('tw_token'));

  const logout = useCallback(() => { localStorage.removeItem('tw_token'); setUser(null); }, []);

  // Restore the session on page load.
  useEffect(() => {
    if (!localStorage.getItem('tw_token')) return;
    api.get('/auth/me').then((r) => setUser(r.data.user)).catch(logout).finally(() => setLoading(false));
  }, [logout]);

  useEffect(() => {
    window.addEventListener('tw:unauthorized', logout);
    return () => window.removeEventListener('tw:unauthorized', logout);
  }, [logout]);

  const authenticate = async (path, payload) => {
    const { data } = await api.post(path, payload);
    localStorage.setItem('tw_token', data.token);
    setUser(data.user);
    return data.user;
  };

  return (
    <AuthContext.Provider value={{ user, setUser, loading, logout, login: (p) => authenticate('/auth/login', p), register: (p) => authenticate('/auth/register', p) }}>
      {children}
    </AuthContext.Provider>
  );
}
