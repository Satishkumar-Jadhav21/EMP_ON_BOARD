
import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import employeeService from "../../services/employeeService";
import DashboardLayout from "../../components/Layout/DashboardLayout";

const EmployeeList = ({ onLogout }) => {
  const [employees, setEmployees] = useState([]);
  const [filteredEmployees, setFilteredEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [departmentFilter, setDepartmentFilter] = useState("all");
  const [sortConfig, setSortConfig] = useState({
    key: "joinDate",
    direction: "descending",
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [employeeToDelete, setEmployeeToDelete] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const navigate = useNavigate();

  const departments =
    employees.length > 0
      ? ["all", ...new Set(employees.map((emp) => emp.department).filter(Boolean))]
      : ["all"];

  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        setLoading(true);
        const data = await employeeService.getAllEmployees();
        setEmployees(data);
        setFilteredEmployees(data);
        setError(null);
      } catch (err) {
        setError(
          "Failed to load employees: " +
            (typeof err === "string" ? err : err.message)
        );
      } finally {
        setLoading(false);
      }
    };

    fetchEmployees();
  }, []);

  useEffect(() => {
    let result = [...employees];

    if (searchTerm) {
      result = result.filter(
        (employee) =>
          employee.firstName
            .toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          employee.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          employee.position?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          employee.department?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          employee.employeeType?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (statusFilter !== "all") {
      if (statusFilter === "completed") {
        result = result.filter((employee) => employee.onboardingProgress >= 100);
      } else {
        result = result.filter((employee) => employee.onboardingProgress < 100);
      }
    }

    if (departmentFilter !== "all") {
      result = result.filter(
        (employee) => employee.department === departmentFilter
      );
    }

    if (sortConfig.key) {
      result.sort((a, b) => {
        let aValue = a[sortConfig.key];
        let bValue = b[sortConfig.key];

        if (sortConfig.key === "name") {
          aValue = `${a.firstName} ${a.lastName}`;
          bValue = `${b.firstName} ${b.lastName}`;
        }

        if (aValue === null || aValue === undefined)
          return sortConfig.direction === "ascending" ? -1 : 1;
        if (bValue === null || bValue === undefined)
          return sortConfig.direction === "ascending" ? 1 : -1;

        if (typeof aValue === "string") {
          return sortConfig.direction === "ascending"
            ? aValue.localeCompare(bValue)
            : bValue.localeCompare(aValue);
        } else {
          return sortConfig.direction === "ascending"
            ? aValue - bValue
            : bValue - aValue;
        }
      });
    }

    setFilteredEmployees(result);
    setCurrentPage(1);
  }, [employees, searchTerm, statusFilter, departmentFilter, sortConfig]);

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentEmployees = filteredEmployees.slice(
    indexOfFirstItem,
    indexOfLastItem
  );

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  const requestSort = (key) => {
    let direction = "ascending";
    if (sortConfig.key === key && sortConfig.direction === "ascending") {
      direction = "descending";
    }
    setSortConfig({ key, direction });
  };

  const getSortIndicator = (key) => {
    if (sortConfig.key === key) {
      return sortConfig.direction === "ascending" ? "↑" : "↓";
    }
    return "";
  };

  const handleDeleteEmployee = async () => {
    if (!employeeToDelete) return;

    try {
      setDeleteLoading(true);
      await employeeService.deleteEmployee(employeeToDelete.id);
      setEmployees(employees.filter((emp) => emp.id !== employeeToDelete.id));
      setSuccessMessage("Employee deleted successfully");
      setTimeout(() => setSuccessMessage(""), 4000);
    } catch (err) {
      setError(`Failed to delete employee: ${err.message || "Unknown error"}`);
      setTimeout(() => setError(""), 4000);
    } finally {
      setDeleteLoading(false);
      setShowDeleteModal(false);
      setEmployeeToDelete(null);
    }
  };

  if (loading) {
    return (
      <DashboardLayout onLogout={onLogout}>
        <div className="flex flex-col items-center justify-center p-10">
          <div className="animate-spin h-10 w-10 border-4 border-blue-500 border-t-transparent rounded-full"></div>
          <p className="mt-3 text-gray-600 font-medium">
            Loading employees...
          </p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout onLogout={onLogout}>
      <div className="container mx-auto px-4 mt-6">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800 flex items-center">
            <i className="bi bi-people-fill mr-2 text-blue-600"></i>
            Employee Directory
          </h2>
          <div className="flex space-x-2">
            <Link
              to="/hr/employees/add"
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg shadow transition-all"
            >
              <i className="bi bi-person-plus-fill mr-1" aria-hidden="true"></i> Add Employee
            </Link>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white shadow-md rounded-lg p-4 mb-6 flex flex-wrap gap-4">
          <div className="flex-1 min-w-[200px]">
            <input
              type="text"
              placeholder="Search by name, position, department, type..."
              className="w-full border-gray-300 rounded-lg px-3 py-2 focus:ring focus:ring-blue-200"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <select
            className="border-gray-300 rounded-lg px-3 py-2 focus:ring focus:ring-blue-200"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Statuses</option>
            <option value="completed">Completed</option>
            <option value="inprogress">In Progress</option>
          </select>
          <select
            className="border-gray-300 rounded-lg px-3 py-2 focus:ring focus:ring-blue-200"
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
          >
            <option value="all">All Departments</option>
            {departments
              .filter((dept) => dept !== "all")
              .map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
          </select>
          <span className="self-center text-sm text-gray-600 font-medium">
            {filteredEmployees.length} employees
          </span>
        </div>

        {/* Table */}
        <div className="bg-white shadow-md rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 text-sm">
              <thead className="bg-gray-50">
                <tr>
                  {[
                    "No",
                    "Employee ID",
                    "Name",
                    "Position",
                    "Department",
                    "Employee Type", // 🔹 New column
                    "Join Date",
                    "Onboarding",
                    "Actions",
                  ].map((col, idx) => (
                    <th
                      key={idx}
                      className="px-6 py-3 text-left font-medium text-gray-600 uppercase tracking-wider"
                    >
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {currentEmployees.length > 0 ? (
                  currentEmployees.map((employee, index) => (
                    <tr
                      key={employee.id}
                      className="hover:bg-gray-50 transition-all"
                    >
                      <td className="px-6 py-4">{indexOfFirstItem + index + 1}</td>
                      <td className="px-6 py-4">{employee.id}</td>
                      <td className="px-6 py-4 font-medium text-gray-800">
                        {employee.firstName} {employee.lastName}
                      </td>
                      <td className="px-6 py-4">{employee.position || "—"}</td>
                      <td className="px-6 py-4">{employee.department || "—"}</td>
                      <td className="px-6 py-4">{employee.employeeType || "—"}</td>
                      <td className="px-6 py-4">
                        {new Date(employee.joinDate).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-2 py-1 text-xs font-semibold rounded-full ${
                            employee.onboardingProgress >= 100
                              ? "bg-green-100 text-green-700"
                              : "bg-yellow-100 text-yellow-700"
                          }`}
                        >
                          {employee.onboardingProgress >= 100
                            ? "Completed"
                            : "In Progress"}
                        </span>
                      </td>
                      <td className="px-6 py-4 flex space-x-2">
                        <Link
                          to={`/hr/employees/${employee.id}`}
                          className="text-blue-600 hover:text-blue-800"
                          aria-label={`View details for ${employee.firstName} ${employee.lastName}`}
                        >
                          <i className="bi bi-eye" aria-hidden="true"></i>
                        </Link>
                        <Link
                          to={`/hr/employees/${employee.id}/edit`}
                          className="text-gray-600 hover:text-gray-900"
                          aria-label={`Edit ${employee.firstName} ${employee.lastName}`}
                        >
                          <i className="bi bi-pencil" aria-hidden="true"></i>
                        </Link>
                        <button
                          onClick={() => {
                            setEmployeeToDelete(employee);
                            setShowDeleteModal(true);
                          }}
                          className="text-red-600 hover:text-red-800"
                          aria-label={`Delete ${employee.firstName} ${employee.lastName}`}
                        >
                          <i className="bi bi-trash" aria-hidden="true"></i>
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan="9"
                      className="px-6 py-10 text-center text-gray-500"
                    >
                      <i className="bi bi-folder-x text-4xl mb-3" aria-hidden="true"></i>
                      <p>No employees found</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Pagination */}
        {filteredEmployees.length > itemsPerPage && (
          <div className="flex items-center justify-center my-6">
            <nav className="flex gap-2">
              {Array.from(
                { length: Math.ceil(filteredEmployees.length / itemsPerPage) },
                (_, i) => (
                  <button
                    key={i + 1}
                    onClick={() => paginate(i + 1)}
                    className={`px-3 py-1 rounded-md border ${
                      currentPage === i + 1
                        ? "bg-blue-600 text-white"
                        : "bg-white text-gray-600 hover:bg-gray-50"
                    }`}
                    aria-label={`Go to page ${i + 1}`}
                  >
                    {i + 1}
                  </button>
                )
              )}
            </nav>
          </div>
        )}

        {/* Delete Modal */}
        {showDeleteModal && (
          <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50">
            <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-md">
              <h3 className="text-lg font-semibold text-gray-800 mb-3">
                Delete Employee
              </h3>
              <p className="text-sm text-gray-600 mb-4">
                Are you sure you want to delete{" "}
                <strong>
                  {employeeToDelete?.firstName} {employeeToDelete?.lastName}
                </strong>
                ? This action cannot be undone.
              </p>
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded hover:bg-gray-200"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDeleteEmployee}
                  disabled={deleteLoading}
                  className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
                >
                  {deleteLoading ? "Deleting..." : "Delete"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default EmployeeList;
