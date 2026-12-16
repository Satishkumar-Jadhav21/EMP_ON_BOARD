import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/Layout/DashboardLayout';
import employeeService from '../../services/employeeService';
import documentService from '../../services/documentService';
import taskService from '../../services/taskService';
import progressService from '../../services/progressService';

// Define a local function to process progress data without recalculating the percentage
const processProgressData = (progressData, documents = [], trainingMaterials = []) => {
  if (!progressData) return null;
  
  // Calculate document progress
  let documentPercentage = 0;
  if (documents && documents.length > 0) {
    const TOTAL_REQUIRED_DOCUMENTS = 5; // Fixed number of required documents
    // Use exact case matching to ensure accurate document counts
    const verifiedDocuments = documents.filter(doc => doc.status === 'Verified').length;
    // Calculate percentage based on fixed number of required documents
    documentPercentage = Math.round((verifiedDocuments / TOTAL_REQUIRED_DOCUMENTS) * 100);
  }
  
  // Calculate training progress
  let trainingPercentage = 0;
  if (trainingMaterials && trainingMaterials.length > 0) {
    const totalRequiredTraining = trainingMaterials.length;
    const completedTraining = trainingMaterials.filter(training => training.completed).length;
    trainingPercentage = Math.round((completedTraining / totalRequiredTraining) * 100);
  } else {
    // If no training materials specified, assume 100% to not affect calculation
    trainingPercentage = 100;
  }
  
  // Use the backend progress percentage directly without recalculating
  return {
    ...progressData,
    documentProgress: {
      percentage: documentPercentage
    },
    trainingProgress: {
      percentage: trainingPercentage
    }
  };
};

const Profile = ({ onLogout }) => {
  const [employee, setEmployee] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [progressData, setProgressData] = useState(null);
  const [combinedProgress, setCombinedProgress] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();

  // Define required training materials directly in the component for now
  // In a real app, this would come from an API
  const requiredTrainingMaterials = [
    {
      id: 1,
      title: 'Information Security Training',
      type: 'course',
      category: 'technical',
      completed: false,
      required: true
    },
    {
      id: 2,
      title: 'Code of Conduct',
      type: 'document',
      category: 'company-policy',
      completed: false,
      required: true
    },
    {
      id: 3,
      title: 'Workplace Health and Safety',
      type: 'video',
      category: 'compliance',
      completed: true,
      required: true
    }
  ];

  // This function fetches employee data
  const fetchEmployeeProfile = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Fetch current employee data
      const data = await employeeService.getCurrentEmployee();
      setEmployee(data);
      
      // Fetch employee's documents
      const documentsData = await documentService.getMyDocuments();
      setDocuments(documentsData);
      
      // Fetch progress data if we have employee ID
      if (data && data.id) {
        const progress = await progressService.getEmployeeProgress(data.id);
        setProgressData(progress);
      }
    } catch (err) {
      console.error('Error fetching employee profile:', err);
      setError('Failed to load your profile. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  // Initial fetch on mount
  useEffect(() => {
    fetchEmployeeProfile();
  }, []);

  // Refetch data when navigating back to the profile page
  useEffect(() => {
    if (location.pathname === '/employee/profile') {
      fetchEmployeeProfile();
    }
  }, [location]);

  // Calculate combined progress whenever dependencies change
  useEffect(() => {
    if (employee && progressData && documents.length > 0) {
      const combined = processProgressData(progressData, documents, requiredTrainingMaterials);
      setCombinedProgress(combined);
    }
  }, [employee, progressData, documents]);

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
            <h3 className="text-lg leading-6 font-medium text-gray-900">Employee Profile</h3>
            <p className="mt-1 max-w-2xl text-sm text-gray-500">Personal details and application.</p>
          </div>
          <div className="flex space-x-2">
            <button
              onClick={() => navigate('/employee/dashboard')}
              className="px-4 py-2 border border-gray-300 rounded text-gray-700 hover:bg-gray-50 transition-colors"
            >
              <i className="bi bi-arrow-left mr-1"></i> Back to Dashboard
            </button>
            <Link 
              to="/employee/profile/edit" 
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
                {employee?.firstName} {employee?.lastName}
              </dd>
            </div>
            <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500">Position</dt>
              <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                {employee?.position || 'Not specified'}
              </dd>
            </div>
            <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500">Department</dt>
              <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                {employee?.department || 'Not specified'}
              </dd>
            </div>
            <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500">Email address</dt>
              <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                {employee?.email}
              </dd>
            </div>
            <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500">Join date</dt>
              <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                {employee?.joinDate ? new Date(employee.joinDate).toLocaleDateString() : 'Not specified'}
              </dd>
            </div>
            <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500">Phone</dt>
              <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                {employee?.phone || 'Not specified'}
              </dd>
            </div>
            <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500">Address</dt>
              <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                {employee?.address || 'Not specified'}
              </dd>
            </div>
            <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500">Onboarding status</dt>
              <dd className="mt-1 text-sm sm:mt-0 sm:col-span-2">
                <div className="flex items-center">
                  <div className="mr-3">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                      (combinedProgress && combinedProgress.progressPercentage >= 100) || employee?.hasCompletedOnboarding 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {(combinedProgress && combinedProgress.progressPercentage >= 100) || employee?.hasCompletedOnboarding ? 'Complete' : 'In Progress'}
                    </span>
                  </div>
                  <div className="flex-grow">
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full ${
                          (combinedProgress && combinedProgress.progressPercentage >= 100) ? 'bg-green-600' : 'bg-blue-600'
                        }`} 
                        style={{ width: `${combinedProgress ? combinedProgress.progressPercentage : employee?.onboardingProgress || 0}%` }}
                      ></div>
                    </div>
                  </div>
                  <div className="ml-3 text-sm font-medium">
                    {combinedProgress ? combinedProgress.progressPercentage : employee?.onboardingProgress || 0}%
                  </div>
                </div>
                <p className="text-xs text-gray-500 mt-1">Combined task, document, and training progress</p>
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Profile;