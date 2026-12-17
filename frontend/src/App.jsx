import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import authService from './services/authService';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Auth
import Login from './pages/Auth/Login';
import ResetPassword from './pages/Auth/ResetPassword';

// HR Pages
import HRDashboard from './pages/HR/Dashboard';
import EmployeeList from './pages/HR/EmployeeList';
import EmployeeAdd from './pages/HR/EmployeeAdd';
import EmployeeDetail from './pages/HR/EmployeeDetail';
import EmployeeEdit from './pages/HR/EmployeeEdit';
import TaskManager from './pages/HR/TaskManager';
import DocumentVerifier from './pages/HR/DocumentVerifier';
import ProgressDashboard from './pages/HR/ProgressDashboard';
import RegistrationManager from './pages/HR/RegistrationManager';
import HRProfile from './pages/HR/Profile';
import HRProfileEdit from './pages/HR/ProfileEdit';

// Employee Pages
import EmployeeDashboard from './pages/Employee/Dashboard';
import TaskChecklist from './pages/Employee/TaskChecklist';
import UploadDocuments from './pages/Employee/UploadDocuments';
import TrainingMaterial from './pages/Employee/TrainingMaterial';
import MyProgress from './pages/Employee/MyProgress';
import EmployeeProfile from './pages/Employee/Profile';
import EmployeeProfileEdit from './pages/Employee/ProfileEdit';
import ContactHR from './pages/Employee/ContactHR';

// Components
import ProtectedRoute from './components/ProtectedRoute';
import AiAssistant from './components/AiAssistant';

function App() {
  // Enhanced logout handler with complete cleanup
  const handleLogout = () => {
    // Clear authentication data
    authService.logout();
    
    // Clear any additional storage that could maintain state
    sessionStorage.clear();
    
    // Use replace option to prevent back navigation to authenticated routes
    window.location.replace('/login');
  };

  return (
    <Router>
      <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} />
      <Routes>
        {/* Public Route */}
        <Route 
          path="/login" 
          element={
            authService.isAuthenticated() ? (
              <Navigate to={
                authService.isHR() ? '/hr/dashboard' : '/employee/dashboard'
              } />
            ) : (
              <Login />
            )
          } 
        />
        <Route path="/reset-password" element={<ResetPassword />} />

        {/* HR Routes */}
        <Route path="/hr" element={<ProtectedRoute requiredRole="HR" />}>
          <Route path="dashboard" element={<HRDashboard onLogout={handleLogout} />} />
          <Route path="employees" element={<EmployeeList onLogout={handleLogout} />} />
          <Route path="employees/add" element={<EmployeeAdd onLogout={handleLogout} />} />
          <Route path="employees/:id" element={<EmployeeDetail onLogout={handleLogout} />} />
          <Route path="employees/:id/edit" element={<EmployeeEdit onLogout={handleLogout} />} />
          <Route path="tasks" element={<TaskManager onLogout={handleLogout} />} />
          <Route path="documents" element={<DocumentVerifier onLogout={handleLogout} />} />
          <Route path="progress" element={<ProgressDashboard onLogout={handleLogout} />} />
          <Route path="registration" element={<RegistrationManager onLogout={handleLogout} />} />
          <Route path="profile" element={<HRProfile onLogout={handleLogout} />} />
          <Route path="profile/edit" element={<HRProfileEdit onLogout={handleLogout} />} />
        </Route>

        {/* Employee Routes */}
        <Route path="/employee" element={<ProtectedRoute requiredRole="Employee" />}>
          <Route path="dashboard" element={<EmployeeDashboard onLogout={handleLogout} />} />
          <Route path="tasks" element={<TaskChecklist onLogout={handleLogout} />} />
          <Route path="upload" element={<UploadDocuments onLogout={handleLogout} />} />
          <Route path="training" element={<TrainingMaterial onLogout={handleLogout} />} />
          <Route path="progress" element={<MyProgress onLogout={handleLogout} />} />
          <Route path="contact-hr" element={<ContactHR onLogout={handleLogout} />} />
          <Route path="profile" element={<EmployeeProfile onLogout={handleLogout} />} />
          <Route path="profile/edit" element={<EmployeeProfileEdit onLogout={handleLogout} />} />
        </Route>

        {/* Default Redirect */}
        <Route path="/" element={<Navigate to={authService.isAuthenticated() ? 
          (authService.isHR() ? '/hr/dashboard' : '/employee/dashboard') : 
          '/login'} />} 
        />
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
      {authService.isAuthenticated() && <AiAssistant />}
    </Router>
  );
}

export default App;

