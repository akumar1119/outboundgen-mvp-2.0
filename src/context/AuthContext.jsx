import React, { createContext, useContext, useState, useEffect } from 'react';

/**
 * AuthContext - Authentication Provider (BYPASS MODE)
 *
 * ⚠️ AUTHENTICATION IS CURRENTLY DISABLED
 *
 * This provider allows access without requiring login/signup.
 * Auto-authentication happens on app load.
 *
 * To enable real authentication:
 * 1. Remove the auto-auth bypass in useEffect (lines 23-48)
 * 2. Uncomment the real API call code in login() function
 * 3. Uncomment the real API call code in signup() function
 * 4. Ensure MongoDB and JWT_SECRET are configured in Netlify
 */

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

  // AUTO-AUTHENTICATION: Bypass login requirement
  // Automatically creates a user session on app load (no login required)
  useEffect(() => {
    const token = localStorage.getItem('outboundgen_token');
    const user = localStorage.getItem('outboundgen_user');

    if (token && user) {
      // Existing session found
      setCurrentUser(JSON.parse(user));
      setIsAuthenticated(true);
    } else {
      // No session found - create one automatically (bypass mode)
      const mockUser = {
        id: 'bypass-user',
        email: 'user@example.com',
        name: 'App User',
      };
      const mockToken = 'bypass-token-' + Date.now();

      localStorage.setItem('outboundgen_token', mockToken);
      localStorage.setItem('outboundgen_user', JSON.stringify(mockUser));
      setCurrentUser(mockUser);
      setIsAuthenticated(true);
      console.log('🔓 Auto-authentication: User session created (no login required)');
    }
    setLoading(false);
  }, []);
  
  const login = async (email, password) => {
    try {
      // BYPASS: Skip API call and accept any credentials (no authentication required)
      const mockUser = {
        id: 'bypass-user',
        email: email || 'user@example.com',
        name: 'App User',
      };

      const mockToken = 'bypass-token-' + Date.now();

      localStorage.setItem('outboundgen_token', mockToken);
      localStorage.setItem('outboundgen_user', JSON.stringify(mockUser));
      setCurrentUser(mockUser);
      setIsAuthenticated(true);

      console.log('🔓 Bypass active: Logged in successfully');
      return { success: true };

      // NOTE: Production API call is disabled - authentication is bypassed
      // To enable real authentication, remove the bypass code above and uncomment below:
      /*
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
} */

  const signup = async (userData) => {
    try {
      // BYPASS: Skip API call and accept any signup (no authentication required)
      const mockUser = {
        id: 'bypass-user-' + Date.now(),
        email: userData.email || 'user@example.com',
        name: userData.name || 'App User',
        company: userData.company || '',
      };

      const mockToken = 'bypass-token-' + Date.now();

      localStorage.setItem('outboundgen_token', mockToken);
      localStorage.setItem('outboundgen_user', JSON.stringify(mockUser));
      setCurrentUser(mockUser);
      setIsAuthenticated(true);

      console.log('🔓 Bypass active: Signed up successfully');
      return { success: true };

      // NOTE: Production API call is disabled - authentication is bypassed
      // To enable real authentication, remove the bypass code above and uncomment below:
      /*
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
} */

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