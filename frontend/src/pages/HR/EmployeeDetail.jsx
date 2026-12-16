
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link, useLocation } from 'react-router-dom';
import { toast } from 'react-toastify';
import employeeService from '../../services/employeeService';

const EmployeeDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const fetchEmployee = async () => {
      try {
        setLoading(true);
        const data = await employeeService.getEmployee(id);
        setEmployee(data);
        setError(null);
      } catch (err) {
        setError('Failed to load employee details: ' + (typeof err === 'string' ? err : err.message));
        toast.error('Error loading employee details');
      } finally {
        setLoading(false);
      }
    };

    fetchEmployee();
  }, [id, refreshKey, location.key]);

  if (loading) {
    return (
      <div className="flex justify-center items-center p-5">
        <div className="animate-spin h-8 w-8 border-4 border-blue-500 border-t-transparent rounded-full"></div>
        <p className="ml-3 text-gray-600">Loading employee details...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded m-3" role="alert">
        <span className="font-medium">Error:</span> {error}
        <button
          className="ml-3 text-sm text-red-700 hover:text-red-800 underline"
          onClick={() => setRefreshKey(oldKey => oldKey + 1)}
        >
          Retry
        </button>
      </div>
    );
  }

  if (!employee) {
    return (
      <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded m-3">
        Employee not found
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 mt-6">
      {/* Top header */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800 flex items-center">
          <i className="bi bi-person-vcard mr-2 text-blue-600"></i>
          Employee Details
        </h2>
        <div className="flex space-x-2">
          <button
            onClick={() => navigate('/hr/employees')}
            className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100"
          >
            <i className="bi bi-arrow-left mr-1"></i> Back
          </button>
          <button
            onClick={() => setRefreshKey(oldKey => oldKey + 1)}
            className="px-4 py-2 border border-blue-500 text-blue-600 rounded-lg hover:bg-blue-50"
          >
            <i className="bi bi-arrow-clockwise mr-1"></i> Refresh
          </button>
          <Link
            to={`/hr/employees/${id}/edit`}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            <i className="bi bi-pencil mr-1"></i> Edit
          </Link>
        </div>
      </div>

      {/* Profile card */}
      <div className="bg-white shadow-lg rounded-lg overflow-hidden mb-6">
        <div className="p-6 grid grid-cols-1 md:grid-cols-4 gap-6">
          {/* Left profile column */}
          <div className="md:col-span-1 flex flex-col items-center border-r border-gray-200">
            <div className="w-24 h-24 rounded-full bg-blue-100 flex items-center justify-center text-3xl font-bold text-blue-600 mb-4">
              {employee.firstName && employee.lastName
                ? `${employee.firstName[0]}${employee.lastName[0]}`
                : '??'}
            </div>
            <h3 className="text-xl font-semibold text-gray-800">{employee.firstName} {employee.lastName}</h3>
            <p className="text-gray-500 mb-2">{employee.position}</p>

            {/* Department Badge */}
            <span className="px-3 py-1 rounded-full bg-gray-100 text-gray-800 border border-gray-200 mb-2">
              {employee.department}
            </span>

            {/* Employee Type Badge */}
            {employee.employeeType && (
              <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-800 border border-blue-200 mb-4">
                {employee.employeeType}
              </span>
            )}

            <div className="text-sm text-gray-600 space-y-1">
              {employee.email ? (
                <p className="flex items-center break-all"><i className="bi bi-envelope mr-2"></i>{employee.email}</p>
              ) : (
                <p className="text-gray-400 italic"><i className="bi bi-envelope mr-2"></i>No email</p>
              )}
              {employee.phone ? (
                <p className="flex items-center"><i className="bi bi-telephone mr-2"></i>{employee.phone}</p>
              ) : (
                <p className="text-gray-400 italic"><i className="bi bi-telephone mr-2"></i>No phone</p>
              )}
            </div>
          </div>

          {/* Right details column */}
          <div className="md:col-span-3 space-y-6">
            {/* Progress */}
            <div>
              <h4 className="text-lg font-medium text-gray-700 mb-3">Onboarding Progress</h4>
              <div className="relative w-full bg-gray-200 rounded-full h-3">
                <div
                  className={`h-3 rounded-full text-xs text-white text-center`}
                  style={{
                    width: `${employee.onboardingProgress}%`,
                    backgroundColor:
                      employee.onboardingProgress < 50
                        ? '#facc15'
                        : employee.onboardingProgress < 100
                        ? '#3b82f6'
                        : '#22c55e',
                  }}
                >
                  {employee.onboardingProgress}%
                </div>
              </div>
              {employee.hasCompletedOnboarding && (
                <div className="mt-2 text-green-700 text-sm flex items-center">
                  <i className="bi bi-check-circle-fill mr-1"></i> Onboarding Completed
                </div>
              )}
            </div>

            {/* Info & Docs */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Personal info */}
              <div className="bg-gray-50 rounded-lg p-4 shadow-sm">
                <h5 className="text-base font-medium text-gray-700 mb-3">Work Information</h5>
                <dl className="space-y-2">
                  <div className="flex justify-between">
                    <dt className="font-medium text-gray-600">Join Date</dt>
                    <dd className="text-gray-700">{new Date(employee.joinDate).toLocaleDateString()}</dd>
                  </div>
                  {employee.employeeType && (
                    <div className="flex justify-between">
                      <dt className="font-medium text-gray-600">Employee Type</dt>
                      <dd className="text-gray-700">{employee.employeeType}</dd>
                    </div>
                  )}
                  {employee.address && (
                    <div className="flex justify-between">
                      <dt className="font-medium text-gray-600">Address</dt>
                      <dd className="text-gray-700 text-right">{employee.address}</dd>
                    </div>
                  )}
                  {employee.emergencyContact && (
                    <div className="flex justify-between">
                      <dt className="font-medium text-gray-600">Emergency Contact</dt>
                      <dd className="text-gray-700">{employee.emergencyContact}: {employee.emergencyPhone}</dd>
                    </div>
                  )}
                </dl>
              </div>

              {/* Documents */}
              <div className="bg-gray-50 rounded-lg p-4 shadow-sm">
                <h5 className="text-base font-medium text-gray-700 mb-3">Documents Status</h5>
                <ul className="divide-y divide-gray-200">
                  {employee.documents?.length > 0 ? (
                    employee.documents.map((doc, index) => (
                      <li key={index} className="flex justify-between items-center py-2">
                        <span className="text-gray-700">{doc.name}</span>
                        {doc.verified ? (
                          <span className="px-2 py-1 text-xs rounded-full bg-green-100 text-green-700 flex items-center">
                            <i className="bi bi-check-circle mr-1"></i> Verified
                          </span>
                        ) : doc.submitted ? (
                          <span className="px-2 py-1 text-xs rounded-full bg-yellow-100 text-yellow-700 flex items-center">
                            <i className="bi bi-hourglass-split mr-1"></i> Pending
                          </span>
                        ) : (
                          <span className="px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-700 flex items-center">
                            <i className="bi bi-x-circle mr-1"></i> Not Submitted
                          </span>
                        )}
                      </li>
                    ))
                  ) : (
                    <li className="text-gray-500 italic py-2 text-center">No documents available</li>
                  )}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmployeeDetail;
