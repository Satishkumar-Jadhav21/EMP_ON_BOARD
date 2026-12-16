import api from './api';

const getAllEmployees = async () => {
  try {
    const response = await api.get('/employees');
    return response.data;
  } catch (error) {
    throw error.response?.data || 'An error occurred while fetching employees';
  }
};

const getEmployee = async (id) => {
  try {
    const response = await api.get(`/employees/${id}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || 'An error occurred while fetching employee details';
  }
};

const getCurrentEmployee = async () => {
  try {
    const response = await api.get('/employees/current');
    return response.data;
  } catch (error) {
    // Specifically handle 404 errors with a custom message
    if (error.response && error.response.status === 404) {
      const notFoundError = new Error('Employee record not found');
      notFoundError.isNotFound = true;
      throw notFoundError;
    }
    throw error.response?.data || 'An error occurred while fetching your details';
  }
};

const updateEmployee = async (id, employeeData) => {
  try {
    const response = await api.put(`/employees/${id}`, employeeData);
    return response.data;
  } catch (error) {
    throw error.response?.data || 'An error occurred while updating employee';
  }
};

const createEmployee = async (employeeData) => {
  try {
    const response = await api.post('/employees', employeeData);
    return response.data;
  } catch (error) {
    throw error.response?.data || 'An error occurred while creating employee';
  }
};

const getEmployeesForTasks = async () => {
  try {
    const response = await api.get('/employees/for-tasks');
    return response.data;
  } catch (error) {
    throw error.response?.data || 'An error occurred while fetching employees for task assignment';
  }
};

const deleteEmployee = async (id) => {
  try {
    await api.delete(`/employees/${id}`);
    return true;
  } catch (error) {
    throw error.response?.data || 'An error occurred while deleting employee';
  }
};

const employeeService = {
  getAllEmployees,
  getEmployeesForTasks,
  getEmployee,
  getCurrentEmployee,
  updateEmployee,
  createEmployee,
  deleteEmployee
};

export default employeeService;