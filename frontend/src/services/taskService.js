import api from './api';

const getAllTasks = async () => {
  try {
    const response = await api.get('/tasks');
    return response.data;
  } catch (error) {
    throw error.response?.data || 'An error occurred while fetching tasks';
  }
};

const getTasksByEmployee = async (employeeId) => {
  try {
    const response = await api.get(`/tasks/employee/${employeeId}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || 'An error occurred while fetching employee tasks';
  }
};

const getMyTasks = async () => {
  try {
    const response = await api.get('/tasks/my-tasks');
    return response.data;
  } catch (error) {
    throw error.response?.data || 'An error occurred while fetching your tasks';
  }
};

const getTask = async (id) => {
  try {
    const response = await api.get(`/tasks/${id}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || 'An error occurred while fetching task details';
  }
};

const createTask = async (taskData) => {
  try {
    const response = await api.post('/tasks', taskData);
    return response.data;
  } catch (error) {
    throw error.response?.data || 'An error occurred while creating the task';
  }
};

const updateTask = async (id, taskData) => {
  try {
    const response = await api.put(`/tasks/${id}`, taskData);
    return response.data;
  } catch (error) {
    throw error.response?.data || 'An error occurred while updating the task';
  }
};

// Implement retry logic for updateTaskStatus
const updateTaskStatus = async (id, statusData, retries = 3, delay = 1000) => {
  try {
    const response = await api.put(`/tasks/${id}/status`, statusData);
    return response.data;
  } catch (error) {
    console.error(`Error updating task ${id} status to ${statusData.status}:`, error);
    
    // If we have retries left and it's a timeout or network error, retry
    if (retries > 0 && (error.code === 'ECONNABORTED' || !error.response)) {
      console.log(`Retrying update task status (${retries} retries left)...`);
      // Wait before retrying
      await new Promise(resolve => setTimeout(resolve, delay));
      // Retry with one less retry and increased delay
      return updateTaskStatus(id, statusData, retries - 1, delay * 1.5);
    }

    // If it's not a timeout or we're out of retries, throw the error
    throw error.response?.data || 'An error occurred while updating task status';
  }
};

const deleteTask = async (id) => {
  try {
    const response = await api.delete(`/tasks/${id}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || 'An error occurred while deleting the task';
  }
};

const taskService = {
  getAllTasks,
  getTasksByEmployee,
  getMyTasks,
  getTask,
  createTask,
  updateTask,
  updateTaskStatus,
  deleteTask
};

export default taskService;