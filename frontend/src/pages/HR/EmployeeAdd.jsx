// import React, { useState } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { toast } from 'react-toastify';
// import employeeService from '../../services/employeeService';

// const EmployeeAdd = () => {
//   const navigate = useNavigate();
//   const [saving, setSaving] = useState(false);
//   const [error, setError] = useState(null);
//   const [newEmployee, setNewEmployee] = useState({
//     firstName: '',
//     lastName: '',
//     email: '',
//     phone: '',
//     department: '',
//     position: '',
//     joinDate: new Date().toISOString().split('T')[0],
//     address: '',
//     username: '',
//     password: ''
//   });

//   const handleChange = (e) => {
//     const { name, value } = e.target;
//     setNewEmployee({
//       ...newEmployee,
//       [name]: value,
//     });
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     try {
//       setSaving(true);
//       await employeeService.createEmployee(newEmployee);
//       toast.success('Employee added successfully');
//       navigate('/hr/employees');
//     } catch (err) {
//       setError('Failed to add employee: ' + (typeof err === 'string' ? err : err.message));
//       toast.error('Error adding employee');
//     } finally {
//       setSaving(false);
//     }
//   };

//   return (
//     <div className="container mx-auto px-4 mt-6">
//       <div className="flex justify-between items-center mb-6">
//         <h2 className="text-2xl font-bold text-gray-800">
//           <i className="bi bi-person-plus-fill mr-2"></i>
//           Add New Employee
//         </h2>
//         <button
//           className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600 transition-colors"
//           onClick={() => navigate('/hr/employees')}
//         >
//           <i className="bi bi-arrow-left mr-1"></i> Back to List
//         </button>
//       </div>

//       {error && (
//         <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6" role="alert">
//           <i className="bi bi-exclamation-triangle-fill mr-2"></i>
//           {error}
//         </div>
//       )}

//       <div className="bg-white shadow-md rounded-lg overflow-hidden">
//         <div className="p-6">
//           <form onSubmit={handleSubmit}>
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
//               <div>
//                 <h4 className="text-lg font-medium text-gray-700 mb-4">Personal Information</h4>
                
//                 <div className="mb-4">
//                   <label htmlFor="firstName" className="block text-sm font-medium text-gray-700 mb-1">First Name</label>
//                   <input
//                     type="text"
//                     className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
//                     id="firstName"
//                     name="firstName"
//                     value={newEmployee.firstName}
//                     onChange={handleChange}
//                     required
//                   />
//                 </div>
                
//                 <div className="mb-4">
//                   <label htmlFor="lastName" className="block text-sm font-medium text-gray-700 mb-1">Last Name</label>
//                   <input
//                     type="text"
//                     className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
//                     id="lastName"
//                     name="lastName"
//                     value={newEmployee.lastName}
//                     onChange={handleChange}
//                     required
//                   />
//                 </div>
                
//                 <div className="mb-4">
//                   <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">Email</label>
//                   <input
//                     type="email"
//                     className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
//                     id="email"
//                     name="email"
//                     value={newEmployee.email}
//                     onChange={handleChange}
//                     required
//                   />
//                 </div>
                
//                 <div className="mb-4">
//                   <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
//                   <input
//                     type="text"
//                     className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
//                     id="phone"
//                     name="phone"
//                     value={newEmployee.phone}
//                     onChange={handleChange}
//                   />
//                 </div>
                
//                 <div className="mb-4">
//                   <label htmlFor="address" className="block text-sm font-medium text-gray-700 mb-1">Address</label>
//                   <textarea
//                     className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
//                     id="address"
//                     name="address"
//                     value={newEmployee.address}
//                     onChange={handleChange}
//                     rows="3"
//                   ></textarea>
//                 </div>
//               </div>

//               <div>
//                 <h4 className="text-lg font-medium text-gray-700 mb-4">Work Information</h4>
                
//                 <div className="mb-4">
//                   <label htmlFor="department" className="block text-sm font-medium text-gray-700 mb-1">Department</label>
//                   <input
//                     type="text"
//                     className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
//                     id="department"
//                     name="department"
//                     value={newEmployee.department}
//                     onChange={handleChange}
//                     required
//                   />
//                 </div>
                
//                 <div className="mb-4">
//                   <label htmlFor="position" className="block text-sm font-medium text-gray-700 mb-1">Position</label>
//                   <input
//                     type="text"
//                     className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
//                     id="position"
//                     name="position"
//                     value={newEmployee.position}
//                     onChange={handleChange}
//                     required
//                   />
//                 </div>
                
//                 <div className="mb-4">
//                   <label htmlFor="joinDate" className="block text-sm font-medium text-gray-700 mb-1">Join Date</label>
//                   <input
//                     type="date"
//                     className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
//                     id="joinDate"
//                     name="joinDate"
//                     value={newEmployee.joinDate}
//                     onChange={handleChange}
//                   />
//                 </div>
                
//                 <div className="mb-4">
//                   <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-1">Username</label>
//                   <input
//                     type="text"
//                     className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
//                     id="username"
//                     name="username"
//                     value={newEmployee.username}
//                     onChange={handleChange}
//                     required
//                   />
//                 </div>
                
//                 <div className="mb-4">
//                   <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">Temporary Password</label>
//                   <input
//                     type="password"
//                     className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
//                     id="password"
//                     name="password"
//                     value={newEmployee.password}
//                     onChange={handleChange}
//                     required
//                   />
//                 </div>
//               </div>
//             </div>

//             <div className="flex justify-end">
//               <button 
//                 type="submit" 
//                 className={`px-4 py-2 bg-blue-600 text-white rounded shadow hover:bg-blue-700 transition-colors ${saving ? 'opacity-75 cursor-not-allowed' : ''}`}
//                 disabled={saving}
//               >
//                 {saving ? (
//                   <div className="flex items-center">
//                     <div className="animate-spin mr-2 h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div>
//                     <span>Creating...</span>
//                   </div>
//                 ) : (
//                   <div className="flex items-center">
//                     <i className="bi bi-save mr-1"></i> Create Employee
//                   </div>
//                 )}
//               </button>
//             </div>
//           </form>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default EmployeeAdd;




// import React, { useState } from "react";
// import { useNavigate } from "react-router-dom";
// import { toast } from "react-toastify";
// import employeeService from "../../services/employeeService";

// const EmployeeAdd = () => {
//   const navigate = useNavigate();
//   const [saving, setSaving] = useState(false);
//   const [error, setError] = useState(null);

//   const [newEmployee, setNewEmployee] = useState({
//     firstName: "",
//     lastName: "",
//     email: "",
//     phone: "",
//     department: "",
//     position: "",
//     joinDate: new Date().toISOString().split("T")[0],
//     address: "",
//     username: "",
//     password: "",
//   });

//   const handleChange = (e) => {
//     const { name, value } = e.target;
//     setNewEmployee({
//       ...newEmployee,
//       [name]: value,
//     });
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     try {
//       setSaving(true);
//       await employeeService.createEmployee(newEmployee);
//       toast.success("✅ Employee added successfully");
//       navigate("/hr/employees");
//     } catch (err) {
//       setError(
//         "Failed to add employee: " +
//           (typeof err === "string" ? err : err.message)
//       );
//       toast.error("❌ Error adding employee");
//     } finally {
//       setSaving(false);
//     }
//   };

//   return (
//     <div className="container mx-auto px-4 mt-6">
//       {/* Header */}
//       <div className="flex justify-between items-center mb-6">
//         <h2 className="text-2xl font-bold text-gray-800 flex items-center">
//           <i className="bi bi-person-plus-fill mr-2 text-blue-600"></i>
//           Add New Employee
//         </h2>
//         <button
//           className="px-4 py-2 bg-gray-600 text-white rounded-lg shadow hover:bg-gray-700 transition-colors flex items-center"
//           onClick={() => navigate("/hr/employees")}
//         >
//           <i className="bi bi-arrow-left mr-2"></i> Back to List
//         </button>
//       </div>

//       {/* Error Alert */}
//       {error && (
//         <div
//           className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6 flex items-center"
//           role="alert"
//         >
//           <i className="bi bi-exclamation-triangle-fill mr-2"></i>
//           {error}
//         </div>
//       )}

//       {/* Card Form */}
//       <div className="bg-white shadow-md rounded-xl overflow-hidden">
//         <div className="p-6">
//           <form onSubmit={handleSubmit}>
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
//               {/* Personal Information */}
//               <div>
//                 <h4 className="text-lg font-semibold text-gray-700 mb-4 border-b pb-2">
//                   Personal Information
//                 </h4>

//                 <div className="space-y-4">
//                   <div>
//                     <label
//                       htmlFor="firstName"
//                       className="block text-sm font-medium text-gray-700"
//                     >
//                       First Name
//                     </label>
//                     <input
//                       type="text"
//                       id="firstName"
//                       name="firstName"
//                       value={newEmployee.firstName}
//                       onChange={handleChange}
//                       required
//                       className="mt-1 w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
//                     />
//                   </div>

//                   <div>
//                     <label
//                       htmlFor="lastName"
//                       className="block text-sm font-medium text-gray-700"
//                     >
//                       Last Name
//                     </label>
//                     <input
//                       type="text"
//                       id="lastName"
//                       name="lastName"
//                       value={newEmployee.lastName}
//                       onChange={handleChange}
//                       required
//                       className="mt-1 w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
//                     />
//                   </div>

//                   <div>
//                     <label
//                       htmlFor="email"
//                       className="block text-sm font-medium text-gray-700"
//                     >
//                       Email
//                     </label>
//                     <input
//                       type="email"
//                       id="email"
//                       name="email"
//                       value={newEmployee.email}
//                       onChange={handleChange}
//                       required
//                       className="mt-1 w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
//                     />
//                   </div>

//                   <div>
//                     <label
//                       htmlFor="phone"
//                       className="block text-sm font-medium text-gray-700"
//                     >
//                       Phone
//                     </label>
//                     <input
//                       type="text"
//                       id="phone"
//                       name="phone"
//                       value={newEmployee.phone}
//                       onChange={handleChange}
//                       className="mt-1 w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
//                     />
//                   </div>

//                   <div>
//                     <label
//                       htmlFor="address"
//                       className="block text-sm font-medium text-gray-700"
//                     >
//                       Address
//                     </label>
//                     <textarea
//                       id="address"
//                       name="address"
//                       value={newEmployee.address}
//                       onChange={handleChange}
//                       rows="3"
//                       className="mt-1 w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
//                     ></textarea>
//                   </div>
//                 </div>
//               </div>

//               {/* Work Information */}
//               <div>
//                 <h4 className="text-lg font-semibold text-gray-700 mb-4 border-b pb-2">
//                   Work Information
//                 </h4>

//                 <div className="space-y-4">
//                   <div>
//                     <label
//                       htmlFor="department"
//                       className="block text-sm font-medium text-gray-700"
//                     >
//                       Department
//                     </label>
//                     <input
//                       type="text"
//                       id="department"
//                       name="department"
//                       value={newEmployee.department}
//                       onChange={handleChange}
//                       required
//                       className="mt-1 w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
//                     />
//                   </div>

//                   <div>
//                     <label
//                       htmlFor="position"
//                       className="block text-sm font-medium text-gray-700"
//                     >
//                       Position
//                     </label>
//                     <input
//                       type="text"
//                       id="position"
//                       name="position"
//                       value={newEmployee.position}
//                       onChange={handleChange}
//                       required
//                       className="mt-1 w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
//                     />
//                   </div>

//                   <div>
//                     <label
//                       htmlFor="joinDate"
//                       className="block text-sm font-medium text-gray-700"
//                     >
//                       Join Date
//                     </label>
//                     <input
//                       type="date"
//                       id="joinDate"
//                       name="joinDate"
//                       value={newEmployee.joinDate}
//                       onChange={handleChange}
//                       className="mt-1 w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
//                     />
//                   </div>

//                   <div>
//                     <label
//                       htmlFor="username"
//                       className="block text-sm font-medium text-gray-700"
//                     >
//                       Username
//                     </label>
//                     <input
//                       type="text"
//                       id="username"
//                       name="username"
//                       value={newEmployee.username}
//                       onChange={handleChange}
//                       required
//                       className="mt-1 w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
//                     />
//                   </div>

//                   <div>
//                     <label
//                       htmlFor="password"
//                       className="block text-sm font-medium text-gray-700"
//                     >
//                       Temporary Password
//                     </label>
//                     <input
//                       type="password"
//                       id="password"
//                       name="password"
//                       value={newEmployee.password}
//                       onChange={handleChange}
//                       required
//                       className="mt-1 w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
//                     />
//                   </div>
//                 </div>
//               </div>
//             </div>

//             {/* Submit Button */}
//             <div className="flex justify-end mt-8">
//               <button
//                 type="submit"
//                 disabled={saving}
//                 className={`px-6 py-2 rounded-lg shadow text-white font-medium transition-all ${
//                   saving
//                     ? "bg-blue-400 cursor-not-allowed"
//                     : "bg-blue-600 hover:bg-blue-700"
//                 }`}
//               >
//                 {saving ? (
//                   <div className="flex items-center">
//                     <div className="animate-spin mr-2 h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div>
//                     Saving...
//                   </div>
//                 ) : (
//                   <div className="flex items-center">
//                     <i className="bi bi-save mr-2"></i> Create Employee
//                   </div>
//                 )}
//               </button>
//             </div>
//           </form>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default EmployeeAdd;





// emp type

import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import employeeService from "../../services/employeeService";

const EmployeeAdd = () => {
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const [newEmployee, setNewEmployee] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    department: "",
    position: "",
    employeeType: "", // 👈 New field
    joinDate: new Date().toISOString().split("T")[0],
    address: "",
    username: "",
    password: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setNewEmployee({
      ...newEmployee,
      [name]: value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      await employeeService.createEmployee(newEmployee);
      toast.success("Employee added successfully");
      navigate("/hr/employees");
    } catch (err) {
      setError(
        "Failed to add employee: " +
          (typeof err === "string" ? err : err.message)
      );
      toast.error("Error adding employee");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="container mx-auto px-4 mt-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800 flex items-center">
          <i className="bi bi-person-plus-fill mr-2 text-blue-600"></i>
          Add New Employee
        </h2>
        <button
          className="px-4 py-2 bg-gray-600 text-white rounded-lg shadow hover:bg-gray-700 transition-colors flex items-center"
          onClick={() => navigate("/hr/employees")}
        >
          <i className="bi bi-arrow-left mr-2"></i> Back to List
        </button>
      </div>

      {/* Error Alert */}
      {error && (
        <div
          className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6 flex items-center"
          role="alert"
        >
          <i className="bi bi-exclamation-triangle-fill mr-2"></i>
          {error}
        </div>
      )}

      {/* Card Form */}
      <div className="bg-white shadow-md rounded-xl overflow-hidden">
        <div className="p-6">
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Personal Information */}
              <div>
                <h4 className="text-lg font-semibold text-gray-700 mb-4 border-b pb-2">
                  Personal Information
                </h4>

                <div className="space-y-4">
                  {/* First Name */}
                  <div>
                    <label
                      htmlFor="firstName"
                      className="block text-sm font-medium text-gray-700"
                    >
                      First Name
                    </label>
                    <input
                      type="text"
                      id="firstName"
                      name="firstName"
                      value={newEmployee.firstName}
                      onChange={handleChange}
                      required
                      className="mt-1 w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
                    />
                  </div>

                  {/* Last Name */}
                  <div>
                    <label
                      htmlFor="lastName"
                      className="block text-sm font-medium text-gray-700"
                    >
                      Last Name
                    </label>
                    <input
                      type="text"
                      id="lastName"
                      name="lastName"
                      value={newEmployee.lastName}
                      onChange={handleChange}
                      required
                      className="mt-1 w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
                    />
                  </div>

                  {/* Email */}
                  <div>
                    <label
                      htmlFor="email"
                      className="block text-sm font-medium text-gray-700"
                    >
                      Email
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={newEmployee.email}
                      onChange={handleChange}
                      required
                      className="mt-1 w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
                    />
                  </div>

                  {/* Phone */}
                  <div>
                    <label
                      htmlFor="phone"
                      className="block text-sm font-medium text-gray-700"
                    >
                      Phone
                    </label>
                    <input
                      type="text"
                      id="phone"
                      name="phone"
                      value={newEmployee.phone}
                      onChange={handleChange}
                      className="mt-1 w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
                    />
                  </div>

                  {/* Address */}
                  <div>
                    <label
                      htmlFor="address"
                      className="block text-sm font-medium text-gray-700"
                    >
                      Address
                    </label>
                    <textarea
                      id="address"
                      name="address"
                      value={newEmployee.address}
                      onChange={handleChange}
                      rows="3"
                      className="mt-1 w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
                    ></textarea>
                  </div>
                </div>
              </div>

              {/* Work Information */}
              <div>
                <h4 className="text-lg font-semibold text-gray-700 mb-4 border-b pb-2">
                  Work Information
                </h4>

                <div className="space-y-4">
                  {/* Department */}
                  <div>
                    <label
                      htmlFor="department"
                      className="block text-sm font-medium text-gray-700"
                    >
                      Department
                    </label>
                    <input
                      type="text"
                      id="department"
                      name="department"
                      value={newEmployee.department}
                      onChange={handleChange}
                      required
                      className="mt-1 w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
                    />
                  </div>

                  {/* Position */}
                  <div>
                    <label
                      htmlFor="position"
                      className="block text-sm font-medium text-gray-700"
                    >
                      Position
                    </label>
                    <input
                      type="text"
                      id="position"
                      name="position"
                      value={newEmployee.position}
                      onChange={handleChange}
                      required
                      className="mt-1 w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
                    />
                  </div>

                  {/* 👇 Employee Type (new field) */}
                  <div>
                    <label
                      htmlFor="employeeType"
                      className="block text-sm font-medium text-gray-700"
                    >
                      Employee Type
                    </label>
                    <select
                      id="employeeType"
                      name="employeeType"
                      value={newEmployee.employeeType}
                      onChange={handleChange}
                      required
                      className="mt-1 w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
                    >
                      <option value="">Select Type</option>
                      <option value="Full-Time">Full-Time</option>
                      <option value="Part-Time">Part-Time</option>
                      <option value="Intern">Intern</option>
                      <option value="Contract">Contract</option>
                    </select>
                  </div>

                  {/* Join Date */}
                  <div>
                    <label
                      htmlFor="joinDate"
                      className="block text-sm font-medium text-gray-700"
                    >
                      Join Date
                    </label>
                    <input
                      type="date"
                      id="joinDate"
                      name="joinDate"
                      value={newEmployee.joinDate}
                      onChange={handleChange}
                      className="mt-1 w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
                    />
                  </div>

                  {/* Username */}
                  <div>
                    <label
                      htmlFor="username"
                      className="block text-sm font-medium text-gray-700"
                    >
                      Username
                    </label>
                    <input
                      type="text"
                      id="username"
                      name="username"
                      value={newEmployee.username}
                      onChange={handleChange}
                      required
                      className="mt-1 w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
                    />
                  </div>

                  {/* Password */}
                  <div>
                    <label
                      htmlFor="password"
                      className="block text-sm font-medium text-gray-700"
                    >
                      Temporary Password
                    </label>
                    <input
                      type="password"
                      id="password"
                      name="password"
                      value={newEmployee.password}
                      onChange={handleChange}
                      required
                      className="mt-1 w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex justify-end mt-8">
              <button
                type="submit"
                disabled={saving}
                className={`px-6 py-2 rounded-lg shadow text-white font-medium transition-all ${
                  saving
                    ? "bg-blue-400 cursor-not-allowed"
                    : "bg-blue-600 hover:bg-blue-700"
                }`}
              >
                {saving ? (
                  <div className="flex items-center">
                    <div className="animate-spin mr-2 h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div>
                    Saving...
                  </div>
                ) : (
                  <div className="flex items-center">
                    <i className="bi bi-save mr-2"></i> Create Employee
                  </div>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EmployeeAdd;
