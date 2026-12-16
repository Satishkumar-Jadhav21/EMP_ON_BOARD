
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/Layout/DashboardLayout';
import employeeService from '../../services/employeeService';
import taskService from '../../services/taskService';
import documentService from '../../services/documentService';
import progressService from '../../services/progressService';
import ChangePasswordModal from '../../components/Auth/ChangePasswordModal';
import authService from '../../services/authService';

const JADE_BLUE = '#005091';
const JADE_YELLOW = '#F7A900';

const Dashboard = ({ onLogout }) => {
  const [employee, setEmployee] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [progressData, setProgressData] = useState(null);
  const [recentActivities, setRecentActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showPasswordModal, setShowPasswordModal] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    const passwordChangeShown = localStorage.getItem('passwordChangePrompted');
    const currentUser = authService.getCurrentUser();
    if (currentUser && !passwordChangeShown) {
      setShowPasswordModal(true);
      localStorage.setItem('passwordChangePrompted', 'true');
    }
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        const employeeData = await employeeService.getCurrentEmployee();
        setEmployee(employeeData);

        const tasksData = await taskService.getMyTasks();
        setTasks(tasksData);

        const documentsData = await documentService.getMyDocuments();
        setDocuments(documentsData);

        const employeeId = employeeData?.id || tasksData?.[0]?.employeeId;
        if (employeeId) {
          await progressService.refreshProgress(employeeId);
          const progress = await progressService.getEmployeeProgress(employeeId);
          setProgressData(progress);
        }

        const taskActivities = tasksData.slice(0, 3).map(task => ({
          id: `task-${task.id}`,
          description: `${task.status === 'Completed' ? 'Completed' : 'Started'} task: ${task.title}`,
          date: new Date(task.status === 'Completed' ? task.completedAt : task.createdAt).toLocaleDateString(),
          time: new Date(task.status === 'Completed' ? task.completedAt : task.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          icon: task.status === 'Completed' ? 'bi-check-circle-fill text-green-500' : 'bi-hourglass-split text-blue-500'
        }));

        const docActivities = documentsData.slice(0, 3).map(doc => ({
          id: `doc-${doc.id}`,
          description: `${doc.status === 'Verified' ? 'Document verified' : 'Uploaded'}: ${doc.name}`,
          date: new Date(doc.status === 'Verified' ? doc.verifiedAt : doc.uploadedAt).toLocaleDateString(),
          time: new Date(doc.status === 'Verified' ? doc.verifiedAt : doc.uploadedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          icon: doc.status === 'Verified' ? 'bi-file-earmark-check text-green-500' : 'bi-file-earmark-arrow-up text-blue-500'
        }));

        const combined = [...taskActivities, ...docActivities]
          .sort((a, b) => new Date(`${b.date} ${b.time}`) - new Date(`${a.date} ${a.time}`))
          .slice(0, 5);

        setRecentActivities(combined);
      } catch (err) {
        console.error('Error fetching data:', err);
        setError('Failed to load dashboard. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const completedTasks = tasks.filter(t => t.status === 'Completed').length;
  const totalTasks = tasks.length || 1;
  const taskCompletionPercentage = Math.round((completedTasks / totalTasks) * 100);

  const verifiedDocs = documents.filter(d => d.status.toLowerCase() === 'verified').length;
  const TOTAL_REQUIRED_DOCUMENTS = 5;
  const documentVerificationPercentage = Math.min(100, Math.round((verifiedDocs / TOTAL_REQUIRED_DOCUMENTS) * 100));

  const overallProgressPercentage = progressData ? progressData.progressPercentage : employee?.onboardingProgress || 0;

  const getPriorityClass = (priority) => {
    switch (priority) {
      case 3: return { bg: 'bg-red-100', text: 'text-red-600' };
      case 2: return { bg: 'bg-yellow-100', text: 'text-yellow-600' };
      case 1: default: return { bg: 'bg-green-100', text: 'text-green-600' };
    }
  };

  const getPriorityText = (priority) => {
    switch (priority) {
      case 3: return 'High';
      case 2: return 'Medium';
      case 1: default: return 'Low';
    }
  };

  const handleCompleteTask = async (taskId) => {
    try {
      await taskService.updateTaskStatus(taskId, { status: 'Completed', completedAt: new Date() });
      setTasks(await taskService.getMyTasks());
      setEmployee(await employeeService.getCurrentEmployee());
    } catch (err) {
      console.error('Error completing task:', err);
      alert('Failed to update task.');
    }
  };

  const handleOpenPasswordModal = () => setShowPasswordModal(true);

  const upcomingTasks = tasks
    .filter(t => t.status !== 'Completed')
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
    .slice(0, 3);

  return (
    <DashboardLayout onLogout={onLogout}>
      <ChangePasswordModal
        isOpen={showPasswordModal}
        onClose={() => setShowPasswordModal(false)}
        userId={employee?.id}
      />

      <div className="space-y-6">

        {/* Welcome Banner */}
        <div className="bg-gradient-to-r from-blue-100 to-blue-50 p-6 rounded-2xl shadow-md flex flex-col md:flex-row justify-between items-center space-y-3 md:space-y-0">
          <div>
            <h2 className="text-xl font-bold text-blue-900">
              {loading ? 'Loading...' : `Welcome, ${employee?.firstName} ${employee?.lastName}!`}
            </h2>
            <p className="mt-1 text-gray-600">Track your onboarding, tasks, and training progress</p>
          </div>
        </div>

        {/* Action Buttons (Full Checklist Removed) */}
        <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-3">
          <button onClick={handleOpenPasswordModal} className="px-4 py-2 rounded-lg bg-yellow-100 text-black font-semibold shadow hover:shadow-md transition">
            <i className="bi bi-shield-lock mr-2"></i> Change Password
          </button>
          <button onClick={() => navigate('/employee/training')} className="px-4 py-2 rounded-lg bg-blue-200 text-blue-900 font-semibold shadow hover:shadow-md transition">
            <i className="bi bi-book mr-2"></i> Access Training Materials
          </button>
        </div>

        {/* Progress Cards */}
        {!loading && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-2xl shadow-md p-6 border-l-4 border-blue-700">
              <h3 className="text-lg font-semibold text-blue-900 mb-3">Overall Progress</h3>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div className="h-3 rounded-full transition-all duration-500" style={{ width: `${overallProgressPercentage}%`, backgroundColor: overallProgressPercentage >= 100 ? '#28a745' : JADE_BLUE }} />
              </div>
              <p className="mt-2 text-sm text-gray-500">{overallProgressPercentage}% complete</p>
            </div>

            <div className="bg-white rounded-2xl shadow-md p-6 hover:scale-105 transition transform border">
              <h3 className="text-lg font-semibold text-blue-900 mb-2">Tasks Completed</h3>
              <p className="text-2xl font-bold">{completedTasks}/{totalTasks}</p>
              <p className="text-sm text-gray-500">{taskCompletionPercentage}% complete</p>
            </div>

            <div className="bg-white rounded-2xl shadow-md p-6 hover:scale-105 transition transform border">
              <h3 className="text-lg font-semibold text-blue-900 mb-2">Documents Verified</h3>
              <p className="text-2xl font-bold">{verifiedDocs}/{TOTAL_REQUIRED_DOCUMENTS}</p>
              <p className="text-sm text-gray-500">{documentVerificationPercentage}% verified</p>
            </div>
          </div>
        )}

        {/* Upcoming Tasks + Recent Activities */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Upcoming Tasks */}
          {!loading && (
            <div className="lg:col-span-2 bg-white rounded-2xl shadow-md border overflow-hidden">
              <div className="px-6 py-4 flex justify-between items-center border-b border-gray-200">
                <h3 className="font-semibold text-blue-900">Upcoming Tasks</h3>
                <button onClick={() => navigate('/employee/tasks')} className="text-sm text-blue-900 font-medium">See all tasks</button>
              </div>
              <div className="px-6 py-4 space-y-4">
                {upcomingTasks.length === 0 ? (
                  <p className="text-gray-500 text-center">No pending tasks</p>
                ) : upcomingTasks.map(task => {
                  const priorityStyle = getPriorityClass(task.priority);
                  return (
                    <div key={task.id} className="p-4 border rounded-lg flex justify-between items-center hover:shadow-md transition">
                      <div>
                        <h4 className="text-gray-900 font-medium">{task.title}</h4>
                        <p className="text-sm text-gray-500">Due: {new Date(task.dueDate).toLocaleDateString()}</p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${priorityStyle.bg} ${priorityStyle.text}`}>{getPriorityText(task.priority)}</span>
                        <button onClick={() => handleCompleteTask(task.id)} className="px-3 py-1.5 rounded text-white bg-blue-700 text-xs font-semibold">Complete</button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Recent Activities */}
          {!loading && (
            <div className="bg-white rounded-2xl shadow-md border overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="font-semibold text-blue-900">Recent Activity</h3>
              </div>
              <div className="px-6 py-4 max-h-96 overflow-y-auto space-y-3">
                {recentActivities.length === 0 ? (
                  <p className="text-gray-500 text-center">No recent activity</p>
                ) : recentActivities.map(a => (
                  <div key={a.id} className="flex items-start space-x-3">
                    <i className={`bi ${a.icon} text-xl mt-1`}></i>
                    <div className="flex-1">
                      <div className="flex justify-between text-sm text-gray-500">
                        <span>{a.date}</span>
                        <span>{a.time}</span>
                      </div>
                      <p className="text-gray-700">{a.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      </div>
    </DashboardLayout>
  );
};

export default Dashboard;
