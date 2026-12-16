import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/Layout/DashboardLayout';
import documentService from '../../services/documentService';
import progressService from '../../services/progressService'; // Import the progress service

// Define the same constant used in Dashboard.jsx for consistency
const TOTAL_REQUIRED_DOCUMENTS = 5; // Fixed number of required documents

const DocumentVerifier = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const [filter, setFilter] = useState('all');
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [rejectingDocumentId, setRejectingDocumentId] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
  
  // Fetch all documents
  useEffect(() => {
    const fetchDocuments = async () => {
      try {
        setLoading(true);
        const data = await documentService.getAllDocuments();
        setDocuments(data);
      } catch (err) {
        console.error('Error fetching documents:', err);
        setError('Failed to load documents. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    
    fetchDocuments();
  }, []);

  // Filter documents based on status and sort by upload date (newest first)
  const filteredDocuments = React.useMemo(() => {
    // First, filter the documents based on status
    const filtered = filter === 'all' 
      ? [...documents] 
      : documents.filter(doc => doc.status.toLowerCase() === filter.toLowerCase());
    
    // Then sort by upload date - newest first
    return filtered.sort((a, b) => {
      return new Date(b.uploadedAt) - new Date(a.uploadedAt);
    });
  }, [documents, filter]);

  // Calculate verified document counts by employee
  const getVerifiedCountsByEmployee = () => {
    const countByEmployee = {};
    
    documents.forEach(doc => {
      if (!countByEmployee[doc.employeeId]) {
        countByEmployee[doc.employeeId] = {
          name: doc.employeeName,
          verified: 0,
          total: 0
        };
      }
      
      countByEmployee[doc.employeeId].total++;
      if (doc.status.toLowerCase() === 'verified') {
        countByEmployee[doc.employeeId].verified++;
      }
    });
    
    return countByEmployee;
  };

  const verifiedCountsByEmployee = getVerifiedCountsByEmployee();

  const handleVerify = async (id) => {
    try {
      setProcessing(true);
      
      // Get the document to determine the employee ID
      const docToVerify = documents.find(d => d.id === id);
      if (!docToVerify) {
        throw new Error("Document not found");
      }

      // Verify the document
      await documentService.verifyDocument(id, { status: 'Verified' });
      
      // Update local state
      setDocuments(documents.map(doc => 
        doc.id === id 
          ? { ...doc, status: 'Verified', verifiedAt: new Date().toISOString() } 
          : doc
      ));
      
      // Refresh progress for the employee to update overall completion
      await progressService.refreshProgress(docToVerify.employeeId);
      
      setSuccessMessage('Document verified successfully');
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      console.error('Error verifying document:', err);
      setError(`Failed to verify document. ${err.message || 'Please try again.'}`);
    } finally {
      setProcessing(false);
    }
  };

  const startRejection = (id) => {
    setRejectingDocumentId(id);
    setRejectionReason('');
    setError(null);
  };

  const cancelRejection = () => {
    setRejectingDocumentId(null);
    setRejectionReason('');
  };

  const handleReject = async (id) => {
    if (!rejectionReason.trim()) {
      setError('Please provide a rejection reason');
      return;
    }
    
    try {
      setProcessing(true);
      console.log(`Rejecting document ID ${id} with reason: "${rejectionReason}"`);
      
      // Get the document to determine the employee ID
      const docToReject = documents.find(d => d.id === id);
      if (!docToReject) {
        throw new Error("Document not found");
      }
      
      const payload = { 
        status: 'Rejected',
        rejectionReason: rejectionReason.trim()
      };
      
      // Call the API to reject the document
      await documentService.verifyDocument(id, payload);
      
      // Update local state
      setDocuments(prevDocs => prevDocs.map(doc => 
        doc.id === id 
          ? { 
              ...doc, 
              status: 'Rejected', 
              rejectionReason: rejectionReason.trim(),
              verifiedAt: new Date().toISOString() 
            } 
          : doc
      ));

      // Refresh progress for the employee to update overall completion
      await progressService.refreshProgress(docToReject.employeeId);
      
      // Success message
      setSuccessMessage('Document rejected successfully');
      setTimeout(() => setSuccessMessage(null), 3000);
      
      // Reset rejection state
      setRejectingDocumentId(null);
      setRejectionReason('');
      
    } catch (err) {
      console.error('Error rejecting document:', err);
      setError(`Failed to reject document: ${err.message || 'Unknown error occurred'}`);
    } finally {
      setProcessing(false);
    }
  };
  
  const resetStatus = async (id) => {
    try {
      setProcessing(true);
      
      // Get the document to determine the employee ID
      const docToReset = documents.find(d => d.id === id);
      if (!docToReset) {
        throw new Error("Document not found");
      }
      
      await documentService.verifyDocument(id, { status: 'Pending' });
      
      // Update local state
      setDocuments(documents.map(doc => 
        doc.id === id 
          ? { ...doc, status: 'Pending', rejectionReason: null, verifiedAt: null } 
          : doc
      ));
      
      // Refresh progress for the employee to update overall completion
      await progressService.refreshProgress(docToReset.employeeId);
      
      setSuccessMessage('Document status reset successfully');
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      console.error('Error resetting document status:', err);
      setError(`Failed to reset document status. ${err.message || 'Please try again.'}`);
    } finally {
      setProcessing(false);
    }
  };

  const handleDownload = async (id) => {
    try {
      setProcessing(true);
      await documentService.downloadDocument(id);
      // No need to process response - the service handles the download directly
    } catch (err) {
      console.error('Error downloading document:', err);
      setError(`Failed to download document. ${err.message || 'Please try again.'}`);
    } finally {
      setProcessing(false);
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status.toLowerCase()) {
      case 'verified':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <DashboardLayout user={user} onLogout={onLogout}>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        </div>
      </DashboardLayout>
    );
  }

  // Get statistics for the header
  const totalDocuments = documents.length;
  const pendingDocuments = documents.filter(d => d.status.toLowerCase() === 'pending').length;
  const verifiedDocuments = documents.filter(d => d.status.toLowerCase() === 'verified').length;
  const rejectedDocuments = documents.filter(d => d.status.toLowerCase() === 'rejected').length;

  return (
    <DashboardLayout user={user} onLogout={onLogout}>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center space-y-3 sm:space-y-0">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Document Verification</h2>
            <div className="mt-1 text-sm text-gray-500">
              Total: {totalDocuments} | Pending: {pendingDocuments} | Verified: {verifiedDocuments} | Rejected: {rejectedDocuments}
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={() => navigate('/hr/dashboard')}
              className="px-4 py-2 border border-gray-300 rounded text-gray-700 hover:bg-gray-50 transition-colors"
            >
              <i className="bi bi-arrow-left mr-1"></i> Back to Dashboard
            </button>
            <select
              id="statusFilter"
              className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              disabled={processing}
            >
              <option value="all">All Documents</option>
              <option value="pending">Pending</option>
              <option value="verified">Verified</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
        </div>
        
        {/* Success message */}
        {successMessage && (
          <div className="bg-green-50 border-l-4 border-green-400 p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm text-green-700">{successMessage}</p>
              </div>
            </div>
          </div>
        )}
        
        {/* Error message */}
        {error && (
          <div className="bg-red-50 border-l-4 border-red-400 p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm text-red-700">{error}</p>
              </div>
              <div className="ml-auto pl-3">
                <div className="-mx-1.5 -my-1.5">
                  <button
                    type="button"
                    className="inline-flex rounded-md p-1.5 text-red-500 hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                    onClick={() => setError(null)}
                  >
                    <span className="sr-only">Dismiss</span>
                    <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* No documents message */}
        {filteredDocuments.length === 0 && !loading && (
          <div className="bg-white rounded-lg shadow p-6 text-center">
            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <h3 className="mt-2 text-sm font-medium text-gray-900">No documents found</h3>
            <p className="mt-1 text-sm text-gray-500">
              {filter !== 'all' 
                ? `No documents with '${filter}' status were found.` 
                : 'No documents have been uploaded yet.'}
            </p>
          </div>
        )}

        {/* Documents table */}
        {filteredDocuments.length > 0 && (
          <div className="flex flex-col">
            <div className="-my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
              <div className="py-2 align-middle inline-block min-w-full sm:px-6 lg:px-8">
                <div className="shadow overflow-hidden border-b border-gray-200 sm:rounded-lg">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Employee
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Document
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Upload Date
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Status
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {filteredDocuments.map((doc) => (
                        <React.Fragment key={doc.id}>
                          <tr className={`${
                              doc.status.toLowerCase() === 'verified' ? 'bg-green-50' : 
                              doc.status.toLowerCase() === 'rejected' ? 'bg-red-50' : 
                              'hover:bg-gray-50'
                            }`}>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm font-medium text-gray-900">{doc.employeeName}</div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm text-gray-900">{doc.documentType}</div>
                              <div className="text-sm text-gray-500">{doc.name}</div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {new Date(doc.uploadedAt).toLocaleDateString()}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusBadgeClass(doc.status)}`}>
                                {doc.status}
                              </span>
                              {doc.rejectionReason && (
                                <p className="text-xs text-red-500 mt-1">{doc.rejectionReason}</p>
                              )}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                              <button 
                                className="inline-flex items-center px-3 py-1.5 border border-blue-500 rounded-md bg-white text-blue-600 hover:bg-blue-50 hover:text-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors mr-2"
                                onClick={() => handleDownload(doc.id)}
                                disabled={processing}
                              >
                                <i className="bi bi-download mr-1"></i>
                                Download
                              </button>
                              {doc.status.toLowerCase() === 'pending' && (
                                <>
                                  <button 
                                    className="inline-flex items-center px-3 py-1.5 border border-green-500 rounded-md bg-white text-green-600 hover:bg-green-50 hover:text-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors mr-2"
                                    onClick={() => handleVerify(doc.id)}
                                    disabled={processing || rejectingDocumentId}
                                  >
                                    <i className="bi bi-check-circle mr-1"></i>
                                    Verify
                                  </button>
                                  <button 
                                    className="inline-flex items-center px-3 py-1.5 border border-red-500 rounded-md bg-white text-red-600 hover:bg-red-50 hover:text-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors"
                                    onClick={() => startRejection(doc.id)}
                                    disabled={processing || rejectingDocumentId}
                                  >
                                    <i className="bi bi-x-circle mr-1"></i>
                                    Reject
                                  </button>
                                </>
                              )}
                              {(doc.status.toLowerCase() === 'verified' || doc.status.toLowerCase() === 'rejected') && (
                                <button 
                                  className="inline-flex items-center px-3 py-1.5 border border-yellow-500 rounded-md bg-white text-yellow-600 hover:bg-yellow-50 hover:text-yellow-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-500 transition-colors"
                                  onClick={() => resetStatus(doc.id)}
                                  disabled={processing || rejectingDocumentId}
                                >
                                  <i className="bi bi-arrow-counterclockwise mr-1"></i>
                                  Reset
                                </button>
                              )}
                            </td>
                          </tr>
                          {rejectingDocumentId === doc.id && (
                            <tr className="bg-red-50">
                              <td colSpan="5" className="px-6 py-4">
                                <div className="flex flex-col">
                                  <label htmlFor="rejectionReason" className="block text-sm font-medium text-gray-700 mb-2">
                                    Rejection Reason <span className="text-red-500">*</span>
                                  </label>
                                  <textarea
                                    id="rejectionReason"
                                    rows="3"
                                    className="shadow-sm focus:ring-red-500 focus:border-red-500 block w-full sm:text-sm border-gray-300 rounded-md mb-3"
                                    placeholder="Please provide a reason for rejecting this document"
                                    value={rejectionReason}
                                    onChange={(e) => setRejectionReason(e.target.value)}
                                    disabled={processing}
                                  ></textarea>
                                  <div className="flex justify-end space-x-3">
                                    <button
                                      type="button"
                                      className="inline-flex items-center px-3 py-1.5 border border-gray-300 rounded-md bg-white text-gray-700 hover:bg-gray-50 hover:text-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors"
                                      onClick={cancelRejection}
                                      disabled={processing}
                                    >
                                      <i className="bi bi-x mr-1"></i>
                                      Cancel
                                    </button>
                                    <button
                                      type="button"
                                      className="inline-flex items-center px-3 py-1.5 border border-red-500 rounded-md bg-red-600 text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors disabled:opacity-50"
                                      onClick={() => handleReject(doc.id)}
                                      disabled={processing || !rejectionReason.trim()}
                                    >
                                      <i className="bi bi-check-lg mr-1"></i>
                                      {processing ? 'Processing...' : 'Reject Document'}
                                    </button>
                                  </div>
                                </div>
                              </td>
                            </tr>
                          )}
                        </React.Fragment>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}
        
        {/* Verification Progress Section - Moved after document table */}
        {filteredDocuments.length > 0 && Object.keys(verifiedCountsByEmployee).length > 0 && (
          <div className="bg-white shadow rounded-lg p-6 mb-6 mt-8">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              <i className="bi bi-bar-chart-line-fill mr-2 text-blue-600"></i>
              Document Verification Progress
            </h3>
            <div className="space-y-6">
              {Object.entries(verifiedCountsByEmployee).map(([employeeId, data]) => {
                const verificationPercentage = Math.min(100, Math.round((data.verified / TOTAL_REQUIRED_DOCUMENTS) * 100));
                let progressColorClass = "bg-blue-600";
                if (verificationPercentage === 100) {
                  progressColorClass = "bg-green-600";
                } else if (verificationPercentage < 30) {
                  progressColorClass = "bg-red-500";
                } else if (verificationPercentage < 70) {
                  progressColorClass = "bg-yellow-500";
                }
                
                return (
                  <div key={employeeId} className="border border-gray-200 rounded-lg p-4 transition hover:shadow-md">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-md font-medium text-gray-900">{data.name}</span>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                        verificationPercentage === 100 
                          ? 'bg-green-100 text-green-800' 
                          : verificationPercentage > 0
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-gray-100 text-gray-800'
                      }`}>
                        {verificationPercentage === 100 ? 'Complete' : 'In Progress'}
                      </span>
                    </div>
                    <div className="flex justify-between mb-1">
                      <span className="text-sm font-medium text-gray-700">
                        {data.verified >= TOTAL_REQUIRED_DOCUMENTS ? TOTAL_REQUIRED_DOCUMENTS : data.verified} of {TOTAL_REQUIRED_DOCUMENTS} documents verified
                      </span>
                      <span className="text-sm font-medium text-gray-700">
                        {verificationPercentage}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div 
                        className={`h-3 rounded-full transition-all ease-in-out duration-500 ${progressColorClass}`}
                        style={{ width: `${verificationPercentage}%` }}
                      ></div>
                    </div>
                    <div className="mt-3 flex justify-between text-xs text-gray-500">
                      <div className="flex items-center">
                        <i className="bi bi-calendar-check mr-1"></i>
                        <span>Total documents: {data.total}</span>
                      </div>
                      <div className="flex items-center">
                        <i className="bi bi-check-circle-fill mr-1 text-green-600"></i>
                        <span>Verified: {data.verified}</span>
                      </div>
                      <div className="flex items-center">
                        <i className="bi bi-hourglass-split mr-1 text-yellow-600"></i>
                        <span>Pending: {data.total - data.verified}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Required Documents Section */}
        <div className="bg-white shadow px-4 py-5 sm:rounded-lg sm:p-6">
          <h3 className="text-lg font-medium leading-6 text-gray-900 mb-4">Required Documents List</h3>
          <p className="text-sm text-gray-500 mb-4">
            Each employee must upload and have verified these {TOTAL_REQUIRED_DOCUMENTS} required documents to complete onboarding.
          </p>
          <ul className="space-y-4">
            <li className="flex items-start">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V7z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3 text-sm">
                <p className="text-gray-700 font-medium">ID Proof</p>
                <p className="text-gray-500">Government-issued ID, passport, or driver's license</p>
              </div>
            </li>
            <li className="flex items-start">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V7z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3 text-sm">
                <p className="text-gray-700 font-medium">Address Proof</p>
                <p className="text-gray-500">Utility bill, bank statement, or rental agreement</p>
              </div>
            </li>
            <li className="flex items-start">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V7z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3 text-sm">
                <p className="text-gray-700 font-medium">Tax Forms</p>
                <p className="text-gray-500">W-4, I-9, state tax withholding forms</p>
              </div>
            </li>
            <li className="flex items-start">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V7z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3 text-sm">
                <p className="text-gray-700 font-medium">Educational Certificates</p>
                <p className="text-gray-500">All educational certificates should be submitted in a single combined PDF file</p>
              </div>
            </li>
            <li className="flex items-start">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V7z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3 text-sm">
                <p className="text-gray-700 font-medium">Banking Information</p>
                <p className="text-gray-500">Direct deposit form with voided check or bank statement</p>
              </div>
            </li>
          </ul>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default DocumentVerifier;