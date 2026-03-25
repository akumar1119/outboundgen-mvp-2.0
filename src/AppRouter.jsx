// src/AppRouter.jsx
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import { AppStateProvider } from './context/AppStateContext.jsx';
import LandingPage from './components/LandingPage.jsx';
import Login from './components/auth/Login.jsx';
import Signup from './components/auth/Signup.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import App from './App.jsx';

const AppRouter = () => {
  return (
    <AuthProvider>
      <AppStateProvider>
        <Router>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route
              path="/app"
              element={
                <ProtectedRoute>
                  <App />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </Router>
      </AppStateProvider>
    </AuthProvider>
  );
};

export default AppRouter;