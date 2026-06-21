import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('blog_user');
    return stored ? JSON.parse(stored) : null;
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('blog_token');
    if (!token) return;

    authService.profile()
      .then((data) => {
        setUser(data.user);
        localStorage.setItem('blog_user', JSON.stringify(data.user));
      })
      .catch(() => {
        localStorage.removeItem('blog_token');
        localStorage.removeItem('blog_user');
        setUser(null);
      });
  }, []);

  const persistSession = useCallback((data) => {
    localStorage.setItem('blog_token', data.token);
    localStorage.setItem('blog_user', JSON.stringify(data.user));
    setUser(data.user);
  }, []);

  const login = useCallback(async (payload) => {
    setLoading(true);
    try {
      const data = await authService.login(payload);
      persistSession(data);
      toast.success('Signed in');
      return data.user;
    } finally {
      setLoading(false);
    }
  }, [persistSession]);

  const register = useCallback(async (payload) => {
    setLoading(true);
    try {
      const data = await authService.register(payload);
      persistSession(data);
      toast.success('Account created');
      return data.user;
    } finally {
      setLoading(false);
    }
  }, [persistSession]);

  const logout = useCallback(() => {
    localStorage.removeItem('blog_token');
    localStorage.removeItem('blog_user');
    setUser(null);
    toast.success('Signed out');
  }, []);

  const refreshProfile = useCallback(async () => {
    const data = await authService.profile();
    setUser(data.user);
    localStorage.setItem('blog_user', JSON.stringify(data.user));
    return data;
  }, []);

  const value = useMemo(() => ({
    user,
    loading,
    isAuthenticated: Boolean(user),
    isAdmin: user?.role === 'admin',
    canWrite: user?.role === 'admin' || user?.role === 'author',
    login,
    register,
    logout,
    refreshProfile,
    setUser
  }), [user, loading, login, register, logout, refreshProfile]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
