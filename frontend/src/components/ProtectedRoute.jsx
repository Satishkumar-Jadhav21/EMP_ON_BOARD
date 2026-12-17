import AiAssistant from './AiAssistant';
import React, { useEffect } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import authService from '../services/authService';

const ProtectedRoute = ({ requiredRole }) => {
  const isAuthenticated = authService.isAuthenticated();
  const user = authService.getCurrentUser();
  const location = useLocation();
  
  // Add effect to check authentication status on route changes
  useEffect(() => {
    // Re-verify authentication on every route change
    if (!authService.isAuthenticated()) {
      // Force redirect if token is no longer valid
      window.location.href = '/login';
    }
  }, [location.pathname]);
  
  // If not authenticated, redirect to login
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  
  // Allow admin to access HR routes
  if (requiredRole === 'HR' && user.role === 'admin') {
    return <>
      <Outlet />
      <AiAssistant />
    </>;
  }
  
  // If authenticated but wrong role, redirect to appropriate dashboard
  if (requiredRole && user.role !== requiredRole) {
    return <Navigate to={(user.role === 'HR' || user.role === 'admin') ? '/hr/dashboard' : '/employee/dashboard'} replace />;
  }
  
  // If user has correct role, render the child routes
  return <>
      <Outlet />
      <AiAssistant />
    </>;
};

export default ProtectedRoute;
