import React, { createContext, useContext, useState, useEffect } from 'react';

/**
 * AuthContext - Authentication Provider
 *
 * Real authentication against MongoDB via Vercel serverless functions
 * (/api/login, /api/signup). JWT token stored in localStorage.
 *
 * In production (Vercel), frontend and /api are on the same origin,
 * so relative URLs work. In dev, VITE_PROXY or full URL is needed —
 * but since CRA dev server proxies /api via craco.config.js, relative works there too.
 */

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  // Restore session from localStorage on app load
  useEffect(() => {
    const token = localStorage.getItem('outboundgen_token');
    const user = localStorage.getItem('outboundgen_user');

    if (token && user) {
      try {
        setCurrentUser(JSON.parse(user));
        setIsAuthenticated(true);
      } catch (e) {
        // Corrupt storage — clear it
        localStorage.removeItem('outboundgen_token');
        localStorage.removeItem('outboundgen_user');
      }
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    try {
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();

      if (!response.ok) {
        return { success: false, message: data.error || 'Login failed' };
      }

      if (data.token) {
        localStorage.setItem('outboundgen_token', data.token);
        localStorage.setItem('outboundgen_user', JSON.stringify(data.user));
        setCurrentUser(data.user);
        setIsAuthenticated(true);
        return { success: true };
      }
      return { success: false, message: 'Invalid response from server' };
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, message: 'Network error. Please try again.' };
    }
  };

  const signup = async (userData) => {
    try {
      const response = await fetch('/api/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData)
      });

      const data = await response.json();

      if (!response.ok) {
        return { success: false, message: data.error || 'Signup failed' };
      }

      if (data.token) {
        localStorage.setItem('outboundgen_token', data.token);
        localStorage.setItem('outboundgen_user', JSON.stringify(data.user));
        setCurrentUser(data.user);
        setIsAuthenticated(true);
        return { success: true };
      }
      return { success: false, message: 'Invalid response from server' };
    } catch (error) {
      console.error('Signup error:', error);
      return { success: false, message: 'Network error. Please try again.' };
    }
  };

  const logout = () => {
    localStorage.removeItem('outboundgen_token');
    localStorage.removeItem('outboundgen_user');
    setCurrentUser(null);
    setIsAuthenticated(false);
  };

  const value = {
    currentUser,
    isAuthenticated,
    loading,
    login,
    signup,
    logout
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
