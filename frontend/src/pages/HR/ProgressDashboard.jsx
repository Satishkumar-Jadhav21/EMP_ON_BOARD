// import React, { useEffect, useState } from 'react';
// import { useNavigate } from 'react-router-dom';
// import DashboardLayout from '../../components/Layout/DashboardLayout';
// import progressService from '../../services/progressService';

// function ProgressDashboard({ onLogout }) {
//   const navigate = useNavigate();
//   const [summary, setSummary] = useState({
//     totalEmployees: 0,
//     onboardingInProgress: 0,
//     onboardingCompleted: 0,
//     overdueTasksCount: 0,
//     latestProgress: []
//   });
//   const [allProgress, setAllProgress] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);
//   const [sortConfig, setSortConfig] = useState({ key: 'progressPercentage', direction: 'desc' });
//   const [filterStatus, setFilterStatus] = useState('all');
//   const [searchTerm, setSearchTerm] = useState('');
//   const [refreshingEmployee, setRefreshingEmployee] = useState(null);

//   useEffect(() => {
//     const fetchDashboardData = async () => {
//       try {
//         setLoading(true);
//         const [summaryData, progressData] = await Promise.all([
//           progressService.getProgressSummary(),
//           progressService.getAllProgress()
//         ]);
        
//         setSummary(summaryData);
//         setAllProgress(progressData);
//       } catch (err) {
//         console.error('Error fetching dashboard data:', err);
//         setError('Failed to load progress dashboard data. Please try again later.');
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchDashboardData();
//   }, []);
  
//   const requestSort = (key) => {
//     let direction = 'desc';
//     if (sortConfig.key === key && sortConfig.direction === 'desc') {
//       direction = 'asc';
//     }
//     setSortConfig({ key, direction });
//   };
  
//   const getSortIndicator = (key) => {
//     if (sortConfig.key === key) {
//       return sortConfig.direction === 'desc' ? '↓' : '↑';
//     }
//     return '';
//   };
  
//   const getSortedAndFilteredData = () => {
//     let filteredData = [...allProgress];
    
//     if (filterStatus !== 'all') {
//       filteredData = filteredData.filter(item => 
//         filterStatus === 'completed' 
//           ? item.status === 'Completed'
//           : item.status === 'In Progress'
//       );
//     }
    
//     if (searchTerm) {
//       const lowerSearchTerm = searchTerm.toLowerCase();
//       filteredData = filteredData.filter(item => 
//         (item.employeeName?.toLowerCase().includes(lowerSearchTerm))
//       );
//     }
    
//     return filteredData.sort((a, b) => {
//       let compareA = a[sortConfig.key];
//       let compareB = b[sortConfig.key];
      
//       if (sortConfig.key === 'onboardingStartDate' || sortConfig.key === 'lastUpdated') {
//         compareA = new Date(compareA);
//         compareB = new Date(compareB);
//       }
      
//       if (compareA === null || compareA === undefined) return sortConfig.direction === 'asc' ? -1 : 1;
//       if (compareB === null || compareB === undefined) return sortConfig.direction === 'asc' ? 1 : -1;
      
//       if (compareA < compareB) {
//         return sortConfig.direction === 'asc' ? -1 : 1;
//       }
//       if (compareA > compareB) {
//         return sortConfig.direction === 'asc' ? 1 : -1;
//       }
//       return 0;
//     });
//   };

//   const getCompletionRates = () => {
//     if (allProgress.length === 0) {
//       return { avgPercentage: 0, avgCompletionDays: 0, completionRate: 0 };
//     }
    
//     const avgPercentage = allProgress.reduce((total, curr) => 
//       total + curr.progressPercentage, 0) / allProgress.length;
    
//     const completionRate = (summary.onboardingCompleted / summary.totalEmployees) * 100;
    
//     const completedOnboardings = allProgress.filter(p => p.status === 'Completed' && p.onboardingCompletedDate);
    
//     let avgCompletionDays = 0;
//     if (completedOnboardings.length > 0) {
//       const totalDays = completedOnboardings.reduce((total, curr) => {
//         const start = new Date(curr.onboardingStartDate);
//         const end = new Date(curr.onboardingCompletedDate);
//         const days = Math.round((end - start) / (1000 * 60 * 60 * 24));
//         return total + days;
//       }, 0);
//       avgCompletionDays = totalDays / completedOnboardings.length;
//     }
    
//     return { 
//       avgPercentage: Math.round(avgPercentage),
//       avgCompletionDays: Math.round(avgCompletionDays),
//       completionRate: Math.round(completionRate)
//     };
//   };

//   const handleRefreshProgress = async (employeeId) => {
//     try {
//       setRefreshingEmployee(employeeId);
//       await progressService.refreshProgress(employeeId);
//       const [summaryData, progressData] = await Promise.all([
//         progressService.getProgressSummary(),
//         progressService.getAllProgress()
//       ]);
      
//       setSummary(summaryData);
//       setAllProgress(progressData);
//       setRefreshingEmployee(null);
//     } catch (err) {
//       console.error('Error refreshing progress:', err);
//       setError('Failed to refresh progress data. Please try again later.');
//       setRefreshingEmployee(null);
//     }
//   };
  
//   const sortedAndFilteredData = getSortedAndFilteredData();
//   const completionStats = getCompletionRates();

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
//         <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative" role="alert">
//           <strong className="font-bold">Error!</strong>
//           <span className="block sm:inline"> {error}</span>
//         </div>
//       </DashboardLayout>
//     );
//   }

//   return (
//     <DashboardLayout onLogout={onLogout}>
//       <div className="container mx-auto px-4 py-8">
//         <div className="flex justify-between items-center mb-6">
//           <h1 className="text-2xl font-bold">Onboarding Progress Dashboard</h1>
//           <button
//             onClick={() => navigate('/hr/dashboard')}
//             className="px-4 py-2 border border-gray-300 rounded text-gray-700 hover:bg-gray-50 transition-colors"
//           >
//             <i className="bi bi-arrow-left mr-1"></i> Back to Dashboard
//           </button>
//         </div>
        
//         <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
//           <div className="bg-white p-4 rounded-lg shadow">
//             <h2 className="text-gray-500 text-sm font-medium">Total Employees</h2>
//             <p className="text-3xl font-bold">{summary.totalEmployees}</p>
//           </div>
          
//           <div className="bg-white p-4 rounded-lg shadow">
//             <h2 className="text-gray-500 text-sm font-medium">Onboarding In Progress</h2>
//             <p className="text-3xl font-bold text-blue-600">{summary.onboardingInProgress}</p>
//           </div>
          
//           <div className="bg-white p-4 rounded-lg shadow">
//             <h2 className="text-gray-500 text-sm font-medium">Onboarding Completed</h2>
//             <p className="text-3xl font-bold text-green-600">{summary.onboardingCompleted}</p>
//           </div>
          
//           <div className="bg-white p-4 rounded-lg shadow">
//             <h2 className="text-gray-500 text-sm font-medium">Overdue Tasks</h2>
//             <p className="text-3xl font-bold text-red-600">{summary.overdueTasksCount}</p>
//           </div>
//         </div>
        
//         <div className="bg-white rounded-lg shadow mb-8">
//           <div className="px-4 py-5 border-b border-gray-200 sm:px-6">
//             <h3 className="text-lg leading-6 font-medium text-gray-900">
//               Onboarding Completion Metrics
//             </h3>
//           </div>
//           <div className="px-4 py-5 sm:p-6">
//             <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
//               <div className="p-4 bg-blue-50 rounded-lg">
//                 <h4 className="text-sm text-gray-600 mb-1">Average Completion</h4>
//                 <div className="flex items-baseline">
//                   <span className="text-2xl font-bold text-blue-600 mr-2">{completionStats.avgPercentage}%</span>
//                   <span className="text-gray-500 text-sm">across all employees</span>
//                 </div>
//                 <div className="mt-3 w-full bg-gray-200 rounded-full h-2.5">
//                   <div className="bg-blue-600 h-2.5 rounded-full" style={{ width: `${completionStats.avgPercentage}%` }}></div>
//                 </div>
//               </div>
              
//               <div className="p-4 bg-green-50 rounded-lg">
//                 <h4 className="text-sm text-gray-600 mb-1">Completion Rate</h4>
//                 <div className="flex items-baseline">
//                   <span className="text-2xl font-bold text-green-600 mr-2">{completionStats.completionRate}%</span>
//                   <span className="text-gray-500 text-sm">of employees completed</span>
//                 </div>
//                 <div className="mt-3 w-full bg-gray-200 rounded-full h-2.5">
//                   <div className="bg-green-600 h-2.5 rounded-full" style={{ width: `${completionStats.completionRate}%` }}></div>
//                 </div>
//               </div>
              
//               <div className="p-4 bg-purple-50 rounded-lg">
//                 <h4 className="text-sm text-gray-600 mb-1">Average Time to Complete</h4>
//                 <div className="flex items-baseline">
//                   <span className="text-2xl font-bold text-purple-600 mr-2">{completionStats.avgCompletionDays}</span>
//                   <span className="text-gray-500 text-sm">days</span>
//                 </div>
//                 <div className="mt-3 text-sm text-gray-500">
//                   Based on {summary.onboardingCompleted} completed onboardings
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
        
//         <div className="bg-white rounded-lg shadow mb-8">
//           <div className="px-4 py-5 border-b border-gray-200 sm:px-6">
//             <h3 className="text-lg leading-6 font-medium text-gray-900">
//               Recent Progress Updates
//             </h3>
//           </div>
//           <div className="px-4 py-5 sm:p-6">
//             <div className="overflow-x-auto">
//               <table className="min-w-full divide-y divide-gray-200">
//                 <thead className="bg-gray-50">
//                   <tr>
//                     <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                       Employee Name
//                     </th>
//                     <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                       Progress
//                     </th>
//                     <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                       Status
//                     </th>
//                     <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                       Last Updated
//                     </th>
//                   </tr>
//                 </thead>
//                 <tbody className="bg-white divide-y divide-gray-200">
//                   {summary.latestProgress.map((progress) => (
//                     <tr key={progress.id}>
//                       <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
//                         {progress.employeeName}
//                       </td>
//                       <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//                         <div className="w-full bg-gray-200 rounded-full h-2.5">
//                           <div className="bg-blue-600 h-2.5 rounded-full" style={{ width: `${progress.progressPercentage}%` }}></div>
//                         </div>
//                         <span className="text-xs font-medium">{progress.progressPercentage}%</span>
//                       </td>
//                       <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//                         <span className={`px-2 py-1 text-xs rounded-full ${
//                           progress.status === 'Completed' 
//                             ? 'bg-green-100 text-green-800'
//                             : 'bg-blue-100 text-blue-800'
//                         }`}>
//                           {progress.status}
//                         </span>
//                       </td>
//                       <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//                         {new Date(progress.lastUpdated).toLocaleDateString()}
//                       </td>
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>
//             </div>
//           </div>
//         </div>
        
//         <div className="bg-white rounded-lg shadow">
//           <div className="px-4 py-5 border-b border-gray-200 sm:px-6">
//             <div className="flex flex-col md:flex-row md:justify-between md:items-center">
//               <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4 md:mb-0">
//                 All Employees Onboarding Progress
//               </h3>
//               <div className="flex flex-col md:flex-row space-y-2 md:space-y-0 md:space-x-2">
//                 <input
//                   type="text"
//                   placeholder="Search by name..."
//                   className="px-4 py-2 border rounded-md"
//                   value={searchTerm}
//                   onChange={(e) => setSearchTerm(e.target.value)}
//                 />
//                 <select
//                   className="px-4 py-2 border rounded-md"
//                   value={filterStatus}
//                   onChange={(e) => setFilterStatus(e.target.value)}
//                 >
//                   <option value="all">All Statuses</option>
//                   <option value="inProgress">In Progress</option>
//                   <option value="completed">Completed</option>
//                 </select>
//               </div>
//             </div>
//           </div>
//           <div className="px-4 py-5 sm:p-6">
//             <div className="overflow-x-auto">
//               <table className="min-w-full divide-y divide-gray-200">
//                 <thead className="bg-gray-50">
//                   <tr>
//                     <th 
//                       className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
//                       onClick={() => requestSort('employeeName')}
//                     >
//                       Employee Name {getSortIndicator('employeeName')}
//                     </th>
//                     <th 
//                       className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
//                       onClick={() => requestSort('completedTasks')}
//                     >
//                       Tasks {getSortIndicator('completedTasks')}
//                     </th>
//                     <th 
//                       className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
//                       onClick={() => requestSort('progressPercentage')}
//                     >
//                       Progress {getSortIndicator('progressPercentage')}
//                     </th>
//                     <th 
//                       className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
//                       onClick={() => requestSort('overdueTasks')}
//                     >
//                       Overdue {getSortIndicator('overdueTasks')}
//                     </th>
//                     <th 
//                       className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
//                       onClick={() => requestSort('onboardingStartDate')}
//                     >
//                       Start Date {getSortIndicator('onboardingStartDate')}
//                     </th>
//                     <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                       Actions
//                     </th>
//                   </tr>
//                 </thead>
//                 <tbody className="bg-white divide-y divide-gray-200">
//                   {sortedAndFilteredData.length > 0 ? (
//                     sortedAndFilteredData.map((progress) => (
//                       <tr key={progress.id} className={progress.status === 'Completed' ? 'bg-green-50' : ''}>
//                         <td className="px-6 py-4 whitespace-nowrap">
//                           <div className="flex items-center">
//                             <div className="flex-shrink-0 h-10 w-10 rounded-full bg-slate-200 flex items-center justify-center">
//                               {progress.employeeName?.split(' ').map(n => n[0]).join('')}
//                             </div>
//                             <div className="ml-4">
//                               <div className="text-sm font-medium text-gray-900">{progress.employeeName}</div>
//                               <div className="text-sm text-gray-500">{progress.status}</div>
//                             </div>
//                           </div>
//                         </td>
//                         <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//                           <span className="font-medium text-green-600">{progress.completedTasks}</span> / {progress.totalTasks}
//                           <div className="text-xs text-gray-400 mt-1">
//                             {progress.pendingTasks} pending
//                           </div>
//                         </td>
//                         <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//                           <div className="w-full bg-gray-200 rounded-full h-2.5">
//                             <div className={`h-2.5 rounded-full ${
//                               progress.progressPercentage === 100 
//                                 ? 'bg-green-600' 
//                                 : progress.progressPercentage >= 50 
//                                   ? 'bg-blue-600' 
//                                   : 'bg-yellow-400'
//                             }`} style={{ width: `${progress.progressPercentage}%` }}></div>
//                           </div>
//                           <span className="text-xs font-medium mt-1 inline-block">{progress.progressPercentage}%</span>
//                           {progress.onboardingCompletedDate && (
//                             <div className="text-xs text-green-600 mt-1">
//                               Completed on: {new Date(progress.onboardingCompletedDate).toLocaleDateString()}
//                             </div>
//                           )}
//                         </td>
//                         <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//                           {progress.overdueTasks > 0 ? (
//                             <span className="px-2 py-1 text-xs font-medium rounded-full bg-red-100 text-red-800">
//                               {progress.overdueTasks} overdue
//                             </span>
//                           ) : (
//                             <span className="px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-800">
//                               None
//                             </span>
//                           )}
//                         </td>
//                         <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//                           {new Date(progress.onboardingStartDate).toLocaleDateString()}
//                           <div className="text-xs text-gray-400 mt-1">
//                             Last updated: {new Date(progress.lastUpdated).toLocaleDateString()}
//                           </div>
//                         </td>
//                         <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
//                           <div className="flex space-x-2">
//                             <button 
//                               onClick={() => handleRefreshProgress(progress.employeeId)}
//                               className="px-3 py-1 bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition-colors flex items-center"
//                               disabled={refreshingEmployee === progress.employeeId}
//                             >
//                               {refreshingEmployee === progress.employeeId ? (
//                                 <>
//                                   <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-blue-700" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
//                                     <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
//                                     <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
//                                   </svg>
//                                   Refreshing...
//                                 </>
//                               ) : (
//                                 <>
//                                   <i className="bi bi-arrow-repeat mr-1"></i> Refresh
//                                 </>
//                               )}
//                             </button>
//                             <button 
//                               onClick={() => navigate(`/hr/employees/${progress.employeeId}`)}
//                               className="px-3 py-1 bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
//                             >
//                               <i className="bi bi-eye mr-1"></i> View
//                             </button>
//                           </div>
//                         </td>
//                       </tr>
//                     ))
//                   ) : (
//                     <tr>
//                       <td colSpan="6" className="px-6 py-10 text-center text-sm text-gray-500">
//                         No progress data found matching your criteria.
//                       </td>
//                     </tr>
//                   )}
//                 </tbody>
//               </table>
//             </div>
//           </div>
//         </div>
//       </div>
//     </DashboardLayout>
//   );
// }

// export default ProgressDashboard;

import React, { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../../components/Layout/DashboardLayout";
import progressService from "../../services/progressService";

function ProgressDashboard({ onLogout }) {
  const navigate = useNavigate();
  const [summary, setSummary] = useState({
    totalEmployees: 0,
    onboardingInProgress: 0,
    onboardingCompleted: 0,
    overdueTasksCount: 0,
    latestProgress: [],
  });
  const [allProgress, setAllProgress] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sortConfig, setSortConfig] = useState({
    key: "progressPercentage",
    direction: "desc",
  });
  const [filterStatus, setFilterStatus] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [refreshingEmployee, setRefreshingEmployee] = useState(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const [summaryData, progressData] = await Promise.all([
          progressService.getProgressSummary(),
          progressService.getAllProgress(),
        ]);

        setSummary(summaryData);
        setAllProgress(progressData);
      } catch (err) {
        console.error("Error fetching dashboard data:", err);
        setError(
          "Failed to load progress dashboard data. Please try again later."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const requestSort = (key) => {
    let direction = "desc";
    if (sortConfig.key === key && sortConfig.direction === "desc") {
      direction = "asc";
    }
    setSortConfig({ key, direction });
  };

  const getSortIndicator = (key) => {
    if (sortConfig.key === key) {
      return sortConfig.direction === "desc" ? "↓" : "↑";
    }
    return "";
  };

  const getSortedAndFilteredData = () => {
    let filteredData = [...allProgress];

    if (filterStatus !== "all") {
      filteredData = filteredData.filter((item) =>
        filterStatus === "completed"
          ? item.status === "Completed"
          : item.status === "In Progress"
      );
    }

    if (searchTerm) {
      const lowerSearchTerm = searchTerm.toLowerCase();
      filteredData = filteredData.filter((item) =>
        item.employeeName?.toLowerCase().includes(lowerSearchTerm)
      );
    }

    return filteredData.sort((a, b) => {
      let compareA = a[sortConfig.key];
      let compareB = b[sortConfig.key];

      if (
        sortConfig.key === "onboardingStartDate" ||
        sortConfig.key === "lastUpdated"
      ) {
        compareA = new Date(compareA);
        compareB = new Date(compareB);
      }

      if (compareA === null || compareA === undefined)
        return sortConfig.direction === "asc" ? -1 : 1;
      if (compareB === null || compareB === undefined)
        return sortConfig.direction === "asc" ? 1 : -1;

      if (compareA < compareB) {
        return sortConfig.direction === "asc" ? -1 : 1;
      }
      if (compareA > compareB) {
        return sortConfig.direction === "asc" ? 1 : -1;
      }
      return 0;
    });
  };

  const getCompletionRates = () => {
    if (allProgress.length === 0) {
      return { avgPercentage: 0, avgCompletionDays: 0, completionRate: 0 };
    }

    const avgPercentage =
      allProgress.reduce((total, curr) => total + curr.progressPercentage, 0) /
      allProgress.length;

    const completionRate =
      (summary.onboardingCompleted / summary.totalEmployees) * 100;

    const completedOnboardings = allProgress.filter(
      (p) => p.status === "Completed" && p.onboardingCompletedDate
    );

    let avgCompletionDays = 0;
    if (completedOnboardings.length > 0) {
      const totalDays = completedOnboardings.reduce((total, curr) => {
        const start = new Date(curr.onboardingStartDate);
        const end = new Date(curr.onboardingCompletedDate);
        const days = Math.round((end - start) / (1000 * 60 * 60 * 24));
        return total + days;
      }, 0);
      avgCompletionDays = totalDays / completedOnboardings.length;
    }

    return {
      avgPercentage: Math.round(avgPercentage),
      avgCompletionDays: Math.round(avgCompletionDays),
      completionRate: Math.round(completionRate),
    };
  };

  const handleRefreshProgress = async (employeeId) => {
    try {
      setRefreshingEmployee(employeeId);
      await progressService.refreshProgress(employeeId);
      const [summaryData, progressData] = await Promise.all([
        progressService.getProgressSummary(),
        progressService.getAllProgress(),
      ]);

      setSummary(summaryData);
      setAllProgress(progressData);
      setRefreshingEmployee(null);
    } catch (err) {
      console.error("Error refreshing progress:", err);
      setError("Failed to refresh progress data. Please try again later.");
      setRefreshingEmployee(null);
    }
  };

  const sortedAndFilteredData = getSortedAndFilteredData();
  const completionStats = getCompletionRates();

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
        <div
          className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative"
          role="alert"
        >
          <strong className="font-bold">Error!</strong>
          <span className="block sm:inline"> {error}</span>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout onLogout={onLogout}>
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-slate-800">
            Onboarding Progress Dashboard
          </h1>
          <button
            onClick={() => navigate("/hr/dashboard")}
            className="px-4 py-2 border border-gray-300 rounded-lg text-slate-700 hover:bg-gray-50 transition-colors"
          >
            <i className="bi bi-arrow-left mr-1"></i> Back to Dashboard
          </button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
            <h2 className="text-gray-500 text-sm font-medium">
              Total Employees
            </h2>
            <p className="text-3xl font-bold text-slate-800">
              {summary.totalEmployees}
            </p>
          </div>

          <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
            <h2 className="text-gray-500 text-sm font-medium">
              Onboarding In Progress
            </h2>
            <p className="text-3xl font-bold text-blue-600">
              {summary.onboardingInProgress}
            </p>
          </div>

          <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
            <h2 className="text-gray-500 text-sm font-medium">
              Onboarding Completed
            </h2>
            <p className="text-3xl font-bold text-green-600">
              {summary.onboardingCompleted}
            </p>
          </div>

          <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
            <h2 className="text-gray-500 text-sm font-medium">Overdue Tasks</h2>
            <p className="text-3xl font-bold text-red-600">
              {summary.overdueTasksCount}
            </p>
          </div>
        </div>

        {/* Completion Metrics */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 mb-8">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-slate-800">
              Onboarding Completion Metrics
            </h3>
          </div>
          <div className="px-6 py-6 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-4 bg-blue-50 rounded-lg">
              <h4 className="text-sm text-gray-600 mb-1">Average Completion</h4>
              <div className="flex items-baseline">
                <span className="text-2xl font-bold text-blue-600 mr-2">
                  {completionStats.avgPercentage}%
                </span>
                <span className="text-gray-500 text-sm">
                  across all employees
                </span>
              </div>
              <div className="mt-3 w-full bg-gray-200 rounded-full h-2.5">
                <div
                  className="bg-blue-600 h-2.5 rounded-full"
                  style={{ width: `${completionStats.avgPercentage}%` }}
                ></div>
              </div>
            </div>

            <div className="p-4 bg-green-50 rounded-lg">
              <h4 className="text-sm text-gray-600 mb-1">Completion Rate</h4>
              <div className="flex items-baseline">
                <span className="text-2xl font-bold text-green-600 mr-2">
                  {completionStats.completionRate}%
                </span>
                <span className="text-gray-500 text-sm">
                  of employees completed
                </span>
              </div>
              <div className="mt-3 w-full bg-gray-200 rounded-full h-2.5">
                <div
                  className="bg-green-600 h-2.5 rounded-full"
                  style={{ width: `${completionStats.completionRate}%` }}
                ></div>
              </div>
            </div>

            <div className="p-4 bg-purple-50 rounded-lg">
              <h4 className="text-sm text-gray-600 mb-1">
                Average Time to Complete
              </h4>
              <div className="flex items-baseline">
                <span className="text-2xl font-bold text-purple-600 mr-2">
                  {completionStats.avgCompletionDays}
                </span>
                <span className="text-gray-500 text-sm">days</span>
              </div>
              <div className="mt-3 text-sm text-gray-500">
                Based on {summary.onboardingCompleted} completed onboardings
              </div>
            </div>
          </div>
        </div>

        {/* Recent Progress Updates */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 mb-8">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-slate-800">
              Recent Progress Updates
            </h3>
          </div>
          <div className="px-6 py-6 overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Employee Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Progress
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Last Updated
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {summary.latestProgress.map((progress) => (
                  <tr key={progress.id}>
                    <td className="px-6 py-4 text-sm font-medium text-slate-800">
                      {progress.employeeName}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      <div className="w-full bg-gray-200 rounded-full h-2.5">
                        <div
                          className={`h-2.5 rounded-full ${
                            progress.progressPercentage === 100
                              ? "bg-green-600"
                              : progress.progressPercentage > 0
                              ? "bg-blue-600"
                              : "bg-gray-400"
                          }`}
                          style={{
                            width: `${progress.progressPercentage}%`,
                          }}
                        ></div>
                      </div>
                      <span className="text-xs font-medium mt-1 inline-block">
                        {progress.progressPercentage}%
                      </span>
                      {progress.onboardingCompletedDate && (
                        <div className="text-xs text-green-600 mt-1">
                          Completed on:{" "}
                          {new Date(
                            progress.onboardingCompletedDate
                          ).toLocaleDateString()}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <span
                        className={`px-2 py-1 text-xs rounded-full ${
                          progress.status === "Completed"
                            ? "bg-green-100 text-green-800"
                            : "bg-blue-100 text-blue-800"
                        }`}
                      >
                        {progress.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {new Date(progress.lastUpdated).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* All Employees Progress */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200">
          <div className="px-6 py-4 border-b border-gray-200 flex flex-col md:flex-row md:justify-between md:items-center">
            <h3 className="text-lg font-semibold text-slate-800 mb-4 md:mb-0">
              All Employees Onboarding Progress
            </h3>
            <div className="flex flex-col md:flex-row space-y-2 md:space-y-0 md:space-x-2">
              <input
                type="text"
                placeholder="Search by name..."
                className="px-4 py-2 border rounded-md"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <select
                className="px-4 py-2 border rounded-md"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
              >
                <option value="all">All Statuses</option>
                <option value="inProgress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          </div>
          <div className="px-6 py-6 overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase cursor-pointer hover:bg-gray-100"
                    onClick={() => requestSort("employeeName")}
                  >
                    Employee Name {getSortIndicator("employeeName")}
                  </th>
                  <th
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase cursor-pointer hover:bg-gray-100"
                    onClick={() => requestSort("completedTasks")}
                  >
                    Tasks {getSortIndicator("completedTasks")}
                  </th>
                  <th
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase cursor-pointer hover:bg-gray-100"
                    onClick={() => requestSort("progressPercentage")}
                  >
                    Progress {getSortIndicator("progressPercentage")}
                  </th>
                  <th
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase cursor-pointer hover:bg-gray-100"
                    onClick={() => requestSort("overdueTasks")}
                  >
                    Overdue {getSortIndicator("overdueTasks")}
                  </th>
                  <th
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase cursor-pointer hover:bg-gray-100"
                    onClick={() => requestSort("onboardingStartDate")}
                  >
                    Start Date {getSortIndicator("onboardingStartDate")}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {sortedAndFilteredData.length > 0 ? (
                  sortedAndFilteredData.map((progress) => (
                    <tr
                      key={progress.id}
                      className={
                        progress.status === "Completed" ? "bg-green-50" : ""
                      }
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center font-semibold text-blue-700">
                            {progress.employeeName
                              ?.split(" ")
                              .map((n) => n[0])
                              .join("")}
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-slate-800">
                              {progress.employeeName}
                            </div>
                            <div className="text-sm text-gray-500">
                              {progress.status}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4 text-sm text-gray-500">
                        {progress.completedTasks} / {progress.totalTasks}
                      </td>

                      {/* Updated Progress Bar Cell */}
                      <td className="px-6 py-4 text-sm text-gray-500">
                        <div className="w-full bg-gray-200 rounded-full h-2.5">
                          <div
                            className={`h-2.5 rounded-full ${
                              progress.progressPercentage === 100
                                ? "bg-green-600"
                                : progress.progressPercentage > 0
                                ? "bg-blue-600"
                                : "bg-gray-400"
                            }`}
                            style={{
                              width: `${progress.progressPercentage}%`,
                            }}
                          ></div>
                        </div>
                        <span className="text-xs font-medium mt-1 inline-block">
                          {progress.progressPercentage}%
                        </span>
                        {progress.onboardingCompletedDate && (
                          <div className="text-xs text-green-600 mt-1">
                            Completed on:{" "}
                            {new Date(
                              progress.onboardingCompletedDate
                            ).toLocaleDateString()}
                          </div>
                        )}
                      </td>

                      <td className="px-6 py-4 text-sm text-gray-500">
                        {progress.overdueTasks}
                      </td>

                      <td className="px-6 py-4 text-sm text-gray-500">
                        {new Date(progress.onboardingStartDate).toLocaleDateString()}
                      </td>

                      <td className="px-6 py-4 text-sm">
                        <button
                          onClick={() => handleRefreshProgress(progress.id)}
                          disabled={refreshingEmployee === progress.id}
                          className="px-3 py-1 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
                        >
                          {refreshingEmployee === progress.id
                            ? "Refreshing..."
                            : "Refresh"}
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-6 py-4 text-center text-gray-500"
                    >
                      No employees found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default ProgressDashboard;
