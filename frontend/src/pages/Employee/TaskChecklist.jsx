import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/Layout/DashboardLayout';
import taskService from '../../services/taskService';

// JADE Global brand colors
const JADE_BLUE = '#005091';
const JADE_YELLOW = '#F7A900';

const TaskChecklist = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [rawTasks, setRawTasks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all');

  // Fetch tasks from the API
  useEffect(() => {
    const fetchTasks = async () => {
      try {
        setIsLoading(true);
        const tasksData = await taskService.getMyTasks();
        setRawTasks(tasksData);

        // Convert tasks to our category structure
        const transformedTasks = transformTasksToCategories(tasksData);
        setTasks(transformedTasks);
        setError(null);
      } catch (err) {
        console.error('Error fetching tasks:', err);
        setError('Failed to load your tasks. Please try again later.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchTasks();
  }, []);

  // Transform flat task list into categorized structure
  const transformTasksToCategories = (tasksList) => {
    // Group tasks by category
    const groupedTasks = tasksList.reduce((acc, task) => {
      const category = task.category || 'General';
      if (!acc[category]) {
        acc[category] = [];
      }
      acc[category].push({
        id: task.id,
        title: task.title,
        completed: task.status === 'Completed',
        dueDate: task.dueDate,
        priority: getPriorityLabel(task.priority),
        status: task.status
      });
      return acc;
    }, {});

    // Create the category structure
    const categoryIds = {
      'Documentation': 1,
      'Training': 2,
      'IT Setup': 3,
      'General': 4,
      'Benefits & HR': 5
    };

    const categoryIcons = {
      'Documentation': 'bi-file-earmark-text',
      'Training': 'bi-book',
      'IT Setup': 'bi-gear',
      'General': 'bi-grid',
      'Benefits & HR': 'bi-heart-pulse'
    };

    return Object.entries(groupedTasks).map(([categoryName, categoryTasks], index) => ({
      id: categoryIds[categoryName] || index + 6,
      name: categoryName,
      icon: categoryIcons[categoryName] || 'bi-grid',
      tasks: categoryTasks
    }));
  };

  // Convert numeric priority to labels
  const getPriorityLabel = (priority) => {
    if (typeof priority === 'string') return priority;

    switch (priority) {
      case 3:
        return 'High';
      case 2:
        return 'Medium';
      case 1:
        return 'Low';
      default:
        return 'Medium';
    }
  };

  // Convert priority labels to numeric values
  const getPriorityValue = (label) => {
    switch (label) {
      case 'High':
        return 3;
      case 'Medium':
        return 2;
      case 'Low':
        return 1;
      default:
        return 2;
    }
  };

  // Handle task completion toggle
  const toggleTaskCompletion = async (categoryId, taskId) => {
    try {
      // Find the task in our data structure
      const category = tasks.find(c => c.id === categoryId);
      if (!category) return;

      const task = category.tasks.find(t => t.id === taskId);
      if (!task) return;

      // Get the new status (toggle completed status)
      const newStatus = task.completed ? 'Pending' : 'Completed';

      // Optimistically update the UI
      const updatedTasks = tasks.map(category => {
        if (category.id === categoryId) {
          const updatedCategoryTasks = category.tasks.map(task => {
            if (task.id === taskId) {
              return { ...task, completed: !task.completed };
            }
            return task;
          });
          return { ...category, tasks: updatedCategoryTasks };
        }
        return category;
      });
      setTasks(updatedTasks);

      // Send the update to the server
      await taskService.updateTaskStatus(taskId, {
        status: newStatus,
        completedAt: newStatus === 'Completed' ? new Date().toISOString() : null
      });

      // Refresh all tasks to ensure UI is in sync with server
      const refreshedTasks = await taskService.getMyTasks();
      setRawTasks(refreshedTasks);
      setTasks(transformTasksToCategories(refreshedTasks));

    } catch (err) {
      console.error('Error updating task status:', err);
      // Revert the optimistic update if there was an error
      const refreshedTasks = await taskService.getMyTasks();
      setRawTasks(refreshedTasks);
      setTasks(transformTasksToCategories(refreshedTasks));

      // Show error message
      setError('Failed to update task status. Please try again.');
      // Clear error after a few seconds
      setTimeout(() => setError(null), 3000);
    }
  };

  // Calculate completion statistics
  const allTasks = tasks.flatMap(category => category.tasks);
  const completedTasks = allTasks.filter(task => task.completed).length;
  const totalTasks = allTasks.length;
  const completionPercentage = Math.round((completedTasks / totalTasks) * 100);

  // Filter tasks based on selected filter
  const getFilteredTasks = () => {
    switch (filter) {
      case 'completed':
        return tasks.map(category => ({
          ...category,
          tasks: category.tasks.filter(task => task.completed)
        })).filter(category => category.tasks.length > 0);
      case 'pending':
        return tasks.map(category => ({
          ...category,
          tasks: category.tasks.filter(task => !task.completed)
        })).filter(category => category.tasks.length > 0);
      default:
        return tasks;
    }
  };

  const filteredTaskCategories = getFilteredTasks();

  // Get priority badge style
  const getPriorityStyles = (priority) => {
    switch (priority) {
      case 'High':
        return {
          bg: 'rgba(220, 53, 69, 0.1)',
          text: '#dc3545'
        };
      case 'Medium':
        return {
          bg: `rgba(247, 169, 0, 0.1)`,
          text: JADE_YELLOW
        };
      case 'Low':
        return {
          bg: 'rgba(40, 167, 69, 0.1)',
          text: '#28a745'
        };
      default:
        return {
          bg: 'rgba(108, 117, 125, 0.1)',
          text: '#6c757d'
        };
    }
  };

  // Check if a due date is in the past
  const isOverdue = (dueDate) => {
    return new Date(dueDate) < new Date();
  };

  // Calculate days remaining or days overdue
  const getDaysStatus = (dueDate) => {
    const today = new Date();
    const due = new Date(dueDate);
    const diffTime = due - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      return `${Math.abs(diffDays)} days overdue`;
    } else if (diffDays === 0) {
      return 'Due today';
    } else if (diffDays === 1) {
      return 'Due tomorrow';
    } else {
      return `${diffDays} days remaining`;
    }
  };

  return (
    <DashboardLayout user={user} onLogout={onLogout}>
      <div className="space-y-6">
        {/* Header and Controls */}
        <div className="bg-white p-6 rounded-lg shadow-sm border-l-4" style={{ borderLeftColor: JADE_BLUE }}>
          <div className="flex flex-col md:flex-row md:justify-between md:items-center space-y-4 md:space-y-0">
            <div>
              <h2 className="text-xl font-bold" style={{ color: JADE_BLUE }}>Onboarding Task Checklist</h2>
              <p className="mt-1 text-sm text-gray-600">
                Track and complete your assigned onboarding tasks.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center space-y-3 sm:space-y-0 sm:space-x-3">
              <button
                onClick={() => navigate('/employee/dashboard')}
                className="px-4 py-2 border border-gray-300 rounded text-gray-700 hover:bg-gray-50 transition-colors flex items-center justify-center"
              >
                <i className="bi bi-arrow-left mr-2"></i> Back to Dashboard
              </button>
              <div className="relative">
                <select
                  id="filter"
                  className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-2 focus:ring-offset-2 sm:text-sm rounded-md transition-colors"
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  style={{ borderColor: JADE_BLUE, focusRingColor: JADE_BLUE }}
                >
                  <option value="all">All Tasks</option>
                  <option value="completed">Completed Tasks</option>
                  <option value="pending">Pending Tasks</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Error display */}
        {error && (
          <div className="bg-red-50 border-l-4 border-red-400 p-4 rounded-md">
            <div className="flex">
              <div className="flex-shrink-0">
                <i className="bi bi-exclamation-triangle-fill text-red-400"></i>
              </div>
              <div className="ml-3">
                <p className="text-sm text-red-700">{error}</p>
              </div>
            </div>
          </div>
        )}

        {/* Loading indicator */}
        {isLoading ? (
          <div className="bg-white shadow-sm rounded-lg p-8 text-center">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
            <p className="mt-4 text-gray-600">Loading your tasks...</p>
          </div>
        ) : (
          <>
            {/* Progress Summary */}
            <div className="bg-white shadow-sm rounded-lg p-6 border border-gray-200">
              <h3 className="text-lg font-medium" style={{ color: JADE_BLUE }}>Completion Progress</h3>
              <div className="mt-4">
                <div className="flex justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">{completedTasks} of {totalTasks} tasks completed</span>
                  <span className="text-sm font-medium" style={{ color: JADE_BLUE }}>{completionPercentage}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2.5 mb-2">
                  <div
                    className="h-2.5 rounded-full"
                    style={{
                      width: `${completionPercentage}%`,
                      backgroundColor: completionPercentage === 100 ? '#28a745' : JADE_BLUE
                    }}
                  ></div>
                </div>
                <p className="text-xs text-gray-500 mt-1">Complete all tasks to finish your onboarding process.</p>
              </div>
            </div>

            {/* Tasks by Category */}
            {totalTasks === 0 ? (
              <div className="bg-white shadow-sm rounded-lg p-8 text-center border border-gray-200">
                <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-gray-100">
                  <i className="bi bi-clipboard-check text-gray-400 text-xl"></i>
                </div>
                <h3 className="mt-2 text-sm font-medium text-gray-900">No tasks assigned</h3>
                <p className="mt-1 text-sm text-gray-500">
                  You don't have any tasks assigned to you yet.
                </p>
              </div>
            ) : filteredTaskCategories.length > 0 ? (
              filteredTaskCategories.map((category) => (
                <div key={category.id} className="bg-white shadow-sm rounded-lg overflow-hidden border border-gray-200">
                  <div className="px-4 py-5 sm:px-6 border-b border-gray-200 flex items-center">
                    <div className="flex-shrink-0 mr-3">
                      <div className="h-10 w-10 rounded-full flex items-center justify-center" style={{ backgroundColor: 'rgba(0, 80, 145, 0.1)' }}>
                        <i className={`bi ${category.icon}`} style={{ color: JADE_BLUE }}></i>
                      </div>
                    </div>
                    <div>
                      <h3 className="text-lg leading-6 font-medium" style={{ color: JADE_BLUE }}>{category.name}</h3>
                      <p className="mt-1 max-w-2xl text-sm text-gray-500">
                        {category.tasks.filter(t => t.completed).length} of {category.tasks.length} completed
                      </p>
                    </div>
                  </div>
                  <div className="bg-white">
                    <ul className="divide-y divide-gray-200">
                      {category.tasks.map((task) => {
                        const priorityStyle = getPriorityStyles(task.priority);
                        return (
                          <li key={task.id} className="px-4 py-4 sm:px-6 hover:bg-gray-50 transition-colors">
                            <div className="flex items-center">
                              <div className="mr-4 flex-shrink-0">
                                <input
                                  id={`task-${task.id}`}
                                  name={`task-${task.id}`}
                                  type="checkbox"
                                  className="h-5 w-5 focus:ring-2 focus:ring-offset-2 border-gray-300 rounded transition-colors"
                                  checked={task.completed}
                                  onChange={() => toggleTaskCompletion(category.id, task.id)}
                                  style={{
                                    borderColor: task.completed ? '#28a745' : JADE_BLUE,
                                    backgroundColor: task.completed ? '#28a745' : 'white',
                                    color: 'white'
                                  }}
                                />
                              </div>
                              <div className="flex-1 min-w-0">
                                <label
                                  htmlFor={`task-${task.id}`}
                                  className={`text-sm font-medium ${task.completed ? 'text-gray-400 line-through' : 'text-gray-900'} cursor-pointer`}
                                >
                                  {task.title}
                                </label>
                                <div className="mt-1 flex flex-wrap items-center gap-2">
                                  <div className="flex items-center">
                                    <i className="bi bi-calendar-date text-gray-400 mr-1"></i>
                                    <p className={`text-xs ${task.completed ? 'text-gray-400' : 'text-gray-500'}`}>
                                      {new Date(task.dueDate).toLocaleDateString()}
                                    </p>
                                  </div>
                                  {!task.completed && (
                                    <span className={`text-xs font-medium ${isOverdue(task.dueDate) ? 'text-red-500' : 'text-gray-500'}`}>
                                      {getDaysStatus(task.dueDate)}
                                    </span>
                                  )}
                                </div>
                              </div>
                              <div className="ml-4">
                                <span
                                  className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full"
                                  style={{ backgroundColor: priorityStyle.bg, color: priorityStyle.text }}
                                >
                                  {task.priority}
                                </span>
                              </div>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </div>
              ))
            ) : (
              <div className="bg-white shadow-sm rounded-lg p-8 text-center border border-gray-200">
                <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-gray-100">
                  <i className="bi bi-check2-all text-gray-400 text-xl"></i>
                </div>
                <h3 className="mt-2 text-sm font-medium text-gray-900">No tasks found</h3>
                <p className="mt-1 text-sm text-gray-500">
                  No tasks are available for the selected filter.
                </p>
                <div className="mt-6">
                  <button
                    type="button"
                    onClick={() => setFilter('all')}
                    className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white focus:outline-none focus:ring-2 focus:ring-offset-2 transition-colors"
                    style={{ backgroundColor: JADE_BLUE }}
                  >
                    View All Tasks
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </DashboardLayout>
  );
};

export default TaskChecklist;