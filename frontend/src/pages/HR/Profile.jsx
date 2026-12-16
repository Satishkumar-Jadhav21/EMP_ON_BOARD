import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/Layout/DashboardLayout';
import employeeService from '../../services/employeeService';
import authService from '../../services/authService';

const Profile = ({ onLogout }) => {
  const [hr, setHR] = useState({
    firstName: '',
    lastName: '',
    position: 'HR Manager',
    department: 'Human Resources',
    email: '',
    phone: '',
    address: ''
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();
  const user = authService.getCurrentUser();

  // This function fetches HR profile data
  const fetchHRProfile = async () => {
    try {
      setLoading(true);
      setError(null);
      
      try {
        // First try to get employee record from API
        const data = await employeeService.getCurrentEmployee();
        setHR(data);
      } catch (err) {
        console.log('No employee record found in database, checking localStorage');
        
        // If no employee record, check if we have profile data in localStorage
        const storedProfile = localStorage.getItem('hrProfile');
        if (storedProfile) {
          console.log('Found profile data in localStorage');
          const profileData = JSON.parse(storedProfile);
          setHR({
            firstName: profileData.firstName || user?.username || '',
            lastName: profileData.lastName || '',
            position: profileData.position || 'HR Manager',
            department: profileData.department || 'Human Resources',
            email: profileData.email || user?.email || '',
            phone: profileData.phone || '',
            address: profileData.address || ''
          });
        } else {
          // If no stored profile either, use default values
          setHR({
            firstName: user?.username || '',
            lastName: '',
            position: 'HR Manager',
            department: 'Human Resources',
            email: user?.email || '',
            phone: '',
            address: ''
          });
        }
      }
    } catch (err) {
      console.error('Error in profile retrieval:', err);
      // Don't set error, just use the default values already in state
    } finally {
      setLoading(false);
    }
  };

  // Initial load and check for profile updates
  useEffect(() => {
    // Check if we're coming back from a profile update
    const profileUpdated = sessionStorage.getItem('profileUpdated') === 'true';
    if (profileUpdated) {
      console.log('Profile was updated, refreshing data');
      sessionStorage.removeItem('profileUpdated');
    }
    
    fetchHRProfile();
  }, []);

  // Refetch data when navigating back to the profile page
  useEffect(() => {
    if (location.pathname === '/hr/profile') {
      fetchHRProfile();
    }
  }, [location]);

  if (loading) {
    return (
      <DashboardLayout onLogout={onLogout}>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout onLogout={onLogout}>
        <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4" role="alert">
          <p>{error}</p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout onLogout={onLogout}>
      <div className="bg-white shadow overflow-hidden sm:rounded-lg">
        <div className="px-4 py-5 sm:px-6 flex justify-between items-center">
          <div>
            <h3 className="text-lg leading-6 font-medium text-gray-900">HR Profile</h3>
            <p className="mt-1 max-w-2xl text-sm text-gray-500">Personal and administrative details</p>
          </div>
          <div className="flex space-x-2">
            <button
              onClick={() => navigate('/hr/dashboard')}
              className="px-4 py-2 border border-gray-300 rounded text-gray-700 hover:bg-gray-50 transition-colors"
            >
              <i className="bi bi-arrow-left mr-1"></i> Back to Dashboard
            </button>
            <Link 
              to="/hr/profile/edit" 
              className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
            >
              Edit Profile
            </Link>
          </div>
        </div>
        <div className="border-t border-gray-200">
          <dl>
            <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500">Full name</dt>
              <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                {hr?.firstName} {hr?.lastName}
              </dd>
            </div>
            <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500">Position</dt>
              <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                {hr?.position || 'HR Manager'}
              </dd>
            </div>
            <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500">Department</dt>
              <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                {hr?.department || 'Human Resources'}
              </dd>
            </div>
            <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500">Email address</dt>
              <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                {hr?.email || user?.email}
              </dd>
            </div>
            <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500">Username</dt>
              <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                {user?.username}
              </dd>
            </div>
            <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500">Role</dt>
              <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                <span className="px-2 py-1 text-xs font-medium rounded-full bg-purple-100 text-purple-800">
                  {user?.role === 'admin' ? 'Administrator' : 'HR Manager'}
                </span>
              </dd>
            </div>
            <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500">Phone</dt>
              <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                {hr?.phone || 'Not specified'}
              </dd>
            </div>
            <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500">Address</dt>
              <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                {hr?.address || 'Not specified'}
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Profile;