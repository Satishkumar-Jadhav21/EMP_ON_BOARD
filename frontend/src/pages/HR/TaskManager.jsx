// import React, { useState, useEffect } from 'react';
// import taskService from '../../services/taskService';
// import employeeService from '../../services/employeeService';
// import { useNavigate } from 'react-router-dom';
// import DashboardLayout from '../../components/Layout/DashboardLayout';

// const TaskManager = ({ onLogout }) => {
//   const [tasks, setTasks] = useState([]);
//   const [employees, setEmployees] = useState([]);
//   const [filteredTasks, setFilteredTasks] = useState([]);
//   const [searchTerm, setSearchTerm] = useState('');
//   const [filterEmployee, setFilterEmployee] = useState('all');
//   const [filterStatus, setFilterStatus] = useState('all');
//   const [isLoading, setIsLoading] = useState(true);
//   const [error, setError] = useState(null);
//   const [showAddModal, setShowAddModal] = useState(false);
//   const [newTask, setNewTask] = useState({
//     title: '',
//     description: '',
//     category: 'General',
//     priority: 1,
//     dueDate: '',
//     employeeId: ''
//   });

//   const navigate = useNavigate();

//   useEffect(() => {
//     fetchData();
//   }, []);

//   useEffect(() => {
//     filterTasks();
//   }, [searchTerm, filterEmployee, filterStatus, tasks]);

//   const fetchData = async () => {
//     try {
//       setIsLoading(true);
//       const [tasksData, employeesData] = await Promise.all([
//         taskService.getAllTasks(),
//         employeeService.getEmployeesForTasks()
//       ]);
//       setTasks(tasksData);
//       setFilteredTasks(tasksData);
//       setEmployees(employeesData);
//     } catch (err) {
//       setError(err.message || 'Failed to fetch data');
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   const filterTasks = () => {
//     let filtered = [...tasks];

//     if (searchTerm) {
//       filtered = filtered.filter(
//         task =>
//           task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
//           task.description.toLowerCase().includes(searchTerm.toLowerCase())
//       );
//     }

//     if (filterEmployee !== 'all') {
//       filtered = filtered.filter(task => task.employeeId === parseInt(filterEmployee));
//     }

//     if (filterStatus !== 'all') {
//       filtered = filtered.filter(task => task.status === filterStatus);
//     }

//     setFilteredTasks(filtered);
//   };

//   const handleInputChange = (e) => {
//     const { name, value } = e.target;
//     setNewTask(prev => ({
//       ...prev,
//       [name]: value
//     }));
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     try {
//       await taskService.createTask(newTask);
//       setShowAddModal(false);
//       fetchData();
//       setNewTask({
//         title: '',
//         description: '',
//         category: 'General',
//         priority: 1,
//         dueDate: '',
//         employeeId: ''
//       });
//     } catch (err) {
//       setError(err.message || 'Failed to create task');
//     }
//   };

//   const handleStatusUpdate = async (taskId, newStatus) => {
//     try {
//       await taskService.updateTaskStatus(taskId, { status: newStatus });
//       fetchData();
//     } catch (err) {
//       setError(err.message || 'Failed to update task status');
//     }
//   };

//   if (isLoading) {
//     return (
//       <DashboardLayout onLogout={onLogout}>
//         <div className="flex items-center justify-center h-64">
//           <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
//           <div className="ml-3 text-lg text-gray-600">Loading tasks...</div>
//         </div>
//       </DashboardLayout>
//     );
//   }

//   return (
//     <DashboardLayout onLogout={onLogout}>
//       <div className="container mx-auto px-4 mt-6 space-y-6">
//         <div className="flex justify-between items-center">
//           <h1 className="text-2xl font-semibold text-gray-900">Task Manager</h1>
//           <button
//             onClick={() => setShowAddModal(true)}
//             className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
//           >
//             Create Task
//           </button>
//         </div>

//         {/* Filters */}
//         <div className="flex space-x-4">
//           <input
//             type="text"
//             placeholder="Search tasks..."
//             className="flex-1 px-4 py-2 border rounded-md"
//             value={searchTerm}
//             onChange={(e) => setSearchTerm(e.target.value)}
//           />
//           <select
//             value={filterEmployee}
//             onChange={(e) => setFilterEmployee(e.target.value)}
//             className="px-4 py-2 border rounded-md"
//           >
//             <option value="all">All Employees</option>
//             {employees.map(emp => (
//               <option key={emp.id} value={emp.id}>
//                 {emp.firstName} {emp.lastName}
//               </option>
//             ))}
//           </select>
//           <select
//             value={filterStatus}
//             onChange={(e) => setFilterStatus(e.target.value)}
//             className="px-4 py-2 border rounded-md"
//           >
//             <option value="all">All Status</option>
//             <option value="Pending">Pending</option>
//             <option value="In Progress">In Progress</option>
//             <option value="Completed">Completed</option>
//           </select>
//         </div>

//         {/* Task List */}
//         <div className="bg-white shadow overflow-hidden sm:rounded-md">
//           <ul className="divide-y divide-gray-200">
//             {filteredTasks.map((task) => (
//               <li key={task.id}>
//                 <div className="px-4 py-4 sm:px-6">
//                   <div className="flex items-center justify-between">
//                     <div className="flex-1">
//                       <h3 className="text-lg font-medium text-gray-900">{task.title}</h3>
//                       <p className="mt-1 text-sm text-gray-600">{task.description}</p>
//                       <div className="mt-2 flex items-center text-sm text-gray-500">
//                         <span className="mr-4">Assigned to: {task.employeeName}</span>
//                         <span className="mr-4">Due: {new Date(task.dueDate).toLocaleDateString()}</span>
//                         <span className="mr-4">Priority: {task.priority}</span>
//                         <span className={`px-2 py-1 text-xs rounded-full ${
//                           task.status === 'Completed'
//                             ? 'bg-green-100 text-green-800'
//                             : task.status === 'In Progress'
//                             ? 'bg-yellow-100 text-yellow-800'
//                             : 'bg-gray-100 text-gray-800'
//                         }`}>
//                           {task.status}
//                         </span>
//                       </div>
//                     </div>
//                     <div className="ml-4">
//                       <select
//                         value={task.status}
//                         onChange={(e) => handleStatusUpdate(task.id, e.target.value)}
//                         className="px-3 py-1 border rounded-md text-sm"
//                       >
//                         <option value="Pending">Pending</option>
//                         <option value="In Progress">In Progress</option>
//                         <option value="Completed">Completed</option>
//                       </select>
//                     </div>
//                   </div>
//                 </div>
//               </li>
//             ))}
//           </ul>
//         </div>
//       </div>

//       {/* Add Task Modal */}
//       {showAddModal && (
//         <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center p-4">
//           <div className="bg-white rounded-lg max-w-md w-full p-6">
//             <h2 className="text-xl font-semibold mb-4">Create New Task</h2>
//             <form onSubmit={handleSubmit} className="space-y-4">
//               <div>
//                 <label className="block text-sm font-medium text-gray-700">Title</label>
//                 <input
//                   type="text"
//                   name="title"
//                   required
//                   value={newTask.title}
//                   onChange={handleInputChange}
//                   className="mt-1 block w-full border rounded-md px-3 py-2"
//                 />
//               </div>
//               <div>
//                 <label className="block text-sm font-medium text-gray-700">Description</label>
//                 <textarea
//                   name="description"
//                   rows="3"
//                   value={newTask.description}
//                   onChange={handleInputChange}
//                   className="mt-1 block w-full border rounded-md px-3 py-2"
//                 />
//               </div>
//               <div className="grid grid-cols-2 gap-4">
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700">Category</label>
//                   <select
//                     name="category"
//                     value={newTask.category}
//                     onChange={handleInputChange}
//                     className="mt-1 block w-full border rounded-md px-3 py-2"
//                   >
//                     <option value="General">General</option>
//                     <option value="Documentation">Documentation</option>
//                     <option value="Training">Training</option>
//                     <option value="IT Setup">IT Setup</option>
//                   </select>
//                 </div>
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700">Priority</label>
//                   <select
//                     name="priority"
//                     value={newTask.priority}
//                     onChange={handleInputChange}
//                     className="mt-1 block w-full border rounded-md px-3 py-2"
//                   >
//                     <option value="1">Low</option>
//                     <option value="2">Medium</option>
//                     <option value="3">High</option>
//                   </select>
//                 </div>
//               </div>
//               <div>
//                 <label className="block text-sm font-medium text-gray-700">Due Date</label>
//                 <input
//                   type="date"
//                   name="dueDate"
//                   required
//                   value={newTask.dueDate}
//                   onChange={handleInputChange}
//                   className="mt-1 block w-full border rounded-md px-3 py-2"
//                 />
//               </div>
//               <div>
//                 <label className="block text-sm font-medium text-gray-700">Assign To</label>
//                 <select
//                   name="employeeId"
//                   required
//                   value={newTask.employeeId}
//                   onChange={handleInputChange}
//                   className="mt-1 block w-full border rounded-md px-3 py-2"
//                 >
//                   <option value="">Select Employee</option>
//                   {employees.map(emp => (
//                     <option key={emp.id} value={emp.id}>
//                       {emp.firstName} {emp.lastName}
//                     </option>
//                   ))}
//                 </select>
//               </div>
//               <div className="flex justify-end space-x-3 mt-6">
//                 <button
//                   type="button"
//                   onClick={() => setShowAddModal(false)}
//                   className="px-4 py-2 border rounded-md text-gray-600 hover:bg-gray-50"
//                 >
//                   Cancel
//                 </button>
//                 <button
//                   type="submit"
//                   className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
//                 >
//                   Create Task
//                 </button>
//               </div>
//             </form>
//           </div>
//         </div>
//       )}

//       {error && (
//         <div className="fixed bottom-4 right-4 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
//           <p>{error}</p>
//           <button
//             onClick={() => setError(null)}
//             className="absolute top-0 right-0 px-4 py-3"
//           >
//             <span className="text-2xl">&times;</span>
//           </button>
//         </div>
//       )}
//     </DashboardLayout>
//   );
// };

// export default TaskManager;





import React, { useState, useEffect } from 'react';
import taskService from '../../services/taskService';
import employeeService from '../../services/employeeService';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/Layout/DashboardLayout';

const TaskManager = ({ onLogout }) => {
  const [tasks, setTasks] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [filteredTasks, setFilteredTasks] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterEmployee, setFilterEmployee] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    category: 'General',
    priority: 1,
    dueDate: '',
    employeeId: ''
  });

  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    filterTasks();
  }, [searchTerm, filterEmployee, filterStatus, tasks]);

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const [tasksData, employeesData] = await Promise.all([
        taskService.getAllTasks(),
        employeeService.getEmployeesForTasks()
      ]);
      setTasks(tasksData);
      setFilteredTasks(tasksData);
      setEmployees(employeesData);
    } catch (err) {
      setError(err.message || 'Failed to fetch data');
    } finally {
      setIsLoading(false);
    }
  };

  const filterTasks = () => {
    let filtered = [...tasks];

    if (searchTerm) {
      filtered = filtered.filter(
        task =>
          task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          task.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (filterEmployee !== 'all') {
      filtered = filtered.filter(
        task => String(task.employeeId) === String(filterEmployee)
      );
    }

    if (filterStatus !== 'all') {
      filtered = filtered.filter(task => task.status === filterStatus);
    }

    setFilteredTasks(filtered);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewTask(prev => ({
      ...prev,
      [name]: name === "priority" ? parseInt(value) : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await taskService.createTask(newTask);
      setShowAddModal(false);
      fetchData();
      setNewTask({
        title: '',
        description: '',
        category: 'General',
        priority: 1,
        dueDate: '',
        employeeId: ''
      });
    } catch (err) {
      setError(err.message || 'Failed to create task');
    }
  };

  const handleStatusUpdate = async (taskId, newStatus) => {
    try {
      await taskService.updateTaskStatus(taskId, { status: newStatus });
      fetchData();
    } catch (err) {
      setError(err.message || 'Failed to update task status');
    }
  };

  if (isLoading) {
    return (
      <DashboardLayout onLogout={onLogout}>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
          <div className="ml-3 text-lg text-gray-600">Loading tasks...</div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout onLogout={onLogout}>
      <div className="container mx-auto px-4 mt-6 space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-semibold text-gray-900">Task Manager</h1>
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            Create Task
          </button>
        </div>

        {/* Filters */}
        <div className="flex space-x-4">
          <input
            type="text"
            placeholder="Search tasks..."
            className="flex-1 px-4 py-2 border rounded-md"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <select
            value={filterEmployee}
            onChange={(e) => setFilterEmployee(e.target.value)}
            className="px-4 py-2 border rounded-md"
          >
            <option value="all">All Employees</option>
            {employees.map(emp => (
              <option key={emp.id} value={emp.id}>
                {emp.firstName} {emp.lastName}
              </option>
            ))}
          </select>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2 border rounded-md"
          >
            <option value="all">All Status</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>
        </div>

        {/* Task List */}
        <div className="bg-white shadow overflow-hidden sm:rounded-md">
          {filteredTasks.length === 0 ? (
            <div className="p-6 text-center text-gray-500">No tasks found.</div>
          ) : (
            <ul className="divide-y divide-gray-200">
              {filteredTasks.map((task) => (
                <li key={task.id}>
                  <div className="px-4 py-4 sm:px-6">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <h3 className="text-lg font-medium text-gray-900">{task.title}</h3>
                        <p className="mt-1 text-sm text-gray-600">{task.description}</p>
                        <div className="mt-2 flex items-center text-sm text-gray-500">
                          <span className="mr-4">Assigned to: {task.employeeName}</span>
                          <span className="mr-4">Due: {new Date(task.dueDate).toLocaleDateString()}</span>
                          <span className="mr-4">Priority: {task.priority}</span>
                          <span className={`px-2 py-1 text-xs rounded-full ${
                            task.status === 'Completed'
                              ? 'bg-green-100 text-green-800'
                              : task.status === 'In Progress'
                              ? 'bg-yellow-100 text-yellow-800'
                              : 'bg-gray-100 text-gray-800'
                          }`}>
                            {task.status}
                          </span>
                        </div>
                      </div>
                      <div className="ml-4">
                        <select
                          value={task.status}
                          onChange={(e) => handleStatusUpdate(task.id, e.target.value)}
                          className="px-3 py-1 border rounded-md text-sm"
                        >
                          <option value="Pending">Pending</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Completed">Completed</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Add Task Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h2 className="text-xl font-semibold mb-4">Create New Task</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Title</label>
                <input
                  type="text"
                  name="title"
                  required
                  value={newTask.title}
                  onChange={handleInputChange}
                  className="mt-1 block w-full border rounded-md px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Description</label>
                <textarea
                  name="description"
                  rows="3"
                  value={newTask.description}
                  onChange={handleInputChange}
                  className="mt-1 block w-full border rounded-md px-3 py-2"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Category</label>
                  <select
                    name="category"
                    value={newTask.category}
                    onChange={handleInputChange}
                    className="mt-1 block w-full border rounded-md px-3 py-2"
                  >
                    <option value="General">General</option>
                    <option value="Documentation">Documentation</option>
                    <option value="Training">Training</option>
                    <option value="IT Setup">IT Setup</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Priority</label>
                  <select
                    name="priority"
                    value={newTask.priority}
                    onChange={handleInputChange}
                    className="mt-1 block w-full border rounded-md px-3 py-2"
                  >
                    <option value="1">Low</option>
                    <option value="2">Medium</option>
                    <option value="3">High</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Due Date</label>
                <input
                  type="date"
                  name="dueDate"
                  required
                  value={newTask.dueDate}
                  onChange={handleInputChange}
                  className="mt-1 block w-full border rounded-md px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Assign To</label>
                <select
                  name="employeeId"
                  required
                  value={newTask.employeeId}
                  onChange={handleInputChange}
                  className="mt-1 block w-full border rounded-md px-3 py-2"
                >
                  <option value="">Select Employee</option>
                  {employees.map(emp => (
                    <option key={emp.id} value={emp.id}>
                      {emp.firstName} {emp.lastName}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end space-x-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 border rounded-md text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                >
                  Create Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {error && (
        <div className="fixed bottom-4 right-4 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          <p>{error}</p>
          <button
            onClick={() => setError(null)}
            className="absolute top-0 right-0 px-4 py-3"
          >
            <span className="text-2xl">&times;</span>
          </button>
        </div>
      )}
    </DashboardLayout>
  );
};

export default TaskManager;
