import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('printo_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [language, setLanguageState] = useState(user?.preferences?.language || 'en');
  const [theme, setThemeState] = useState(user?.preferences?.theme || 'light');

  // Verify and fetch current user profile on initial mount
  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('printo_token');
      if (token) {
        try {
          const res = await api.get('/auth/me');
          if (res.data.success) {
            setUser(res.data.user);
            localStorage.setItem('printo_user', JSON.stringify(res.data.user));
            if (res.data.user.preferences?.language) {
              setLanguageState(res.data.user.preferences.language);
            }
            if (res.data.user.preferences?.theme) {
              setThemeState(res.data.user.preferences.theme);
            }
          }
        } catch (err) {
          console.error('[Auth Init Error]:', err);
          localStorage.removeItem('printo_token');
          localStorage.removeItem('printo_user');
          setUser(null);
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const login = async (email, password) => {
    setError(null);
    try {
      const res = await api.post('/auth/login', { email, password });
      if (res.data.success) {
        localStorage.setItem('printo_token', res.data.accessToken);
        localStorage.setItem('printo_user', JSON.stringify(res.data.user));
        setUser(res.data.user);
        if (res.data.user.preferences?.language) {
          setLanguageState(res.data.user.preferences.language);
        }
        return { success: true };
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed. Please verify credentials.';
      setError(msg);
      return { success: false, message: msg };
    }
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch (err) {
      console.warn('Logout API error:', err);
    } finally {
      localStorage.removeItem('printo_token');
      localStorage.removeItem('printo_user');
      setUser(null);
    }
  };

  const switchDemoRole = async (email) => {
    return login(email, 'Printo@123');
  };

  const hasPermission = (moduleName, action = 'view') => {
    if (!user || !user.roleId) return false;
    const role = user.roleId;

    // Super Admin has universal access
    if (role.code === 'SUPER_ADMIN') return true;

    // Department level restriction check
    const dept = user.departmentId;
    if (dept && dept.allowedModules && dept.allowedModules.length > 0) {
      if (!dept.allowedModules.includes(moduleName) && role.code !== 'ADMIN') {
        return false;
      }
    }

    if (!role.permissions || !Array.isArray(role.permissions)) return false;
    const modPerm = role.permissions.find(p => p.module === moduleName);
    return !!(modPerm && modPerm.actions.includes(action));
  };

  const setLanguage = async (newLang) => {
    setLanguageState(newLang);
    try {
      await api.put('/auth/preferences', { language: newLang });
    } catch (err) {
      console.error('Failed to persist language preference', err);
    }
  };

  const toggleTheme = async () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    setThemeState(nextTheme);
    document.documentElement.classList.toggle('dark', nextTheme === 'dark');
    try {
      await api.put('/auth/preferences', { theme: nextTheme });
    } catch (err) {
      console.error('Failed to persist theme preference', err);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        error,
        language,
        theme,
        login,
        logout,
        switchDemoRole,
        hasPermission,
        setLanguage,
        toggleTheme
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
