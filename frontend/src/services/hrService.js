import api from './api';
import authService from './authService';

/**
 * Fetches the HR profile information either from the API or localStorage
 * This centralizes the HR profile fetching logic for use across the application
 */
const getHRProfile = async () => {
  try {
    // First try to get employee record from API (specifically for HR user)
    const response = await api.get('/employees/current');
    return response.data;
  } catch (error) {
    console.log('No HR record found in database, checking localStorage');
    
    // If API call fails, check localStorage for HR profile data
    const storedProfile = localStorage.getItem('hrProfile');
    const user = authService.getCurrentUser();
    
    if (storedProfile) {
      console.log('Found HR profile data in localStorage');
      const profileData = JSON.parse(storedProfile);
      return {
        firstName: profileData.firstName || user?.username || '',
        lastName: profileData.lastName || '',
        position: profileData.position || 'HR Manager',
        department: profileData.department || 'Human Resources',
        email: profileData.email || user?.email || '',
        phone: profileData.phone || '',
        address: profileData.address || ''
      };
    } else {
      // If no stored profile found, return default values
      return {
        firstName: user?.username || 'HR',
        lastName: '',
        position: 'HR Manager',
        department: 'Human Resources',
        email: user?.email || 'hr@company.com',
        phone: '',
        address: ''
      };
    }
  }
};

/**
 * Fetches all users with HR role from the database
 * Returns an array of HR users that employees can contact
 */
const getAllHRContacts = async () => {
  try {
    // Call the API endpoint to get all HR users
    const response = await api.get('/employees/hr-contacts');
    return response.data;
  } catch (error) {
    console.error('Error fetching HR contacts:', error);
    
    // If API call fails, fall back to the single HR profile
    try {
      const hrProfile = await getHRProfile();
      return [hrProfile]; // Return as array for consistency
    } catch (fallbackError) {
      console.error('Error in fallback to HR profile:', fallbackError);
      
      // Last resort fallback - return a default HR contact
      const user = authService.getCurrentUser();
      return [{
        id: 'default',
        firstName: 'HR',
        lastName: 'Department',
        position: 'HR Manager',
        department: 'Human Resources',
        email: 'hr@company.com',
        phone: '',
        address: ''
      }];
    }
  }
};

const hrService = {
  getHRProfile,
  getAllHRContacts
};

export default hrService;