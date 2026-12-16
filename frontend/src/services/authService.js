import api from './api';

const login = async (username, password, expectedRole) => {
  try {
    console.log('Attempting login for user:', username);
    const response = await api.post('/auth/login', { username, password });
    
    if (response.data) {
      console.log('Login successful, received data:', { 
        token: response.data.token ? 'exists' : 'missing',
        user: response.data.user ? 'exists' : 'missing'
      });
      
      // Validate token and user data to avoid storing invalid information
      if (!response.data.token) {
        throw new Error('Server response missing authentication token');
      }
      
      if (!response.data.user) {
        throw new Error('Server response missing user information');
      }
      
      // Check if the user's role matches the expected role based on login tab
      if (expectedRole && response.data.user.role !== expectedRole) {
        if (expectedRole === 'HR') {
          throw 'Access denied. Please use Employee Login if you have an employee account.';
        } else {
          throw 'Access denied. Please use HR Login if you have an HR account.';
        }
      }
      
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      localStorage.setItem('auth_timestamp', Date.now().toString());
    } else {
      throw new Error('Empty response received from server');
    }
    
    return response.data;
  } catch (error) {
    console.error('Login error:', {
      status: error.response?.status,
      data: error.response?.data,
      message: error.message
    });
    
    // Handle specific error cases
    if (error.response?.status === 401) {
      throw 'Invalid username or password';
    }
    
    // If we already have a string error message (from our role validation), just pass it through
    if (typeof error === 'string') {
      throw error;
    }
    
    if (error.response?.data) {
      throw error.response.data;
    }
    
    if (error.message === 'Network Error') {
      throw 'Unable to connect to the server. Please check if the backend server is running.';
    }
    
    if (!error.response) {
      throw 'Unable to connect to the server. Please check your connection.';
    }
    
    throw 'An unexpected error occurred during login';
  }
};

// Request password reset email
const forgotPassword = async (email) => {
  try {
    const response = await api.post('/auth/forgot-password', { email });
    return response.data;
  } catch (error) {
    console.error('Password reset request error:', error);
    if (error.response?.data) {
      throw error.response.data;
    }
    throw 'Failed to process password reset request';
  }
};

// Reset password with token
const resetPassword = async (token, newPassword) => {
  try {
    const response = await api.post('/auth/reset-password', { token, newPassword });
    return response.data;
  } catch (error) {
    console.error('Password reset error:', error);
    if (error.response?.data?.message) {
      // Create a proper Error object with the message from the server
      const serverError = new Error(error.response.data.message);
      // Attach the original response data for additional context if needed
      serverError.responseData = error.response.data;
      throw serverError;
    } else if (error.response?.data) {
      // Handle case where data exists but no specific message
      const serverError = new Error(typeof error.response.data === 'string' 
        ? error.response.data 
        : 'Server error during password reset');
      serverError.responseData = error.response.data;
      throw serverError;
    }
    throw new Error('Failed to reset password. Please try again later.');
  }
};

// Change password for logged in user
const changePassword = async (passwordData) => {
  try {
    // Double-check authentication before attempting password change
    if (!isAuthenticated()) {
      // Try refreshing the authentication status before failing
      localStorage.setItem('auth_timestamp', Date.now().toString());
      
      // Check again after refresh
      if (!isAuthenticated()) {
        throw "You are not logged in. Please log in again before changing your password.";
      }
    }

    // Get token and refresh it
    const token = localStorage.getItem('token');
    if (!token) {
      throw "Authentication token not found. Please log in again.";
    }
    
    // Explicitly refresh the authentication timestamp multiple times
    // This ensures the token is considered fresh when the request is made
    localStorage.setItem('auth_timestamp', Date.now().toString());
    
    // Attempt the password change
    try {
      const response = await api.post('/auth/change-password', passwordData);
      
      // If successful, update the timestamp again to extend the session
      localStorage.setItem('auth_timestamp', Date.now().toString());
      
      return response.data;
    } catch (initialError) {
      // Special handling for 401 errors that might be recoverable
      if (initialError.isRecoverable && initialError.response?.status === 401) {
        console.log('Attempting to recover from 401 error...');
        
        // Force refresh the timestamp
        localStorage.setItem('auth_timestamp', Date.now().toString());
        
        // Small delay before retry
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Retry the request once
        const retryResponse = await api.post('/auth/change-password', passwordData);
        return retryResponse.data;
      }
      
      // If not recoverable, rethrow
      throw initialError;
    }
  } catch (error) {
    console.error('Password change error:', error);
    
    // Don't immediately logout on 401 for password changes
    // This gives the user a chance to retry without losing their session
    if (error.response?.status === 401) {
      // Check if we still have a token before logging out
      const token = localStorage.getItem('token');
      if (!token) {
        logout();
      }
      throw "Authentication issue while changing password. Please try again or log in again if the problem persists.";
    }
    
    // Handle server-provided error messages
    if (error.response?.data?.message) {
      throw error.response.data.message;
    } else if (error.response?.data) {
      throw typeof error.response.data === 'string' 
        ? error.response.data 
        : 'Server error during password change';
    }
    
    // If we already have a string error from our validation checks, pass it through
    if (typeof error === 'string') {
      throw error;
    }
    
    throw 'Failed to change password. Please check your current password and try again.';
  }
};

const register = async (userData) => {
  try {
    const response = await api.post('/auth/register', userData);
    return response.data;
  } catch (error) {
    throw error.response?.data || 'An error occurred during registration';
  }
};

const logout = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  localStorage.removeItem('auth_timestamp');
  
  // Also clear any session storage
  sessionStorage.clear();
};

const getCurrentUser = () => {
  const user = localStorage.getItem('user');
  return user ? JSON.parse(user) : null;
};

// Check if token exists and is not expired
const isAuthenticated = () => {
  const token = localStorage.getItem('token');
  const timestamp = localStorage.getItem('auth_timestamp');
  
  if (!token) {
    return false;
  }
  
  // If timestamp is missing, force revalidation
  if (!timestamp) {
    logout();
    return false;
  }
  
  // For added security - check if token is older than 8 hours (in milliseconds)
  const MAX_TOKEN_AGE = 8 * 60 * 60 * 1000; // 8 hours
  const tokenAge = Date.now() - parseInt(timestamp);
  
  if (tokenAge > MAX_TOKEN_AGE) {
    console.log('Token expired due to age');
    logout();
    return false;
  }
  
  // Verify user object exists
  const user = getCurrentUser();
  if (!user) {
    console.log('User data missing');
    logout();
    return false;
  }
  
  return true;
};

const isHR = () => {
  const user = getCurrentUser();
  return user && (user.role === 'HR' || user.role === 'admin');
};

const authService = {
  login,
  register,
  logout,
  getCurrentUser,
  isAuthenticated,
  isHR,
  forgotPassword,
  resetPassword,
  changePassword
};

export default authService;