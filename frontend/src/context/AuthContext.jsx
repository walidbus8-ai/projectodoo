import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { setAuthToken } from '../lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setTokenState] = useState(() => localStorage.getItem('odoo_token'));
  const [loading, setLoading] = useState(true);

  const setToken = useCallback((newToken) => {
    setTokenState(newToken);
    if (newToken) {
      localStorage.setItem('odoo_token', newToken);
      setAuthToken(newToken);
    } else {
      localStorage.removeItem('odoo_token');
      setAuthToken(null);
    }
  }, []);

  useEffect(() => {
    const stored = localStorage.getItem('odoo_user');
    if (stored) {
      try {
        setUser(JSON.parse(stored));
      } catch (_) {}
    }
    if (token) setAuthToken(token);
    setLoading(false);
  }, [token]);

  const login = useCallback((userData, newToken) => {
    setUser(userData);
    setToken(newToken);
    localStorage.setItem('odoo_user', JSON.stringify(userData));
  }, [setToken]);

  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('odoo_user');
  }, [setToken]);

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout, isAuthenticated: !!token }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
