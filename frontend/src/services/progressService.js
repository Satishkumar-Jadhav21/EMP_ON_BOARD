import api from './api';

/**
 * Calculate stats for documents and training, but use backend progress percentage
 * @param {object} progressData - Progress data from API
 * @param {array} documents - Document data
 * @param {array} trainingMaterials - Training materials data
 * @returns {object} Progress data with additional stats
 */
export const calculateCombinedProgress = (progressData, documents = [], trainingMaterials = []) => {
  if (!progressData) return null;
  
  // Calculate document progress
  let documentPercentage = 0;
  if (documents && documents.length > 0) {
    const TOTAL_REQUIRED_DOCUMENTS = 5; // Fixed number of required documents
    // Make case-insensitive by converting status to lowercase
    const verifiedDocuments = documents.filter(doc => doc.status.toLowerCase() === 'verified').length;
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
  
  // Use backend progress percentage directly without recalculating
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

const progressService = {
  /**
   * Get progress summary data for HR dashboard
   * @returns {Promise} Progress summary data
   */
  getProgressSummary: async () => {
    try {
      const response = await api.get('/Progress/summary');
      return response.data;
    } catch (error) {
      console.error('Error fetching progress summary:', error);
      throw error;
    }
  },
  
  /**
   * Get all progress trackers (HR users)
   * @returns {Promise} List of progress trackers
   */
  getAllProgress: async () => {
    try {
      const response = await api.get('/Progress');
      return response.data;
    } catch (error) {
      console.error('Error fetching progress trackers:', error);
      throw error;
    }
  },
  
  /**
   * Get progress tracker for a specific employee
   * @param {number} employeeId - Employee ID
   * @returns {Promise} Progress tracker data for employee
   */
  getEmployeeProgress: async (employeeId) => {
    try {
      const response = await api.get(`/Progress/employee/${employeeId}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching progress for employee ${employeeId}:`, error);
      throw error;
    }
  },
  
  /**
   * Refresh/recalculate progress for an employee
   * @param {number} employeeId - Employee ID
   * @returns {Promise} Success message
   */
  refreshProgress: async (employeeId) => {
    try {
      const response = await api.post(`/Progress/refresh/${employeeId}`);
      return response.data;
    } catch (error) {
      console.error(`Error refreshing progress for employee ${employeeId}:`, error);
      throw error;
    }
  }
};

export default progressService;