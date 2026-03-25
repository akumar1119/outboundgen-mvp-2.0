// src/components/ProtectedRoute.jsx
import React from 'react';

/**
 * ProtectedRoute - Authentication Guard (BYPASS MODE)
 *
 * ⚠️ AUTHENTICATION CHECKS ARE DISABLED
 *
 * This component currently allows ALL access without requiring authentication.
 * The app will auto-authenticate users on load (see AuthContext.jsx)
 *
 * To enable real authentication:
 * 1. Remove auto-auth bypass from AuthContext.jsx
 * 2. Uncomment authentication checks below
 * 3. Ensure user is authenticated before rendering children
 */
const ProtectedRoute = ({ children }) => {
  // BYPASS: Always allow access without checking authentication
  return <>{children}</>;

  // NOTE: Real authentication check is disabled
  // To enable, uncomment below:
  /*
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  return <>{children}</>;
  */
};

export default ProtectedRoute;