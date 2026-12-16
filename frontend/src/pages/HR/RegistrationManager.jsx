import React, { useState, useEffect, useRef } from 'react';
import registrationService from '../../services/registrationService';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/Layout/DashboardLayout';

// Custom event name - must match the one defined in Dashboard.jsx
const REGISTRATION_APPROVED_EVENT = 'registration-approved';

const RegistrationManager = ({ onLogout }) => {
  const [registrationRequests, setRegistrationRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentRequest, setCurrentRequest] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [showResumeModal, setShowResumeModal] = useState(false);
  const [resumeDetails, setResumeDetails] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [filter, setFilter] = useState('pending');
  const [credentials, setCredentials] = useState(null);
  const [showCredentialsModal, setShowCredentialsModal] = useState(false);
  const processingRef = useRef(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchRegistrationRequests();
  }, [filter]);

  const fetchRegistrationRequests = async () => {
    try {
      setLoading(true);
      setError('');
      
      let requests;
      if (filter === 'pending') {
        requests = await registrationService.getPendingRequests();
      } else {
        requests = await registrationService.getAllRequests();
      }
      
      setRegistrationRequests(requests);
    } catch (err) {
      console.error('Error fetching registration requests:', err);
      setError('Failed to load registration requests. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id) => {
    if (processingRef.current) return;
    processingRef.current = true;
    try {
      setProcessing(true);
      setError('');
      
      const response = await registrationService.processRequest(id, { isApproved: true });
      
      // Update local state
      setRegistrationRequests(registrationRequests.map(req => 
        req.id === id ? { ...req, status: 'Approved' } : req
      ));
      
      setSuccessMessage('Registration request approved successfully.');
      setTimeout(() => setSuccessMessage(''), 5000); // Clear success message after 5 seconds
      
      // Store credentials to show in modal
      setCredentials({
        username: response.username,
        tempPassword: response.tempPassword
      });
      setShowCredentialsModal(true);
      
      // Dispatch custom event to notify Dashboard to refresh
      window.dispatchEvent(new CustomEvent(REGISTRATION_APPROVED_EVENT));
      
    } catch (err) {
      console.error('Error approving registration:', err);
      setError(`Failed to approve registration. ${err.response?.data?.message || err.message || 'Please try again.'}`);
      setTimeout(() => setError(''), 5000); // Clear error message after 5 seconds
    } finally {
      processingRef.current = false;
      setProcessing(false);
    }
  };

  const openRejectModal = (request) => {
    setCurrentRequest(request);
    setRejectionReason('');
    setShowRejectModal(true);
  };

  const handleReject = async () => {
    if (!currentRequest) return;
    if (processingRef.current) return;
    processingRef.current = true;
    
    try {
      setProcessing(true);
      setError(''); // Clear any previous errors
      
      await registrationService.processRequest(currentRequest.id, { 
        isApproved: false,
        rejectionReason: rejectionReason
      });
      
      // Update local state
      setRegistrationRequests(registrationRequests.map(req => 
        req.id === currentRequest.id ? { ...req, status: 'Rejected' } : req
      ));
      
      // Set success message and ensure it's visible
      setSuccessMessage('Registration request rejected successfully.');
      setTimeout(() => setSuccessMessage(''), 5000); // Clear success message after 5 seconds
      
      setShowRejectModal(false);
      setCurrentRequest(null);
      
    } catch (err) {
      console.error('Error rejecting registration:', err);
      setError(`Failed to reject registration. ${err.response?.data?.message || err.message || 'Please try again.'}`);
      setTimeout(() => setError(''), 5000); // Clear error message after 5 seconds
    } finally {
      processingRef.current = false;
      setProcessing(false);
    }
  };

  const handleViewResumeDetails = (request) => {
    if (request.resumeFileName) {
      try {
        // Log the raw data for debugging
        console.log('Raw resume details received:', {
          parsedSkills: request.parsedSkills,
          parsedExperience: request.parsedExperience,
          atsFeedback: request.atsFeedback,
          atsScore: request.atsScore
        });
        
        // Parse skills and experience from JSON with improved error handling
        let parsedSkills = [];
        let parsedExperience = [];
        
        try {
          if (request.parsedSkills) {
            // Handle both string JSON and array formats
            if (typeof request.parsedSkills === 'string') {
              parsedSkills = JSON.parse(request.parsedSkills);
            } else if (Array.isArray(request.parsedSkills)) {
              parsedSkills = request.parsedSkills;
            }
          }
        } catch (skillError) {
          console.error("Error parsing skills:", skillError);
          parsedSkills = [];
        }
        
        try {
          if (request.parsedExperience) {
            // Handle both string JSON and array formats
            if (typeof request.parsedExperience === 'string') {
              parsedExperience = JSON.parse(request.parsedExperience);
            } else if (Array.isArray(request.parsedExperience)) {
              parsedExperience = request.parsedExperience;
            }
          }
        } catch (expError) {
          console.error("Error parsing experience:", expError);
          parsedExperience = [];
        }
        
        // Log the parsed data for verification
        console.log('Parsed skills and experience:', { parsedSkills, parsedExperience });
        
        setResumeDetails({
          id: request.id,
          firstName: request.firstName,
          lastName: request.lastName,
          resumeFileName: request.resumeFileName,
          atsScore: request.atsScore,
          parsedSkills: parsedSkills,
          parsedExperience: parsedExperience,
          atsFeedback: request.atsFeedback || "No feedback available."
        });
        setShowResumeModal(true);
      } catch (error) {
        console.error("Error processing resume details:", error);
        setError("Failed to process resume data. Please try again.");
        setTimeout(() => setError(''), 5000);
      }
    } else {
      setError("No resume file available for this candidate.");
      setTimeout(() => setError(''), 5000);
    }
  };

  const  handleDownloadResume = async (id, fileName) => {
    try {
      console.log('Downloading resume with ID:', id, 'and filename:', fileName);
      const blob = await registrationService.downloadResume(id);
      
      // Check if blob exists and has data
      if (!blob || blob.size === 0) {
        throw new Error('Empty resume data received');
      }
      
      // Create a URL for the blob
      const url = window.URL.createObjectURL(blob);
      
      // Create a temporary anchor element to trigger the download
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName || 'resume.pdf'; // Add fallback filename
      a.style.display = 'none'; // Hide the element
      document.body.appendChild(a); 
      
      // Trigger the download
      a.click();
      
      // Cleanup
      setTimeout(() => {
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      }, 100);
    } catch (error) {
      console.error('Error downloading resume:', error);
      setError(`Failed to download resume: ${error.message || 'Please try again.'}`);
      setTimeout(() => setError(''), 5000); // Clear error message after 5 seconds
    }
  };

  const handleEmailRedirect = (email) => {
    if (!email) {
      setError("No email address available for this candidate.");
      setTimeout(() => setError(''), 5000);
      return;
    }
    
    // Create Gmail compose URL with recipient email pre-filled
    const gmailComposeUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}`;
    
    // Open in a new tab/window
    window.open(gmailComposeUrl, '_blank');
  };

  const getStatusBadgeClass = (status) => {
    switch (status.toLowerCase()) {
      case 'approved':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      case 'pending':
      default:
        return 'bg-yellow-100 text-yellow-800';
    }
  };

  const getATSScoreBadgeClass = (score) => {
    if (!score) return 'bg-gray-100 text-gray-800';
    
    if (score >= 85) return 'bg-green-100 text-green-800';
    if (score >= 70) return 'bg-blue-100 text-blue-800';
    return 'bg-yellow-100 text-yellow-800';
  };

  const handleCloseCredentialsModal = () => {
    setShowCredentialsModal(false);
    setCredentials(null);
  };

  const handleCloseResumeModal = (e) => {
    // Always stop propagation to prevent clicks from reaching the backdrop
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    
    setShowResumeModal(false);
    // Allow a short delay before clearing resume details to prevent UI flicker
    setTimeout(() => {
      setResumeDetails(null);
    }, 200);
  };

  return (
    <DashboardLayout onLogout={onLogout}>
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-semibold text-gray-900">Registration Management</h1>
          <div className="flex space-x-2">
            <button
              onClick={() => navigate('/hr/dashboard')}
              className="px-4 py-2 border border-gray-300 rounded text-gray-700 hover:bg-gray-50 transition-colors"
            >
              <i className="bi bi-arrow-left mr-1"></i> Back to Dashboard
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-4 rounded-md bg-red-50 p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 001.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">Error</h3>
                <div className="mt-2 text-sm text-red-700">
                  <p>{error}</p>
                </div>
              </div>
              <div className="ml-auto pl-3">
                <div className="-mx-1.5 -my-1.5">
                  <button
                    type="button"
                    onClick={() => setError('')}
                    className="inline-flex bg-red-50 rounded-md p-1.5 text-red-500 hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                  >
                    <span className="sr-only">Dismiss</span>
                    <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path d="M5 5l10 10M15 5 5 15" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {successMessage && (
          <div className="mb-4 rounded-md bg-green-50 p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 00-1.414 1.414l2 2a1 1 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-green-800">{successMessage}</p>
              </div>
              <div className="ml-auto pl-3">
                <div className="-mx-1.5 -my-1.5">
                  <button
                    type="button"
                    onClick={() => setSuccessMessage('')}
                    className="inline-flex bg-green-50 rounded-md p-1.5 text-green-500 hover:bg-green-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                  >
                    <span className="sr-only">Dismiss</span>
                    <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M4.293 4.293a1 1 011.414 0L10 8.586l4.293-4.293a1 1 111.414 1.414L11.414 10l4.293 4.293a1 1 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 01-1.414-1.414L8.586 10 4.293 5.707a1 1 010-1.414z" clipRule="evenodd" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="bg-white shadow overflow-hidden sm:rounded-lg mb-6">
          <div className="px-4 py-5 border-b border-gray-200 sm:px-6">
            <div className="flex justify-between items-center">
              <h3 className="text-lg leading-6 font-medium text-gray-900">
                Registration Requests
              </h3>
              <div className="flex items-center">
                <div className="relative inline-block text-left">
                  <select
                    className="block pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                  >
                    <option value="pending">Pending Requests</option>
                    <option value="all">All Requests</option>
                  </select>
                </div>
                <button 
                  onClick={() => fetchRegistrationRequests()}
                  disabled={loading}
                  className="ml-3 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  {loading ? 'Loading...' : 'Refresh'}
                </button>
              </div>
            </div>
          </div>
          <div className="overflow-x-auto">
            {loading ? (
              <div className="flex justify-center items-center p-8">
                <div className="loader">Loading...</div>
              </div>
            ) : registrationRequests.length === 0 ? (
              <div className="text-center p-8">
                <p className="text-gray-600">No registration requests found.</p>
              </div>
            ) : (
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Name
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Username & Email
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Position / Department
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      ATS Score
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Request Date
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {registrationRequests.map((request) => (
                    <tr key={request.id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="font-medium text-gray-900">
                            {request.firstName} {request.lastName}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{request.username}</div>
                        <div className="text-sm text-gray-500">{request.email}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{request.position || 'Not specified'}</div>
                        <div className="text-sm text-gray-500">{request.department || 'Not specified'}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {request.atsScore ? (
                          <div 
                            className={`cursor-pointer px-2 py-1 inline-flex text-sm leading-5 font-semibold rounded-full ${getATSScoreBadgeClass(request.atsScore)}`}
                            onClick={() => handleViewResumeDetails(request)}
                          >
                            {request.atsScore}/100
                          </div>
                        ) : (
                          <span className="text-sm text-gray-500">No score</span>
                        )}
                        {request.resumeFileName && (
                          <div className="mt-1 text-xs text-blue-600 cursor-pointer hover:underline" onClick={() => handleViewResumeDetails(request)}>
                            View resume details
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(request.requestDate).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span 
                          className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusBadgeClass(request.status)}`}
                        >
                          {request.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex justify-end space-x-2">
                          {/* Email Icon Button */}
                          <button
                            onClick={() => handleEmailRedirect(request.email)}
                            className="inline-flex items-center px-3 py-1.5 border border-blue-300 rounded-md bg-white text-blue-600 hover:bg-blue-50 hover:text-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
                            title="Send Email"
                          >
                            <i className="bi bi-envelope mr-1"></i>
                            Email
                          </button>
                          
                          {request.status.toLowerCase() === 'pending' && (
                            <div className="flex justify-end space-x-2">
                              <button
                                onClick={() => handleApprove(request.id)}
                                disabled={processing}
                                className="inline-flex items-center px-3 py-1.5 border border-green-500 rounded-md bg-white text-green-600 hover:bg-green-50 hover:text-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors"
                              >
                                <i className="bi bi-check-circle mr-1"></i>
                                Approve
                              </button>
                              <button
                                onClick={() => openRejectModal(request)}
                                disabled={processing}
                                className="inline-flex items-center px-3 py-1.5 border border-red-500 rounded-md bg-white text-red-600 hover:bg-red-50 hover:text-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors"
                              >
                                <i className="bi bi-x-circle mr-1"></i>
                                Reject
                              </button>
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Reject Modal */}
        {showRejectModal && (
          <div className="fixed z-50 inset-0 overflow-y-auto" onClick={(e) => {
            if (e.target === e.currentTarget) {
              setShowRejectModal(false);
            }
          }}>
            <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
              <div className="fixed inset-0 transition-opacity" aria-hidden="true">
                <div className="absolute inset-0 bg-gray-500 opacity-75"></div>
              </div>
              <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
              <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full"
                   style={{ position: 'relative', zIndex: 51 }}
                   onClick={(e) => e.stopPropagation()}>
                <div className="absolute top-0 right-0 pt-2 pr-2">
                  <button
                    type="button"
                    onClick={() => setShowRejectModal(false)}
                    className="bg-white rounded-md text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                  >
                    <span className="sr-only">Close</span>
                    <svg className="h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
                <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                  <div className="sm:flex sm:items-start">
                    <div className="mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-red-100 sm:mx-0 sm:h-10 sm:w-10">
                      <svg className="h-6 w-6 text-red-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </div>
                    <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left">
                      <h3 className="text-lg leading-6 font-medium text-gray-900">
                        Reject Registration Request
                      </h3>
                      <div className="mt-2">
                        <p className="text-sm text-gray-500">
                          Are you sure you want to reject the registration request from {currentRequest?.firstName} {currentRequest?.lastName}?
                        </p>
                        <div className="mt-4">
                          <label htmlFor="rejectionReason" className="block text-sm font-medium text-gray-700">
                            Rejection Reason (optional)
                          </label>
                          <textarea
                            id="rejectionReason"
                            name="rejectionReason"
                            rows="3"
                            value={rejectionReason}
                            onChange={(e) => setRejectionReason(e.target.value)}
                            className="mt-1 shadow-sm focus:ring-blue-500 focus:border-blue-500 block w-full sm:text-sm border-gray-300 rounded-md"
                          ></textarea>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                  <button
                    type="button"
                    onClick={handleReject}
                    disabled={processing}
                    className={`w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 ${processing ? 'bg-red-300' : 'bg-red-600 hover:bg-red-700'} text-base font-medium text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 sm:ml-3 sm:w-auto sm:text-sm relative z-10`}
                  >
                    {processing ? 'Processing...' : 'Reject'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowRejectModal(false)}
                    disabled={processing}
                    className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm relative z-10"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Credentials Modal */}
        {showCredentialsModal && credentials && (
          <div className="fixed z-50 inset-0 overflow-y-auto" onClick={(e) => {
            if (e.target === e.currentTarget) {
              handleCloseCredentialsModal();
            }
          }}>
            <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
              <div className="fixed inset-0 transition-opacity" aria-hidden="true">
                <div className="absolute inset-0 bg-gray-500 opacity-75"></div>
              </div>
              <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
              <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full"
                style={{ position: 'relative', zIndex: 51 }}
                onClick={(e) => e.stopPropagation()}>
                <div className="absolute top-0 right-0 pt-2 pr-2">
                  <button
                    type="button"
                    onClick={handleCloseCredentialsModal}
                    className="bg-white rounded-md text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                  >
                    <span className="sr-only">Close</span>
                    <svg className="h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
                <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                  <div className="sm:flex sm:items-start">
                    <div className="mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-green-100 sm:mx-0 sm:h-10 sm:w-10">
                      <svg className="h-6 w-6 text-green-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left">
                      <h3 className="text-lg leading-6 font-medium text-gray-900">
                        Registration Approved - User Credentials
                      </h3>
                      <div className="mt-2">
                        <p className="text-sm text-gray-500 mb-4">
                          The registration has been approved. Please save these credentials to provide to the user.
                        </p>
                        <div className="bg-gray-50 p-4 rounded-md">
                          <div className="mb-2">
                            <span className="font-medium">Username:</span> {credentials.username}
                          </div>
                          <div>
                            <span className="font-medium">Temporary Password:</span> {credentials.tempPassword}
                          </div>
                        </div>
                        <p className="text-sm text-gray-500 mt-4">
                          Make sure to securely share these credentials with the user. Once they log in, they should change their password.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                  <button
                    type="button"
                    onClick={handleCloseCredentialsModal}
                    className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 hover:bg-blue-700 text-base font-medium text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:ml-3 sm:w-auto sm:text-sm relative z-10"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Resume Details Modal */}
        {showResumeModal && resumeDetails && (
          <div className="fixed z-50 inset-0 overflow-y-auto" onClick={handleCloseResumeModal}>
            <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
              <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" aria-hidden="true"></div>
              
              {/* This element centers the modal */}
              <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
              
              <div 
                className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full"
                style={{ position: 'relative', zIndex: 51 }}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="absolute top-0 right-0 pt-2 pr-2">
                  <button
                    type="button"
                    onClick={handleCloseResumeModal}
                    className="bg-white rounded-md text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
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
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                    <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left w-full">
                      <h3 className="text-lg leading-6 font-medium text-gray-900">
                        Resume Details for {resumeDetails.firstName} {resumeDetails.lastName}
                      </h3>
                      <div className="mt-4">
                        <div className="flex justify-between items-center mb-4">
                          <span className="text-sm font-medium text-gray-500">Resume File:</span>
                          <span className="text-sm text-gray-900 mx-2 truncate max-w-[150px]">{resumeDetails.resumeFileName}</span>
                          <button
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              handleDownloadResume(resumeDetails.id, resumeDetails.resumeFileName);
                            }}
                            className="ml-2 inline-flex items-center px-2.5 py-1.5 border border-transparent text-xs font-medium rounded text-blue-700 bg-blue-100 hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                          >
                            Download Resume
                          </button>
                        </div>
                        
                        <div className="bg-gray-50 rounded-lg p-4 mb-4">
                          <div className="flex items-center">
                            <span className="text-sm font-medium text-gray-700 mr-2">ATS Score:</span>
                            <span 
                              className={`px-2 py-1 inline-flex text-sm leading-5 font-semibold rounded-full ${getATSScoreBadgeClass(resumeDetails.atsScore)}`}
                            >
                              {resumeDetails.atsScore}/100
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                  <button
                    type="button"
                    onClick={handleCloseResumeModal}
                    className="w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:mt-0 sm:w-auto sm:text-sm"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default RegistrationManager;
