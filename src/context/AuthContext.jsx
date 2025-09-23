import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

// Add API base URL constant
const API_BASE_URL = process.env.NODE_ENV === 'production'
  ? '' // Use relative URL in production
  : 'http://localhost:5001'; // Use localhost:5001 in development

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
  
  // Check if user is logged in on app start
  useEffect(() => {
    const token = localStorage.getItem('outboundgen_token');
    const user = localStorage.getItem('outboundgen_user');
    
    if (token && user) {
      setCurrentUser(JSON.parse(user));
      setIsAuthenticated(true);
    }
    setLoading(false);
  }, []);
  
  const login = async (email, password) => {
    try {
      // Make actual API call to your backend
      const response = await fetch(`${API_BASE_URL}/api/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        return { success: false, message: errorData.message || 'Login failed' };
      }

      const data = await response.json();

      if (data.token) {
        localStorage.setItem('outboundgen_token', data.token);
        localStorage.setItem('outboundgen_user', JSON.stringify(data.user));
        setCurrentUser(data.user);
        setIsAuthenticated(true);
        return { success: true };
      } else {
        return { success: false, message: 'Invalid response from server' };
      }
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, message: 'Network error. Please try again.' };
    }
  };
  
  const signup = async (userData) => {
    try {
      // Make actual API call to your backend
      const response = await fetch(`${API_BASE_URL}/api/signup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        return { success: false, message: errorData.message || 'Signup failed' };
      }

      const data = await response.json();

      if (data.token) {
        localStorage.setItem('outboundgen_token', data.token);
        localStorage.setItem('outboundgen_user', JSON.stringify(data.user));
        setCurrentUser(data.user);
        setIsAuthenticated(true);
        return { success: true };
      } else {
        return { success: false, message: 'Invalid response from server' };
      }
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
    logout,
  };
  
  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};