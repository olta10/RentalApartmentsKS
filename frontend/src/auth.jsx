import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api, getToken, setToken } from './api';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(!!getToken());
  const [favorites, setFavorites] = useState(new Set());

  const loadFavorites = useCallback(async () => {
    try {
      const { favorites: f } = await api('/favorites');
      setFavorites(new Set(f.map((a) => a.id)));
    } catch { setFavorites(new Set()); }
  }, []);

  useEffect(() => {
    if (!getToken()) return;
    api('/auth/me').then(({ user: u }) => { setUser(u); if (u.role === 'renter') loadFavorites(); })
      .catch(() => setToken(null)).finally(() => setLoading(false));
  }, [loadFavorites]);

  const authenticate = async (path, body) => {
    const { token, user: u } = await api(path, { method: 'POST', body });
    setToken(token);
    setUser(u);
    if (u.role === 'renter') loadFavorites();
    return u;
  };
  const login = (email, password) => authenticate('/auth/login', { email, password });
  const register = (data) => authenticate('/auth/register', data);
  const logout = () => { setToken(null); setUser(null); setFavorites(new Set()); };

  const toggleFavorite = async (id) => {
    if (favorites.has(id)) {
      await api(`/favorites/${id}`, { method: 'DELETE' });
      setFavorites((s) => { const n = new Set(s); n.delete(id); return n; });
    } else {
      await api(`/favorites/${id}`, { method: 'POST' });
      setFavorites((s) => new Set(s).add(id));
    }
  };

  return <AuthContext.Provider value={{ user, loading, login, register, logout, favorites, toggleFavorite }}>{children}</AuthContext.Provider>;
}

export const homeFor = (role) => (role === 'admin' ? '/admin' : role === 'owner' ? '/pronari' : '/paneli');
