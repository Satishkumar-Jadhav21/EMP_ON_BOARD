import React, { useState, useEffect } from 'react';
import authService from '../../services/authService';

const ChangePasswordModal = ({ isOpen, onClose, userId }) => {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [authStatus, setAuthStatus] = useState(true);
  const [retryCount, setRetryCount] = useState(0); // Track retry attempts
  
  // Password visibility toggle states
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // JADE Global brand colors
  const JADE_BLUE = '#005091';

  // Refresh authentication token when modal opens
  useEffect(() => {
    if (isOpen) {
      // Force refresh the auth timestamp when the modal opens
      localStorage.setItem('auth_timestamp', Date.now().toString());
    }
  }, [isOpen]);

  // Check authentication status when modal opens or when focus returns to the window
  useEffect(() => {
    // Function to verify authentication
    const checkAuth = () => {
      if (isOpen) {
        // Force a fresh timestamp before checking auth status
        localStorage.setItem('auth_timestamp', Date.now().toString());
        
        const isAuth = authService.isAuthenticated();
        setAuthStatus(isAuth);
        if (!isAuth) {
          setError('Your session has expired. Please log in again to change your password.');
        } else {
          // Clear error if authentication is valid
          setError('');
        }
      }
    };

    // Check immediately when modal opens
    checkAuth();

    // Also check when window regains focus
    window.addEventListener('focus', checkAuth);

    // Set up a periodic authentication check while modal is open
    const authCheckInterval = setInterval(checkAuth, 60000); // Check every minute

    // Clean up the event listeners
    return () => {
      window.removeEventListener('focus', checkAuth);
      clearInterval(authCheckInterval);
    };
  }, [isOpen]);

  // Force a fresh authentication check before submitting
  const validateAuthBeforeSubmit = () => {
    // Reset retry count on new submission attempt
    setRetryCount(0);
    
    // Explicitly refresh auth timestamp before validation
    localStorage.setItem('auth_timestamp', Date.now().toString());
    const isAuth = authService.isAuthenticated();
    setAuthStatus(isAuth);
    return isAuth;
  };

  // Allow user to manually retry authentication
  const handleAuthRetry = () => {
    localStorage.setItem('auth_timestamp', Date.now().toString());
    const isAuth = authService.isAuthenticated();
    setAuthStatus(isAuth);
    
    if (isAuth) {
      setError('');
    } else {
      setError('Still having trouble with authentication. Please try logging in again.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Reset states
    setError('');
    setSuccess('');
    
    // Perform fresh authentication check
    if (!validateAuthBeforeSubmit()) {
      setError('Your session has expired. Please log in again to change your password.');
      return;
    }
    
    // Validate input
    if (!currentPassword || !newPassword || !confirmPassword) {
      setError('All fields are required');
      return;
    }
    
    if (newPassword !== confirmPassword) {
      setError('New password and confirmation must match');
      return;
    }
    
    if (newPassword.length < 8) {
      setError('New password must be at least 8 characters long');
      return;
    }

    try {
      setLoading(true);
      await authService.changePassword({
        currentPassword,
        newPassword
      });
      
      setSuccess('Password changed successfully!');
      
      // Clear form
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      
      // Close modal after a delay
      setTimeout(() => {
        onClose();
      }, 2000);
      
    } catch (err) {
      console.error('Error changing password:', err);
      
      // Try to recover from auth errors if we haven't exceeded retry attempts
      if (retryCount < 2 && typeof err === 'string' && (
          err.includes('Authentication issue') || 
          err.includes('session') || 
          err.includes('expired')
        )) {
        setRetryCount(prevCount => prevCount + 1);
        setError(`Authentication issue detected. Attempting to recover... (Attempt ${retryCount + 1}/3)`);
        
        // Force auth timestamp refresh
        localStorage.setItem('auth_timestamp', Date.now().toString());
        
        // Wait a moment and try again automatically
        setTimeout(() => {
          setError('Retrying submission...');
          handleSubmit(e);
        }, 1000);
        return;
      }
      
      // Handle authentication expired error after retries exhausted
      if (typeof err === 'string' && (
          err.includes('session has expired') || 
          err.includes('not logged in') || 
          err.includes('log in again') ||
          err.includes('Authentication issue')
        )) {
        // Don't immediately set authStatus to false
        // Instead show a retry button first
        setError('Authentication issue encountered. Try refreshing your session or logging in again.');
      } else {
        // For other types of errors
        setError(typeof err === 'string' ? err : 'Failed to change password. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  // If user is not authenticated, show login button
  const handleLoginRedirect = () => {
    // Clear authentication data before redirecting
    authService.logout();
    window.location.href = '/login';
  };

  if (!isOpen) return null;

  return (
    <div 
      className="fixed z-[100] inset-0 overflow-y-auto" 
      aria-labelledby="modal-title" 
      role="dialog" 
      aria-modal="true"
      onClick={(e) => {
        // Close when clicking on backdrop
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="flex items-center justify-center min-h-screen p-4">
        {/* Background overlay */}
        <div 
          className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"
          aria-hidden="true"
        ></div>

        {/* Modal panel */}
        <div 
          className="relative bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all w-full max-w-lg mx-auto z-[101]"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="absolute top-0 right-0 pt-3 pr-3">
            <button
              type="button"
              className="bg-white rounded-md text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              onClick={onClose}
            >
              <span className="sr-only">Close</span>
              <svg className="h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          
          <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            <div className="sm:flex sm:items-start">
              <div className="mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-blue-100 sm:mx-0 sm:h-10 sm:w-10">
                <i className="bi bi-shield-lock text-blue-600"></i>
              </div>
              <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left w-full">
                <h3 className="text-lg leading-6 font-medium text-gray-900" id="modal-title">
                  Change Your Password
                </h3>
                <div className="mt-2">
                  <p className="text-sm text-gray-500">
                    Please enter your current password and choose a new password.
                  </p>
                </div>

                {error && (
                  <div className="mt-3 bg-red-50 border-l-4 border-red-400 p-4">
                    <div className="flex">
                      <div className="flex-shrink-0">
                        <i className="bi bi-exclamation-triangle text-red-400"></i>
                      </div>
                      <div className="ml-3">
                        <p className="text-sm text-red-700">{error}</p>
                        {error.includes('Authentication') && !error.includes('Attempting') && !authStatus && (
                          <button
                            onClick={handleAuthRetry}
                            className="mt-2 text-xs font-medium text-blue-600 hover:text-blue-800"
                          >
                            Try refreshing your session
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {success && (
                  <div className="mt-3 bg-green-50 border-l-4 border-green-400 p-4">
                    <div className="flex">
                      <div className="flex-shrink-0">
                        <i className="bi bi-check-circle text-green-400"></i>
                      </div>
                      <div className="ml-3">
                        <p className="text-sm text-green-700">{success}</p>
                      </div>
                    </div>
                  </div>
                )}

                {!authStatus ? (
                  <div className="mt-4 text-center">
                    <p className="mb-4 text-gray-700">You need to log in again to change your password.</p>
                    <div className="space-y-3">
                      <button
                        onClick={handleAuthRetry}
                        className="inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 sm:text-sm w-full sm:w-auto"
                      >
                        Refresh Session
                      </button>
                      <button
                        onClick={handleLoginRedirect}
                        className="inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 text-base font-medium text-white sm:text-sm w-full sm:w-auto"
                        style={{ backgroundColor: JADE_BLUE }}
                      >
                        Go to Login Page
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="mt-4">
                    <div className="mb-4">
                      <label htmlFor="currentPassword" className="block text-sm font-medium text-gray-700">
                        Current Password
                      </label>
                      <div className="relative mt-1">
                        <input
                          type={showCurrentPassword ? "text" : "password"}
                          id="currentPassword"
                          value={currentPassword}
                          onChange={(e) => setCurrentPassword(e.target.value)}
                          className="block w-full shadow-sm sm:text-sm rounded-md border border-gray-300 px-3 py-2 pr-10 focus:ring-blue-500 focus:border-blue-500"
                          required
                        />
                        <button
                          type="button"
                          className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-gray-600"
                          onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                          tabIndex="-1"
                        >
                          <i className={`bi ${showCurrentPassword ? 'bi-eye-slash' : 'bi-eye'}`}></i>
                        </button>
                      </div>
                    </div>
                    
                    <div className="mb-4">
                      <label htmlFor="newPassword" className="block text-sm font-medium text-gray-700">
                        New Password
                      </label>
                      <div className="relative mt-1">
                        <input
                          type={showNewPassword ? "text" : "password"}
                          id="newPassword"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          className="block w-full shadow-sm sm:text-sm rounded-md border border-gray-300 px-3 py-2 pr-10 focus:ring-blue-500 focus:border-blue-500"
                          required
                        />
                        <button
                          type="button"
                          className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-gray-600"
                          onClick={() => setShowNewPassword(!showNewPassword)}
                          tabIndex="-1"
                        >
                          <i className={`bi ${showNewPassword ? 'bi-eye-slash' : 'bi-eye'}`}></i>
                        </button>
                      </div>
                      <p className="mt-1 text-xs text-gray-500">Must be at least 8 characters</p>
                    </div>
                    
                    <div className="mb-4">
                      <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">
                        Confirm New Password
                      </label>
                      <div className="relative mt-1">
                        <input
                          type={showConfirmPassword ? "text" : "password"}
                          id="confirmPassword"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          className="block w-full shadow-sm sm:text-sm rounded-md border border-gray-300 px-3 py-2 pr-10 focus:ring-blue-500 focus:border-blue-500"
                          required
                        />
                        <button
                          type="button"
                          className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-gray-600"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          tabIndex="-1"
                        >
                          <i className={`bi ${showConfirmPassword ? 'bi-eye-slash' : 'bi-eye'}`}></i>
                        </button>
                      </div>
                    </div>
                    
                    <div className="mt-5 sm:mt-6 sm:grid sm:grid-cols-2 sm:gap-3 sm:grid-flow-row-dense">
                      <button
                        type="submit"
                        disabled={loading}
                        className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 text-base font-medium text-white sm:col-start-2 sm:text-sm disabled:opacity-50"
                        style={{ backgroundColor: JADE_BLUE }}
                      >
                        {loading ? (
                          <>
                            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Processing...
                          </>
                        ) : "Change Password"}
                      </button>
                      <button
                        type="button"
                        onClick={onClose}
                        className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 sm:mt-0 sm:col-start-1 sm:text-sm"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChangePasswordModal;