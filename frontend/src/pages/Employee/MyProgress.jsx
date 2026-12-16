import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/Layout/DashboardLayout';
import progressService from '../../services/progressService';
import taskService from '../../services/taskService';
import documentService from '../../services/documentService';

// JADE Global brand colors
const JADE_BLUE = '#005091';
const JADE_YELLOW = '#F7A900';

function MyProgress({ onLogout }) {
  const navigate = useNavigate();
  const [progress, setProgress] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [trainingMaterials, setTrainingMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [activeTab, setActiveTab] = useState('all');

  // Define required training materials directly in the component for now
  // In a real app, this would come from an API
  const requiredTrainingMaterials = [
    {
      id: 1,
      title: 'Information Security Training',
      description: 'Essential security practices to protect company and customer data.',
      type: 'course',
      category: 'compliance',
      duration: '45 min',
      completed: false,
      required: true,
      link: '#',
    },
    {
      id: 2,
      title: 'Code of Conduct',
      description: 'Our ethical guidelines and professional conduct expectations.',
      type: 'document',
      category: 'compliance',
      duration: '20 min read',
      completed: false,
      required: true,
      link: '#',
    },
    {
      id: 3,
      title: 'Workplace Health and Safety',
      description: 'Guidelines for maintaining a safe and healthy work environment.',
      type: 'video',
      category: 'compliance',
      duration: '25 min',
      completed: true,
      required: true,
      link: '#',
    }
  ];

  // Function to fetch progress data
  const fetchProgressData = async () => {
    try {
      // Don't show loading indicator for background refresh
      if (loading === false) {
        setLastUpdated(new Date());
      }
      
      // First get the employee's tasks
      const tasksData = await taskService.getMyTasks();
      setTasks(tasksData);
      
      // Get employee's documents
      const documentsData = await documentService.getMyDocuments();
      setDocuments(documentsData);

      // Then get the progress data (this will ensure it's up-to-date)
      if (tasksData && tasksData.length > 0) {
        const employeeId = tasksData[0].employeeId;
        // Refresh progress to ensure it's up-to-date
        await progressService.refreshProgress(employeeId);
        const progressData = await progressService.getEmployeeProgress(employeeId);
        setProgress(progressData);
      }
    } catch (err) {
      console.error('Error fetching progress data:', err);
      if (loading) { // Only show error for initial load, not background refresh
        setError('Failed to load your progress data. Please try again later.');
      }
    } finally {
      if (loading) { // Only update loading for initial load
        setLoading(false);
      }
    }
  };

  // Get priority badge styling
  const getPriorityBadge = (priority) => {
    switch (priority) {
      case 3:
        return { text: 'High', class: 'bg-red-100 text-red-800' };
      case 2:
        return { text: 'Medium', class: 'bg-yellow-100 text-yellow-800' };
      case 1:
      default:
        return { text: 'Low', class: 'bg-green-100 text-green-800' };
    }
  };

  // Get status badge styling
  const getStatusBadge = (status) => {
    switch (status) {
      case 'Completed':
        return { text: 'Completed', class: 'bg-green-100 text-green-800' };
      case 'In Progress':
        return { text: 'In Progress', class: 'bg-blue-100 text-blue-800' };
      case 'Pending':
        return { text: 'Pending', class: 'bg-yellow-100 text-yellow-800' };
      default:
        return { text: status, class: 'bg-gray-100 text-gray-800' };
    }
  };

  // Calculate days remaining or days overdue
  const getDaysStatus = (dueDate) => {
    const today = new Date();
    const due = new Date(dueDate);
    const diffTime = due - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) {
      return { text: `${Math.abs(diffDays)} days overdue`, class: 'text-red-600' };
    } else if (diffDays === 0) {
      return { text: 'Due today', class: 'text-orange-600 font-medium' };
    } else if (diffDays === 1) {
      return { text: 'Due tomorrow', class: 'text-orange-600' };
    } else {
      return { text: `${diffDays} days remaining`, class: 'text-green-600' };
    }
  };

  // Handle task status update
  const handleTaskStatusUpdate = async (taskId, newStatus) => {
    try {
      await taskService.updateTaskStatus(taskId, { 
        status: newStatus,
        completedAt: newStatus === 'Completed' ? new Date().toISOString() : null
      });
      
      // Refresh data after updating
      await fetchProgressData();
    } catch (err) {
      console.error('Error updating task status:', err);
      setError(`Failed to update task. ${err.message || 'Please try again.'}`);
      setTimeout(() => setError(null), 3000);
    }
  };

  // Initial data load
  useEffect(() => {
    fetchProgressData();
  }, []);

  // Set up auto-refresh for progress data every 30 seconds
  useEffect(() => {
    const refreshInterval = setInterval(() => {
      fetchProgressData();
    }, 30000); // Refresh every 30 seconds
    
    return () => clearInterval(refreshInterval);
  }, []);

  // Separate completed and remaining tasks
  const completedTasks = tasks.filter(task => task.status === 'Completed');
  const remainingTasks = tasks.filter(task => task.status !== 'Completed');
  
  // Sort remaining tasks by due date (most urgent first)
  const sortedRemainingTasks = [...remainingTasks].sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
  
  // Sort completed tasks by completion date (most recent first)
  const sortedCompletedTasks = [...completedTasks].sort((a, b) => new Date(b.completedAt || b.dueDate) - new Date(a.completedAt || a.dueDate));

  // Get tasks based on active tab
  const getFilteredTasks = () => {
    switch (activeTab) {
      case 'completed':
        return sortedCompletedTasks;
      case 'remaining':
        return sortedRemainingTasks;
      default:
        return [...sortedRemainingTasks, ...sortedCompletedTasks];
    }
  };

  const filteredTasks = getFilteredTasks();

  // Calculate task statistics
  const taskStats = {
    total: tasks.length,
    completed: completedTasks.length,
    remaining: remainingTasks.length,
    overdue: remainingTasks.filter(task => new Date(task.dueDate) < new Date()).length,
    completionRate: tasks.length > 0 ? Math.round((completedTasks.length / tasks.length) * 100) : 0
  };

  // Calculate document verification statistics
  const verifiedDocuments = documents.filter(doc => doc.status.toLowerCase() === 'verified').length;
  const TOTAL_REQUIRED_DOCUMENTS = 5; // Fixed number of required documents
  const documentVerificationPercentage = Math.min(100, Math.round((verifiedDocuments / TOTAL_REQUIRED_DOCUMENTS) * 100));

  if (loading) {
    return (
      <DashboardLayout onLogout={onLogout}>
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout onLogout={onLogout}>
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative" role="alert">
          <strong className="font-bold">Error!</strong>
          <span className="block sm:inline"> {error}</span>
        </div>
      </DashboardLayout>
    );
  }

  if (!progress) {
    return (
      <DashboardLayout onLogout={onLogout}>
        <div className="text-center py-8">
          <h2 className="text-xl font-semibold text-gray-700">No progress data available</h2>
          <p className="text-gray-500 mt-2">You don't have any onboarding tasks assigned yet.</p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout onLogout={onLogout}>
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">My Onboarding Progress</h1>
          <div className="text-sm text-gray-500">
            Last updated: {lastUpdated.toLocaleTimeString()}
          </div>
        </div>

        {/* Overall Progress Card */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">Overall Progress</h2>
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${
              progress.progressPercentage >= 100 
                ? 'bg-green-100 text-green-800' 
                : 'bg-blue-100 text-blue-800'
            }`}>
              {progress.progressPercentage >= 100 ? 'Completed' : 'In Progress'}
            </span>
          </div>

          <div className="w-full bg-gray-200 rounded-full h-4 mb-2">
            <div 
              className={`h-4 rounded-full ${
                progress.progressPercentage >= 100 
                ? 'bg-green-600' 
                : progress.progressPercentage >= 50 
                  ? 'bg-blue-600' 
                  : 'bg-yellow-400'
              }`} 
              style={{ width: `${progress.progressPercentage}%` }}
            ></div>
          </div>

          <div className="flex justify-between text-sm">
            <span className="font-medium">{progress.progressPercentage}% complete</span>
            <span>Overall onboarding progress</span>
          </div>
        </div>

        {/* Task Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white p-4 rounded-lg shadow text-center">
            <h2 className="text-gray-500 text-sm font-medium">Total Tasks</h2>
            <p className="text-3xl font-bold" style={{ color: JADE_BLUE }}>{taskStats.total}</p>
          </div>
          
          <div className="bg-white p-4 rounded-lg shadow text-center">
            <h2 className="text-gray-500 text-sm font-medium">Completed</h2>
            <p className="text-3xl font-bold text-green-600">{taskStats.completed}</p>
          </div>
          
          <div className="bg-white p-4 rounded-lg shadow text-center">
            <h2 className="text-gray-500 text-sm font-medium">Remaining</h2>
            <p className="text-3xl font-bold" style={{ color: JADE_YELLOW }}>{taskStats.remaining}</p>
          </div>
          
          <div className="bg-white p-4 rounded-lg shadow text-center">
            <h2 className="text-gray-500 text-sm font-medium">Overdue</h2>
            <p className="text-3xl font-bold text-red-600">{taskStats.overdue}</p>
          </div>
        </div>

        {/* Task Dashboard */}
        <div className="bg-white rounded-lg shadow overflow-hidden mb-6">
          <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
            <h3 className="text-lg font-medium" style={{ color: JADE_BLUE }}>Task Dashboard</h3>
            <p className="mt-1 max-w-2xl text-sm text-gray-500">
              Track and manage your onboarding tasks
            </p>
          </div>

          {/* Task Filters */}
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex" aria-label="Tabs">
              <button
                onClick={() => setActiveTab('all')}
                className={`w-1/3 py-4 px-1 text-center border-b-2 font-medium text-sm ${
                  activeTab === 'all'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                All Tasks ({tasks.length})
              </button>
              <button
                onClick={() => setActiveTab('remaining')}
                className={`w-1/3 py-4 px-1 text-center border-b-2 font-medium text-sm ${
                  activeTab === 'remaining'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Remaining ({taskStats.remaining})
              </button>
              <button
                onClick={() => setActiveTab('completed')}
                className={`w-1/3 py-4 px-1 text-center border-b-2 font-medium text-sm ${
                  activeTab === 'completed'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Completed ({taskStats.completed})
              </button>
            </nav>
          </div>

          {/* Task List */}
          <div className="px-4 py-5 sm:p-6">
            {filteredTasks.length === 0 ? (
              <div className="text-center py-12">
                <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-gray-100">
                  <i className="bi bi-clipboard-check text-gray-400 text-xl"></i>
                </div>
                <h3 className="mt-2 text-sm font-medium text-gray-900">No tasks found</h3>
                <p className="mt-1 text-sm text-gray-500">
                  {activeTab === 'completed' 
                    ? "You haven't completed any tasks yet." 
                    : activeTab === 'remaining' 
                    ? "You've completed all your assigned tasks!" 
                    : "No tasks have been assigned to you yet."}
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-gray-200">
                {filteredTasks.map((task) => {
                  const priorityBadge = getPriorityBadge(task.priority);
                  const statusBadge = getStatusBadge(task.status);
                  const dueStatus = getDaysStatus(task.dueDate);
                  return (
                    <li key={task.id} className="py-4">
                      <div className="flex items-start space-x-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center space-x-3">
                            <h3 className="text-sm font-medium text-gray-900">{task.title}</h3>
                            <span className={`px-2 py-0.5 text-xs rounded-full ${priorityBadge.class}`}>
                              {priorityBadge.text}
                            </span>
                            <span className={`px-2 py-0.5 text-xs rounded-full ${statusBadge.class}`}>
                              {statusBadge.text}
                            </span>
                          </div>
                          <p className="mt-1 text-sm text-gray-500">{task.description}</p>
                          <div className="mt-2 flex items-center text-xs text-gray-500">
                            <div className="flex items-center">
                              <i className="bi bi-calendar-date mr-1"></i>
                              <span>Due: {new Date(task.dueDate).toLocaleDateString()}</span>
                            </div>
                            <span className={`ml-3 ${dueStatus.class}`}>{dueStatus.text}</span>
                            {task.completedAt && (
                              <div className="ml-3 flex items-center text-green-600">
                                <i className="bi bi-check-circle mr-1"></i>
                                <span>Completed: {new Date(task.completedAt).toLocaleDateString()}</span>
                              </div>
                            )}
                            {task.category && (
                              <div className="ml-3 flex items-center">
                                <i className="bi bi-tag mr-1"></i>
                                <span>{task.category}</span>
                              </div>
                            )}
                          </div>
                        </div>
                        <div>
                          {task.status !== 'Completed' ? (
                            <button
                              onClick={() => handleTaskStatusUpdate(task.id, 'Completed')}
                              className="px-3 py-1 bg-green-100 text-green-800 rounded hover:bg-green-200 transition-colors"
                            >
                              Mark Complete
                            </button>
                          ) : (
                            <button
                              onClick={() => handleTaskStatusUpdate(task.id, 'Pending')}
                              className="px-3 py-1 bg-gray-100 text-gray-800 rounded hover:bg-gray-200 transition-colors"
                            >
                              Mark Incomplete
                            </button>
                          )}
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>

        {/* Progress Completion */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-medium" style={{ color: JADE_BLUE }}>Task Completion Progress</h2>
            <span className="text-sm font-medium text-gray-700">{taskStats.completionRate}% Complete</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2.5">
            <div 
              className="bg-blue-600 h-2.5 rounded-full" 
              style={{ width: `${taskStats.completionRate}%` }}
            ></div>
          </div>
          <p className="text-xs text-gray-500 mt-2">
            {taskStats.completionRate === 100 
              ? "Congratulations! You've completed all your tasks!" 
              : `You've completed ${taskStats.completed} out of ${taskStats.total} tasks.`}
          </p>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default MyProgress;




// import React, { useEffect, useState } from 'react';
// import { useNavigate } from 'react-router-dom';
// import DashboardLayout from '../../components/Layout/DashboardLayout';
// import progressService from '../../services/progressService';
// import taskService from '../../services/taskService';
// import documentService from '../../services/documentService';

// const JADE_BLUE = '#005091';

// function MyProgress({ onLogout }) {
//   const navigate = useNavigate();
//   const [progress, setProgress] = useState(null);
//   const [tasks, setTasks] = useState([]);
//   const [documents, setDocuments] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);
//   const [lastUpdated, setLastUpdated] = useState(new Date());
//   const [activeTab, setActiveTab] = useState('all');

//   // Fetch progress and tasks
//   const fetchProgressData = async () => {
//     try {
//       if (!loading) setLastUpdated(new Date());
//       const tasksData = await taskService.getMyTasks();
//       setTasks(tasksData);
//       const documentsData = await documentService.getMyDocuments();
//       setDocuments(documentsData);

//       if (tasksData && tasksData.length > 0) {
//         const employeeId = tasksData[0].employeeId;
//         await progressService.refreshProgress(employeeId);
//         const progressData = await progressService.getEmployeeProgress(employeeId);
//         setProgress(progressData);
//       }
//     } catch (err) {
//       if (loading) setError('Failed to load your progress data. Please try again later.');
//     } finally {
//       if (loading) setLoading(false);
//     }
//   };

//   useEffect(() => { fetchProgressData(); }, []);
//   useEffect(() => {
//     const refreshInterval = setInterval(() => { fetchProgressData(); }, 30000);
//     return () => clearInterval(refreshInterval);
//   }, []);

//   // Helper badge style function
//   const getPriorityBadge = (priority) => {
//     switch (priority) {
//       case 3:
//         return { text: 'High', class: 'bg-red-100 text-red-600' };
//       case 2:
//         return { text: 'Medium', class: 'bg-yellow-100 text-yellow-600' };
//       case 1:
//       default:
//         return { text: 'Low', class: 'bg-green-100 text-green-600' };
//     }
//   };
//   const getStatusBadge = (status) => {
//     switch (status) {
//       case 'Completed': return { text: 'Completed', class: 'bg-green-100 text-green-700' };
//       case 'Pending': return { text: 'Pending', class: 'bg-yellow-100 text-yellow-700' };
//       default: return { text: status, class: 'bg-gray-100 text-gray-700' };
//     }
//   };
//   const getDaysStatus = (dueDate) => {
//     const today = new Date();
//     const due = new Date(dueDate);
//     const diffTime = due - today;
//     const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
//     if (diffDays < 0) return { text: `${Math.abs(diffDays)} days overdue`, class: 'text-red-600' };
//     if (diffDays === 0) return { text: 'Due today', class: 'text-yellow-600 font-semibold' };
//     if (diffDays === 1) return { text: 'Due tomorrow', class: 'text-yellow-600' };
//     return { text: `${diffDays} days remaining`, class: 'text-green-700' };
//   };

//   const handleTaskStatusUpdate = async (taskId, newStatus) => {
//     try {
//       await taskService.updateTaskStatus(taskId, { status: newStatus, completedAt: newStatus === 'Completed' ? new Date().toISOString() : null });
//       await fetchProgressData();
//     } catch (err) {
//       setError('Failed to update task.');
//       setTimeout(() => setError(null), 3000);
//     }
//   };

//   // Stats calculation
//   const completedTasks = tasks.filter(task => task.status === 'Completed');
//   const remainingTasks = tasks.filter(task => task.status !== 'Completed');
//   const sortedRemainingTasks = [...remainingTasks].sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
//   const sortedCompletedTasks = [...completedTasks].sort((a, b) => new Date(b.completedAt || b.dueDate) - new Date(a.completedAt || a.dueDate));
//   const getFilteredTasks = () => {
//     switch (activeTab) {
//       case 'completed': return sortedCompletedTasks;
//       case 'remaining': return sortedRemainingTasks;
//       default: return [...sortedRemainingTasks, ...sortedCompletedTasks];
//     }
//   };

//   const filteredTasks = getFilteredTasks();
//   const taskStats = {
//     total: tasks.length,
//     completed: completedTasks.length,
//     remaining: remainingTasks.length,
//     overdue: remainingTasks.filter(task => new Date(task.dueDate) < new Date()).length,
//     completionRate: tasks.length > 0 ? Math.round((completedTasks.length / tasks.length) * 100) : 0
//   };

//   const verifiedDocuments = documents.filter(doc => doc.status.toLowerCase() === 'verified').length;
//   const TOTAL_REQUIRED_DOCUMENTS = 5;
//   const documentVerificationPercentage = Math.min(100, Math.round((verifiedDocuments / TOTAL_REQUIRED_DOCUMENTS) * 100));

//   // Loading/Error
//   if (loading) {
//     return (
//       <DashboardLayout onLogout={onLogout}>
//         <div className="flex justify-center items-center h-64">
//           <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
//         </div>
//       </DashboardLayout>
//     );
//   }
//   if (error) {
//     return (
//       <DashboardLayout onLogout={onLogout}>
//         <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg my-5">Error: {error}</div>
//       </DashboardLayout>
//     );
//   }
//   if (!progress) {
//     return (
//       <DashboardLayout onLogout={onLogout}>
//         <div className="text-center py-8">
//           <h2 className="text-xl font-semibold text-gray-700">No progress data available</h2>
//           <p className="text-gray-500 mt-2">You don't have any onboarding tasks assigned yet.</p>
//         </div>
//       </DashboardLayout>
//     );
//   }

//   // Main Responsive Layout
//   return (
//     <DashboardLayout onLogout={onLogout}>
//       <div className="container mx-auto px-4 py-8">
//         <h1 className="text-2xl font-bold mb-6">My Onboarding Progress</h1>
//         {/* Overall Progress and Stats */}
//         <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
//           <div className="bg-white rounded-2xl shadow-md p-6 border col-span-1 md:col-span-2 flex flex-col justify-center">
//             <h3 className="text-lg font-semibold text-blue-900 mb-2">Overall Progress</h3>
//             <div className="w-full bg-gray-200 rounded-full h-3">
//               <div className="h-3 rounded-full transition-all duration-500" style={{ width: `${progress.progressPercentage}%`, backgroundColor: JADE_BLUE }} />
//             </div>
//             <p className="mt-2 text-sm text-gray-500">{progress.progressPercentage}% complete</p>
//           </div>
//           <div className="bg-white rounded-2xl shadow-md p-6 border text-center flex flex-col justify-center">
//             <h3 className="text-lg font-semibold text-blue-900 mb-2">Tasks Completed</h3>
//             <p className="text-2xl font-bold">{taskStats.completed}/{taskStats.total}</p>
//             <p className="text-sm text-gray-500">{taskStats.completionRate}% complete</p>
//           </div>
//           <div className="bg-white rounded-2xl shadow-md p-6 border text-center flex flex-col justify-center">
//             <h3 className="text-lg font-semibold text-blue-900 mb-2">Documents Verified</h3>
//             <p className="text-2xl font-bold">{verifiedDocuments}/{TOTAL_REQUIRED_DOCUMENTS}</p>
//             <p className="text-sm text-gray-500">{documentVerificationPercentage}% verified</p>
//           </div>
//         </div>
//         {/* Task Dashboard Section */}
//         <div className="bg-white rounded-2xl shadow-md border mb-8">
//           <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
//             <h3 className="font-semibold text-blue-900 text-lg">Task Dashboard</h3>
//             <div>
//               <button onClick={() => setActiveTab('all')} className={`mx-1 px-3 py-1 rounded font-semibold text-sm ${activeTab === 'all' ? 'bg-blue-100 text-blue-900' : 'text-gray-500'}`}>All Tasks ({taskStats.total})</button>
//               <button onClick={() => setActiveTab('remaining')} className={`mx-1 px-3 py-1 rounded font-semibold text-sm ${activeTab === 'remaining' ? 'bg-blue-100 text-blue-900' : 'text-gray-500'}`}>Remaining ({taskStats.remaining})</button>
//               <button onClick={() => setActiveTab('completed')} className={`mx-1 px-3 py-1 rounded font-semibold text-sm ${activeTab === 'completed' ? 'bg-blue-100 text-blue-900' : 'text-gray-500'}`}>Completed ({taskStats.completed})</button>
//             </div>
//           </div>
//           <div className="px-6 py-4">
//             {filteredTasks.length === 0 ? (
//               <div className="text-gray-500 text-center py-6">No tasks found</div>
//             ) : (
//               <ul className="divide-y divide-gray-200">
//                 {filteredTasks.map((task) => {
//                   const priorityBadge = getPriorityBadge(task.priority);
//                   const statusBadge = getStatusBadge(task.status);
//                   const dueStatus = getDaysStatus(task.dueDate);
//                   return (
//                     <li key={task.id} className="py-5 flex flex-col md:flex-row md:items-center md:justify-between">
//                       <div className="flex flex-col md:flex-row md:items-center md:space-x-4">
//                         <span className="text-base font-medium text-gray-900">{task.title}</span>
//                         <span className={`ml-2 px-2 py-0.5 rounded-full text-xs font-semibold ${priorityBadge.class}`}>{priorityBadge.text}</span>
//                         <span className={`ml-2 px-2 py-0.5 rounded-full text-xs font-semibold ${statusBadge.class}`}>{statusBadge.text}</span>
//                         <span className={`ml-2 text-xs ${dueStatus.class}`}>{dueStatus.text}</span>
//                       </div>
//                       <div className="flex items-center mt-2 md:mt-0">
//                         {task.status !== 'Completed' ? (
//                           <button
//                             onClick={() => handleTaskStatusUpdate(task.id, 'Completed')}
//                             className="px-4 py-1 rounded bg-green-100 text-green-700 font-semibold text-sm hover:bg-green-200"
//                           >
//                             Mark Complete
//                           </button>
//                         ) : (
//                           <button
//                             onClick={() => handleTaskStatusUpdate(task.id, 'Pending')}
//                             className="px-4 py-1 rounded bg-gray-100 text-gray-700 font-semibold text-sm hover:bg-gray-200"
//                           >
//                             Mark Incomplete
//                           </button>
//                         )}
//                       </div>
//                     </li>
//                   );
//                 })}
//               </ul>
//             )}
//           </div>
//         </div>
//       </div>
//     </DashboardLayout>
//   );
// }

// export default MyProgress