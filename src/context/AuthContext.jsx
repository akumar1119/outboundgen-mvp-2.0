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

  // TESTING BYPASS: Auto-authenticate on load for testing
  // TODO: Remove this bypass before production deployment
  useEffect(() => {
    const token = localStorage.getItem('outboundgen_token');
    const user = localStorage.getItem('outboundgen_user');

    if (token && user) {
      setCurrentUser(JSON.parse(user));
      setIsAuthenticated(true);
    } else {
      // Auto-create a mock user for testing
      const mockUser = {
        id: 'test-user',
        email: 'test@example.com',
        name: 'Test User',
      };
      const mockToken = 'test-bypass-token';

      localStorage.setItem('outboundgen_token', mockToken);
      localStorage.setItem('outboundgen_user', JSON.stringify(mockUser));
      setCurrentUser(mockUser);
      setIsAuthenticated(true);
      console.log('🔓 Testing bypass: Auto-authenticated');
    }
    setLoading(false);
  }, []);
  
  const login = async (email, password) => {
    try {
      // DEVELOPMENT BYPASS: Skip API call and accept any credentials
      if (process.env.NODE_ENV === 'development') {
        const mockUser = {
          id: 'dev-user-1',
          email: email || 'dev@example.com',
          name: 'Developer User',
        };

        const mockToken = 'dev-bypass-token-' + Date.now();

        localStorage.setItem('outboundgen_token', mockToken);
        localStorage.setItem('outboundgen_user', JSON.stringify(mockUser));
        setCurrentUser(mockUser);
        setIsAuthenticated(true);

        console.log('🔓 Development bypass: Logged in with any credentials');
        return { success: true };
      }

      // Production: Make actual API call to your backend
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
      // DEVELOPMENT BYPASS: Skip API call and accept any signup
      if (process.env.NODE_ENV === 'development') {
        const mockUser = {
          id: 'dev-user-' + Date.now(),
          email: userData.email || 'dev@example.com',
          name: userData.name || 'Developer User',
          company: userData.company || '',
        };

        const mockToken = 'dev-bypass-token-' + Date.now();

        localStorage.setItem('outboundgen_token', mockToken);
        localStorage.setItem('outboundgen_user', JSON.stringify(mockUser));
        setCurrentUser(mockUser);
        setIsAuthenticated(true);

        console.log('🔓 Development bypass: Signed up with any credentials');
        return { success: true };
      }

      // Production: Make actual API call to your backend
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