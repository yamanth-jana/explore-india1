import { createContext, useContext, useState, useCallback, useEffect, useMemo } from 'react';

const AuthContext = createContext(null);

const STORAGE_KEY = 'explore-india-auth';

const MOCK_USERS = [
  { email: 'user@exploreindia.com', password: 'user123', name: 'Aarav Sharma', role: 'user',
    photo: 'https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg?auto=compress&cs=tinysrgb&w=200' },
];

const MOCK_ADMIN = {
  email: 'admin@exploreindia.com', password: 'admin123', name: 'Administrator', role: 'admin',
  photo: 'https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=200',
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    if (user) localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    else localStorage.removeItem(STORAGE_KEY);
  }, [user]);

  const login = useCallback((email, password, role) => {
    if (role === 'admin') {
      if (email === MOCK_ADMIN.email && password === MOCK_ADMIN.password) {
        setUser(MOCK_ADMIN);
        return { ok: true, role: 'admin' };
      }
      return { ok: false, error: 'Invalid admin credentials' };
    }
    // User login: accept any non-empty email + password >= 4 chars as mock,
    // or the seeded demo user.
    if (!email || !password) return { ok: false, error: 'Please enter email and password' };
    if (password.length < 4) return { ok: false, error: 'Password must be at least 4 characters' };
    const matched = MOCK_USERS.find((u) => u.email === email && u.password === password);
    const profile = matched || {
      email,
      password,
      name: email.split('@')[0].replace(/[^a-zA-Z]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) || 'Traveller',
      role: 'user',
      photo: 'https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg?auto=compress&cs=tinysrgb&w=200',
    };
    setUser(profile);
    return { ok: true, role: 'user' };
  }, []);

  const logout = useCallback(() => setUser(null), []);

  const value = useMemo(() => ({
    user,
    role: user?.role || null,
    isAuthenticated: !!user,
    isAdmin: user?.role === 'admin',
    isUser: user?.role === 'user',
    login,
    logout,
  }), [user, login, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
