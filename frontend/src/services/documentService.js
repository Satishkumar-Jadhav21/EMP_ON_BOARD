import api from './api';

const getAllDocuments = async () => {
  try {
    const response = await api.get('/documents');
    return response.data;
  } catch (error) {
    throw error.response?.data || 'An error occurred while fetching documents';
  }
};

const getDocumentsByEmployee = async (employeeId) => {
  try {
    const response = await api.get(`/documents/employee/${employeeId}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || 'An error occurred while fetching employee documents';
  }
};

const getMyDocuments = async () => {
  try {
    const response = await api.get('/documents/my-documents');
    return response.data;
  } catch (error) {
    throw error.response?.data || 'An error occurred while fetching your documents';
  }
};

const getDocument = async (id) => {
  try {
    const response = await api.get(`/documents/${id}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || 'An error occurred while fetching document details';
  }
};

const uploadDocument = async (documentData, file) => {
  try {
    const formData = new FormData();
    formData.append('Name', documentData.name);
    formData.append('DocumentType', documentData.documentType);
    formData.append('EmployeeId', documentData.employeeId);
    formData.append('file', file);
    
    // Log the form data to debug
    console.log('Uploading document with form data:', {
      name: documentData.name,
      documentType: documentData.documentType,
      employeeId: documentData.employeeId,
      fileSize: file.size,
      fileName: file.name
    });
    
    // Make sure Content-Type is not set for FormData (browser will set it with boundary)
    const response = await api.post('/documents/upload', formData, {
      headers: {
        'Content-Type': undefined
      }
    });
    
    console.log('Upload response:', response);
    return response.data;
  } catch (error) {
    console.error('Upload error details:', error);
    throw error.response?.data || 'An error occurred while uploading the document';
  }
};

const verifyDocument = async (id, verifyData) => {
  try {
    console.log(`Verifying document ${id} with data:`, verifyData);
    
    // Ensure proper data structure for API
    const payload = {
      status: verifyData.status,
      rejectionReason: verifyData.status === 'Rejected' ? verifyData.rejectionReason : null
    };
    
    const response = await api.put(`/documents/${id}/verify`, payload);
    console.log(`Verification response for document ${id}:`, response);
    
    return response.data;
  } catch (error) {
    console.error(`Error verifying document ${id}:`, error);
    throw error.response?.data || error.message || 'An error occurred while verifying the document';
  }
};

const downloadDocument = async (id) => {
  try {
    // First check if the document exists and is valid
    await getDocument(id);
    
    // Use the token from API instance to maintain security
    const token = localStorage.getItem('token');
    if (!token) {
      throw new Error('Authentication token not found');
    }
    
    // Create a download URL with proper authentication
    const url = `${api.defaults.baseURL}/documents/${id}/download`;
    
    // Open the document in a new tab with authentication header
    const link = document.createElement('a');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    
    // Append the token as a query parameter for authentication
    link.href = `${link.href}?token=${encodeURIComponent(token)}`;
    
    // Simulate click to start download
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    return true;
  } catch (error) {
    console.error('Download error:', error);
    throw error.response?.data || error.message || 'An error occurred while downloading the document';
  }
};

const deleteDocument = async (id) => {
  try {
    const response = await api.delete(`/documents/${id}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || 'An error occurred while deleting the document';
  }
};

const documentService = {
  getAllDocuments,
  getDocumentsByEmployee,
  getMyDocuments,
  getDocument,
  uploadDocument,
  verifyDocument,
  downloadDocument,
  deleteDocument
};

export default documentService;