import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/Layout/DashboardLayout';
import employeeService from '../../services/employeeService';
import authService from '../../services/authService';

const ProfileEdit = ({ onLogout }) => {
  const [hr, setHR] = useState({
    firstName: '',
    lastName: '',
    position: '',
    department: '',
    phone: '',
    address: '',
    id: null // Adding id field to track the HR employee ID
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
  const [isNewProfile, setIsNewProfile] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchHRProfile = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Get the HR user details from auth service
        const user = authService.getCurrentUser();
        
        try {
          // Try to get existing employee record
          const data = await employeeService.getCurrentEmployee();
          console.log('Existing HR profile data:', data);
          setHR({
            firstName: data.firstName || '',
            lastName: data.lastName || '',
            position: data.position || 'HR Manager',
            department: data.department || 'Human Resources',
            phone: data.phone || '',
            address: data.address || '',
            email: data.email || user?.email || '',
            id: data.id // Store the employee ID
          });
          setIsNewProfile(false);
        } catch (err) {
          console.log('No existing employee profile, using user data');
          // Use data from the user object to populate the form
          setHR({
            firstName: user?.username || '',
            lastName: '',
            position: 'HR Manager',
            department: 'Human Resources',
            phone: '',
            address: '',
            email: user?.email || '',
            id: null
          });
          setIsNewProfile(false); // Change this to false - we're editing HR profile, not creating employees
        }
        
        setLoading(false);
      } catch (err) {
        console.error('Error in profile init:', err);
        setError('Failed to initialize profile form. Please try again later.');
        setLoading(false);
      }
    };

    fetchHRProfile();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setHR(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      setError(null);
      
      // Create a clean data object for update
      const updateData = {
        firstName: hr.firstName,
        lastName: hr.lastName,
        position: hr.position,
        department: hr.department,
        joinDate: new Date(),
        phone: hr.phone,
        address: hr.address,
        email: hr.email || authService.getCurrentUser()?.email
      };
      
      console.log('Sending profile update data:', updateData);
      
      // Get the current user
      const user = authService.getCurrentUser();
      
      // Update user profile in the backend
      // This should be a specialized HR profile update endpoint
      try {
        if (hr.id) {
          // If we have an employee ID, update the existing record
          await employeeService.updateEmployee(hr.id, updateData);
        } else {
          // Otherwise, update HR profile without creating a new employee
          // Here we should call a profile update API
          // As a workaround, we'll store the profile data in localStorage
          localStorage.setItem('hrProfile', JSON.stringify(updateData));
        }
        
        setSuccessMessage('Profile updated successfully!');
        
        // Set a flag in sessionStorage to indicate the profile has been updated
        sessionStorage.setItem('profileUpdated', 'true');
        
        // Navigate back to profile after a short delay
        setTimeout(() => {
          navigate('/hr/profile');
        }, 2000);
      } catch (err) {
        console.error('Error updating profile:', err);
        setError('Failed to update profile. Please try again.');
      }
    } catch (err) {
      console.error('Error in form submission:', err);
      setError('Failed to process form. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout onLogout={onLogout}>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        </div>
      </DashboardLayout>
    );
  }

  const user = authService.getCurrentUser();

  return (
    <DashboardLayout onLogout={onLogout}>
      {successMessage && (
        <div className="bg-green-100 border-l-4 border-green-500 text-green-700 p-4 mb-4" role="alert">
          <p>{successMessage}</p>
        </div>
      )}
      
      {error && (
        <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-4" role="alert">
          <p>{error}</p>
        </div>
      )}
      
      <div className="bg-white shadow overflow-hidden sm:rounded-lg">
        <div className="px-4 py-5 sm:px-6">
          <h3 className="text-lg leading-6 font-medium text-gray-900">Edit HR Profile</h3>
          <p className="mt-1 max-w-2xl text-sm text-gray-500">Update your personal information</p>
        </div>
        <div className="border-t border-gray-200">
          <form onSubmit={handleSubmit} className="p-6">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <label htmlFor="firstName" className="block text-sm font-medium text-gray-700">First Name</label>
                <input
                  type="text"
                  name="firstName"
                  id="firstName"
                  value={hr.firstName}
                  onChange={handleChange}
                  className="mt-1 focus:ring-blue-500 focus:border-blue-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"
                  required
                />
              </div>
              
              <div>
                <label htmlFor="lastName" className="block text-sm font-medium text-gray-700">Last Name</label>
                <input
                  type="text"
                  name="lastName"
                  id="lastName"
                  value={hr.lastName}
                  onChange={handleChange}
                  className="mt-1 focus:ring-blue-500 focus:border-blue-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"
                  required
                />
              </div>
              
              <div>
                <label htmlFor="position" className="block text-sm font-medium text-gray-700">Position</label>
                <input
                  type="text"
                  name="position"
                  id="position"
                  value={hr.position}
                  onChange={handleChange}
                  className="mt-1 focus:ring-blue-500 focus:border-blue-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"
                />
              </div>
              
              <div>
                <label htmlFor="department" className="block text-sm font-medium text-gray-700">Department</label>
                <input
                  type="text"
                  name="department"
                  id="department"
                  value={hr.department}
                  onChange={handleChange}
                  className="mt-1 focus:ring-blue-500 focus:border-blue-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"
                />
              </div>
              
              <div>
                <label htmlFor="phone" className="block text-sm font-medium text-gray-700">Phone</label>
                <input
                  type="text"
                  name="phone"
                  id="phone"
                  value={hr.phone}
                  onChange={handleChange}
                  className="mt-1 focus:ring-blue-500 focus:border-blue-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"
                />
              </div>
              
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700">Email (cannot be changed)</label>
                <input
                  type="email"
                  name="email"
                  id="email"
                  value={hr.email || user?.email}
                  disabled
                  className="mt-1 bg-gray-100 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"
                />
              </div>
              
              <div>
                <label htmlFor="username" className="block text-sm font-medium text-gray-700">Username (cannot be changed)</label>
                <input
                  type="text"
                  name="username"
                  id="username"
                  value={user?.username}
                  disabled
                  className="mt-1 bg-gray-100 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"
                />
              </div>

              <div>
                <label htmlFor="role" className="block text-sm font-medium text-gray-700">Role</label>
                <input
                  type="text"
                  name="role"
                  id="role"
                  value={user?.role === 'admin' ? 'Administrator' : 'HR Manager'}
                  disabled
                  className="mt-1 bg-gray-100 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"
                />
              </div>
              
              <div className="sm:col-span-2">
                <label htmlFor="address" className="block text-sm font-medium text-gray-700">Address</label>
                <textarea
                  name="address"
                  id="address"
                  rows={3}
                  value={hr.address}
                  onChange={handleChange}
                  className="mt-1 focus:ring-blue-500 focus:border-blue-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"
                ></textarea>
              </div>
            </div>
            
            <div className="mt-6 flex items-center justify-end space-x-4">
              <button
                type="button"
                onClick={() => navigate('/hr/profile')}
                className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ProfileEdit;