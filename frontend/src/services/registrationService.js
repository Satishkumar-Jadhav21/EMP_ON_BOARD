import api from './api';

const registrationService = {
  /**
   * Submit a new registration request with resume
   * @param {Object} registrationData - The registration request data
   * @param {File} resumeFile - The resume file
   * @returns {Promise<Object>} - The created registration request with ATS score
   */
  submitRegistrationRequest: async (registrationData, resumeFile) => {
    try {
      // Create a FormData object for the full submission
      const formData = new FormData();
      
      // Add all registration data as form fields
      Object.keys(registrationData).forEach(key => {
        formData.append(key, registrationData[key]);
      });
      
      // Add the resume file - will be processed by the APY Hub API on the backend
      if (resumeFile) {
        formData.append('resumeFile', resumeFile);
      }
      
      // Set appropriate headers for multipart/form-data
      const config = {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      };
      
      // Submit the registration with resume
      const response = await api.post('/registration', formData, config);
      return response.data;
    } catch (error) {
      console.error('Error submitting registration request:', error);
      throw error;
    }
  },

  /**
   * Get all pending registration requests
   * @returns {Promise<Array>} - List of pending registration requests
   */
  getPendingRequests: async () => {
    try {
      const response = await api.get('/registration/pending');
      return response.data;
    } catch (error) {
      console.error('Error fetching pending registration requests:', error);
      throw error;
    }
  },

  /**
   * Get all registration requests (regardless of status)
   * @returns {Promise<Array>} - List of all registration requests
   */
  getAllRequests: async () => {
    try {
      const response = await api.get('/registration');
      return response.data;
    } catch (error) {
      console.error('Error fetching all registration requests:', error);
      throw error;
    }
  },

  /**
   * Process (approve/reject) a registration request
   * @param {number} id - The registration request ID
   * @param {Object} processingData - Contains isApproved flag and optional rejectionReason
   * @returns {Promise<Object>} - The processed registration request
   */
  processRequest: async (id, processingData) => {
    try {
      const response = await api.put(`/registration/${id}/process`, processingData);
      return response.data;
    } catch (error) {
      console.error('Error processing registration request:', error);
      throw error;
    }
  },

  /**
   * Get a single registration request by ID
   * @param {number} id - The registration request ID
   * @returns {Promise<Object>} - The registration request
   */
  getRequestById: async (id) => {
    try {
      const response = await api.get(`/registration/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching registration request:', error);
      throw error;
    }
  },
  
  /**
   * Download the resume for a specific registration
   * @param {number} id - The registration ID
   * @returns {Promise<Blob>} - Resume file as blob
   */
  downloadResume: async (id) => {
    try {
      const response = await api.get(`/registration/${id}/resume`, {
        responseType: 'blob'
      });
      return response.data;
    } catch (error) {
      console.error('Error downloading resume:', error);
      throw error;
    }
  }
};

export default registrationService;
