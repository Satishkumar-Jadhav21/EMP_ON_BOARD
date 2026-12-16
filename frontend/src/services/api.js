import axios from 'axios';

// Keep this aligned with backend/Properties/launchSettings.json.
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5148/api';

console.log('Configuring API with base URL:', API_URL);

// Create axios instance with base configuration
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  },
  // Increased timeout to 30 seconds to handle slow operations
  timeout: 30000
});

// Add request interceptor to include auth token in headers
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      // Always set authorization header when token exists
      config.headers.Authorization = `Bearer ${token}`;
      
      // IMPORTANT: Update the auth timestamp to extend session validity each time we make a request
      // This helps prevent token expiration issues during active use
      localStorage.setItem('auth_timestamp', Date.now().toString());
      
      // Special handling for password change endpoint to ensure fresh token state
      if (config.url === '/auth/change-password') {
        console.log('Password change request detected - ensuring fresh token state');
        // Force a timestamp refresh for auth validation
        localStorage.setItem('auth_timestamp', Date.now().toString());
      }
    }
    
    console.log(`Making ${config.method?.toUpperCase()} request to: ${config.baseURL}${config.url}`);
    return config;
  },
  (error) => Promise.reject(error)
);

// Add response interceptor to handle common errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Detailed error logging
    if (error.response) {
      // The request was made and the server responded with a status code
      // that falls out of the range of 2xx
      console.error('Response error:', {
        status: error.response.status,
        data: error.response.data,
        headers: error.response.headers,
        url: error.config?.url || 'unknown endpoint'
      });
    } else if (error.request) {
      // The request was made but no response was received
      console.error('Request error (no response received):', error.request);
    } else {
      // Something happened in setting up the request that triggered an Error
      console.error('Error during request setup:', error.message);
    }
    
    // Handle authentication errors
    if (error.response && error.response.status === 401) {
      // More specific handling for password change endpoint
      if (error.config && error.config.url === '/auth/change-password') {
        console.log('Password change auth error - special handling');
        
        // Try to recover the session if possible, otherwise let component handle it
        const token = localStorage.getItem('token');
        const user = localStorage.getItem('user');
        
        if (token && user) {
          // Refresh timestamp and let the component retry
          localStorage.setItem('auth_timestamp', Date.now().toString());
          console.log('Auth token still exists - keeping session alive');
          // Don't force logout for password change 401 errors if we have a token
          return Promise.reject({
            ...error,
            isRecoverable: true
          });
        }
        
        return Promise.reject(error);
      }
      
      // For other endpoints, proceed with logout and redirect
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      localStorage.removeItem('auth_timestamp');
      window.location.href = '/login';
    }
    
    return Promise.reject(error);
  }
);

export default api;
