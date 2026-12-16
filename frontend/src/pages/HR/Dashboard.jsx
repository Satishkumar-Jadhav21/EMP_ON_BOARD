
import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import DashboardLayout from '../../components/Layout/DashboardLayout';
import employeeService from '../../services/employeeService';
import taskService from '../../services/taskService';
import documentService from '../../services/documentService';
import progressService from '../../services/progressService';
import { ChevronRight, Users, Clock, CheckCircle, FileText, RefreshCw, Eye, EyeOff, UserPlus, ClipboardList, FileCheck } from 'lucide-react';

// Professional color palette
const COLORS = {
  primary: '#1e293b',      // Slate-800
  secondary: '#3b82f6',     // Blue-500
  success: '#10b981',       // Emerald-500
  warning: '#f59e0b',       // Amber-500
  danger: '#ef4444',        // Red-500
  info: '#6366f1',          // Indigo-500
  light: '#f1f5f9',         // Background light
  muted: '#64748b',         // Text muted
  border: '#e2e8f0',        // Border light
};

const Dashboard = ({ onLogout }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const [stats, setStats] = useState([
    { id: 1, name: 'Total Employees', value: '0', icon: Users, color: COLORS.primary, bgColor: '#1e293b15' },
    { id: 2, name: 'Onboarding In Progress', value: '0', icon: Clock, color: COLORS.warning, bgColor: '#f59e0b15' },
    { id: 3, name: 'Completed Onboarding', value: '0', icon: CheckCircle, color: COLORS.success, bgColor: '#10b98115' },
    { id: 4, name: 'Pending Documents', value: '0', icon: FileText, color: COLORS.danger, bgColor: '#ef444415' },
  ]);

  const [activities, setActivities] = useState([]);
  const [progressData, setProgressData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastFetchTime, setLastFetchTime] = useState(0);
  const [detailedStatsVisible, setDetailedStatsVisible] = useState(false);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch employees and progress
      const employees = await employeeService.getAllEmployees();
      const progressTrackers = await progressService.getAllProgress();
      setProgressData(progressTrackers);

      const completedOnboarding = progressTrackers.filter(p => p.progressPercentage >= 100).length;
      const inProgressOnboarding = employees.length - completedOnboarding;

      updateStat(0, employees.length.toString());
      updateStat(1, inProgressOnboarding.toString());
      updateStat(2, completedOnboarding.toString());

      // Fetch documents
      const documents = await documentService.getAllDocuments();
      const pendingDocuments = documents.filter(d => d.status === 'Pending').length;
      updateStat(3, pendingDocuments.toString());

      // Fetch tasks and recent activities
      const tasks = await taskService.getAllTasks();
      const recentTasks = tasks
        .filter(task => task.status === 'Completed' || task.status === 'In Progress')
        .slice(0, 5)
        .map(task => ({
          id: `task-${task.id}`,
          employee: task.employeeName,
          action: `${task.status === 'Completed' ? 'Completed' : 'Started'} task: ${task.title}`,
          time: formatTimeAgo(new Date(task.status === 'Completed' ? task.completedAt : task.createdAt)),
          icon: task.status === 'Completed' ? CheckCircle : Clock
        }));

      const recentDocuments = documents
        .slice(0, 5)
        .map(doc => ({
          id: `doc-${doc.id}`,
          employee: doc.employeeName,
          action: `${doc.status === 'Verified' ? 'Document verified' : 'Uploaded document'}: ${doc.name}`,
          time: formatTimeAgo(new Date(doc.status === 'Verified' ? doc.verifiedAt : doc.uploadedAt)),
          icon: doc.status === 'Verified' ? FileCheck : FileText
        }));

      const combinedActivities = [...recentTasks, ...recentDocuments].slice(0, 8);

      setActivities(combinedActivities);
      setLastFetchTime(Date.now());

    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      setError('Failed to load dashboard data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const updateStat = (index, value) => {
    setStats(prev => {
      const updated = [...prev];
      updated[index] = { ...updated[index], value };
      return updated;
    });
  };

  const formatTimeAgo = (date) => {
    const seconds = Math.floor((new Date() - date) / 1000);
    let interval = Math.floor(seconds / 31536000);
    if (interval >= 1) return interval + (interval === 1 ? " year ago" : " years ago");
    interval = Math.floor(seconds / 2592000);
    if (interval >= 1) return interval + (interval === 1 ? " month ago" : " months ago");
    interval = Math.floor(seconds / 86400);
    if (interval >= 1) return interval + (interval === 1 ? " day ago" : " days ago");
    interval = Math.floor(seconds / 3600);
    if (interval >= 1) return interval + (interval === 1 ? " hour ago" : " hours ago");
    interval = Math.floor(seconds / 60);
    if (interval >= 1) return interval + (interval === 1 ? " minute ago" : " minutes ago");
    return Math.floor(seconds) + " seconds ago";
  };

  const refreshData = () => {
    fetchDashboardData();
  };

  const handleQuickAction = (action) => {
    switch (action) {
      case 'addEmployee': navigate('/hr/employees?action=new'); break;
      case 'createTask': navigate('/hr/tasks?action=new'); break;
      case 'viewDocuments': navigate('/hr/documents'); break;
      default: break;
    }
  };

  const getProgressBarColor = (percentage) => {
    if (percentage >= 100) return COLORS.success;
    if (percentage >= 50) return COLORS.warning;
    return COLORS.secondary;
  };

  const getStatusBadgeStyles = (status, percentage) => {
    if (percentage >= 100) {
      return 'bg-emerald-50 text-emerald-700 border border-emerald-200';
    }
    return 'bg-amber-50 text-amber-700 border border-amber-200';
  };

  useEffect(() => {
    fetchDashboardData();
    const handleRegistrationApproved = () => fetchDashboardData();
    window.addEventListener('registration-approved', handleRegistrationApproved);
    return () => window.removeEventListener('registration-approved', handleRegistrationApproved);
  }, []);

  useEffect(() => {
    if (location.pathname === '/hr/dashboard' && Date.now() - lastFetchTime > 30000) {
      fetchDashboardData();
    }
  }, [location, lastFetchTime]);

  return (
    <DashboardLayout onLogout={onLogout}>
      <div className="min-h-screen" style={{ backgroundColor: COLORS.background }}>
        <div className="max-w-7xl mx-auto p-6 space-y-6">

          {/* Header */}
          <div className="bg-white rounded-xl shadow-sm border" style={{ borderColor: COLORS.border }}>
            <div className="p-6 flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold" style={{ color: COLORS.primary }}>HR Dashboard</h1>
                <p className="mt-2 text-sm" style={{ color: COLORS.muted }}>Monitor and manage your employee onboarding processes</p>
              </div>
              <div className="flex items-center gap-4">
                <button 
                  onClick={refreshData}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg transition-all hover:shadow-md"
                  style={{ backgroundColor: COLORS.light, color: COLORS.primary, border: `1px solid ${COLORS.border}` }}
                  disabled={loading}
                >
                  <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                  Refresh
                </button>
                <span className="text-sm" style={{ color: COLORS.muted }}>Last updated: {new Date().toLocaleTimeString()}</span>
              </div>
            </div>
            {loading && <p className="text-center py-4 text-sm" style={{ color: COLORS.muted }}>Loading dashboard data...</p>}
            {error && <p className="text-center py-4 text-sm text-red-500">{error}</p>}
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map(stat => {
              const Icon = stat.icon;
              return (
                <div key={stat.id} className="bg-white rounded-xl shadow-sm border p-4 flex justify-between items-center" style={{ borderColor: COLORS.border }}>
                  <div>
                    <p className="text-sm font-medium" style={{ color: COLORS.muted }}>{stat.name}</p>
                    <p className="text-2xl font-bold" style={{ color: COLORS.primary }}>{stat.value}</p>
                    <div className="mt-2 h-1 rounded-full" style={{ backgroundColor: COLORS.border }}>
                      <div className="h-full rounded-full transition-all duration-700" style={{ backgroundColor: stat.color, width: loading ? '0%' : '100%' }}></div>
                    </div>
                  </div>
                  <div className="w-12 h-12 rounded-lg flex items-center justify-center" style={{ backgroundColor: stat.bgColor }}>
                    <Icon className="w-6 h-6" style={{ color: stat.color }} />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Quick Actions - moved up */}
          <div className="bg-white rounded-xl shadow-sm border p-4" style={{ borderColor: COLORS.border }}>
            <h2 className="text-lg font-bold mb-3" style={{ color: COLORS.primary }}>Quick Actions</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <button onClick={() => handleQuickAction('addEmployee')} className="rounded-lg p-3 text-white text-center hover:shadow-md transition-all" style={{ background: `linear-gradient(135deg, ${COLORS.secondary} 0%, ${COLORS.info} 100%)` }}>
                <div className="flex flex-col items-center gap-1">
                  <UserPlus className="w-5 h-5" />
                  <p className="text-sm font-bold">Add Employee</p>
                </div>
              </button>
              <button onClick={() => handleQuickAction('createTask')} className="rounded-lg p-3 text-white text-center hover:shadow-md transition-all" style={{ background: `linear-gradient(135deg, ${COLORS.info} 0%, #8b5cf6 100%)` }}>
                <div className="flex flex-col items-center gap-1">
                  <ClipboardList className="w-5 h-5" />
                  <p className="text-sm font-bold">Create Task</p>
                </div>
              </button>
              <button onClick={() => handleQuickAction('viewDocuments')} className="rounded-lg p-3 text-white text-center hover:shadow-md transition-all" style={{ background: `linear-gradient(135deg, ${COLORS.success} 0%, #059669 100%)` }}>
                <div className="flex flex-col items-center gap-1">
                  <FileCheck className="w-5 h-5" />
                  <p className="text-sm font-bold">Verify Docs</p>
                </div>
              </button>
            </div>
          </div>

          {/* Main Grid: Progress + Activities */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Progress */}
            <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border p-6" style={{ borderColor: COLORS.border }}>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold" style={{ color: COLORS.primary }}>Employee Onboarding Progress</h2>
                <button 
                  onClick={() => setDetailedStatsVisible(!detailedStatsVisible)}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm transition-all hover:shadow-md"
                  style={{ backgroundColor: `${COLORS.secondary}10`, color: COLORS.secondary, border: `1px solid ${COLORS.secondary}30` }}
                >
                  {detailedStatsVisible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  {detailedStatsVisible ? 'Hide' : 'Show'} Details
                </button>
              </div>
              <div className="space-y-3">
                {progressData.length === 0 ? (
                  <p className="text-center text-sm" style={{ color: COLORS.muted }}>No progress data available</p>
                ) : progressData.map(progress => (
                  <div key={progress.id} className="rounded-lg p-3" style={{ backgroundColor: COLORS.light }}>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full flex items-center justify-center font-semibold text-white" style={{ backgroundColor: COLORS.secondary }}>
                        {progress.employeeName.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div className="flex-1">
                        <div className="flex justify-between mb-1">
                          <h3 className="font-semibold" style={{ color: COLORS.primary }}>{progress.employeeName}</h3>
                          <span className={`px-2 py-0.5 rounded-full text-xs font-medium border ${getStatusBadgeStyles(progress.status, progress.progressPercentage)}`}>
                            {progress.progressPercentage >= 100 ? 'Completed' : progress.status}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-2 rounded-full" style={{ backgroundColor: COLORS.border }}>
                            <div className="h-full rounded-full transition-all duration-700" style={{ width: `${progress.progressPercentage}%`, backgroundColor: getProgressBarColor(progress.progressPercentage) }}></div>
                          </div>
                          <span className="text-sm font-bold" style={{ color: COLORS.primary }}>{progress.progressPercentage}%</span>
                        </div>
                        {detailedStatsVisible && <p className="text-xs mt-1" style={{ color: COLORS.muted }}>Tasks completed: {progress.completedTasks}/{progress.totalTasks}</p>}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Activities */}
            <div className="bg-white rounded-xl shadow-sm border p-6" style={{ borderColor: COLORS.border }}>
              <h2 className="text-xl font-bold mb-3" style={{ color: COLORS.primary }}>Recent Activities</h2>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {activities.length === 0 ? (
                  <p className="text-center text-sm" style={{ color: COLORS.muted }}>No recent activities</p>
                ) : activities.map(activity => {
                  const Icon = activity.icon;
                  return (
                    <div key={activity.id} className="flex items-start gap-3 p-2 rounded-lg" style={{ backgroundColor: COLORS.light }}>
                      <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ backgroundColor: `${COLORS.secondary}15` }}>
                        <Icon className="w-4 h-4" style={{ color: COLORS.secondary }} />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium" style={{ color: COLORS.primary }}>{activity.employee}</p>
                        <p className="text-xs" style={{ color: COLORS.muted }}>{activity.action}</p>
                        <p className="text-xs text-muted flex items-center gap-1" style={{ color: COLORS.muted }}>
                          <Clock className="w-3 h-3" /> {activity.time}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

        </div>
      </div>
    </DashboardLayout>
  );
};

export default Dashboard;
