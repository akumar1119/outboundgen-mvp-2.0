// src/components/ProtectedRoute.jsx
import React from 'react';

// TESTING BYPASS: Always allow access without authentication checks
// TODO: Re-enable authentication before production deployment
const ProtectedRoute = ({ children }) => {
  return <>{children}</>;
};

export default ProtectedRoute;