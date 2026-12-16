import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../components/Layout/DashboardLayout';
import hrService from '../../services/hrService';

// JADE Global brand colors
const JADE_BLUE = '#005091';
const JADE_YELLOW = '#F7A900';

const ContactHR = ({ onLogout }) => {
  const [hrStaff, setHRStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchHRContacts = async () => {
      try {
        setLoading(true);
        // Get all HR contacts using the new getAllHRContacts method
        const hrContacts = await hrService.getAllHRContacts();
        
        if (hrContacts && hrContacts.length > 0) {
          setHRStaff(hrContacts);
        } else {
          // If no HR contacts are returned, set a fallback
          setHRStaff([{
            id: 'default',
            firstName: 'HR',
            lastName: 'Department',
            position: 'HR Manager',
            department: 'Human Resources',
            email: 'hr@company.com',
            phone: 'Not specified'
          }]);
        }
        setError(null);
      } catch (err) {
        console.error('Error fetching HR contacts:', err);
        setError('Failed to load HR contact information. Please try again later.');
        
        // Set default HR profile as fallback
        setHRStaff([{
          id: 'default',
          firstName: 'HR',
          lastName: 'Manager',
          position: 'HR Manager',
          department: 'Human Resources',
          email: 'hr@company.com',
          phone: 'Not specified'
        }]);
      } finally {
        setLoading(false);
      }
    };

    fetchHRContacts();
  }, []);

  if (loading) {
    return (
      <DashboardLayout onLogout={onLogout}>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout onLogout={onLogout}>
      <div className="container mx-auto px-4 py-6">
        <div className="bg-white shadow-md rounded-lg overflow-hidden mb-6">
          <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-800">Contact HR Department</h2>
          </div>
          
          <div className="p-6">
            <p className="text-gray-600 mb-6">
              Need help with your onboarding process? Contact our HR department for assistance.
            </p>
            
            {error && (
              <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-6" role="alert">
                <p>{error}</p>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {hrStaff.map((hr, index) => (
                <div key={hr.id || index} className="bg-gray-50 rounded-lg overflow-hidden shadow-sm border border-gray-200 transition-all hover:shadow-md">
                  <div className="p-6">
                    <div className="flex items-center mb-4">
                      <div className="w-16 h-16 rounded-full bg-gray-200 flex items-center justify-center text-2xl font-bold uppercase text-gray-600 mr-4">
                        {hr.firstName && hr.lastName ? 
                          `${hr.firstName[0]}${hr.lastName[0]}` : 'HR'}
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-800">{hr.firstName} {hr.lastName}</h3>
                        <p className="text-gray-600">{hr.position || 'HR Manager'}</p>
                      </div>
                    </div>

                    <div className="border-t border-gray-200 pt-4">
                      <dl className="space-y-3">
                        <div className="flex items-start">
                          <dt className="flex-shrink-0">
                            <span className="flex h-8 w-8 rounded-full items-center justify-center bg-blue-100 text-blue-500">
                              <i className="bi bi-envelope"></i>
                            </span>
                          </dt>
                          <dd className="ml-3 flex-1">
                            <span className="block text-sm font-medium text-gray-500">Email</span>
                            <a href={`mailto:${hr.email}`} className="block text-sm text-blue-600 hover:underline">{hr.email}</a>
                          </dd>
                        </div>
                        
                        <div className="flex items-start">
                          <dt className="flex-shrink-0">
                            <span className="flex h-8 w-8 rounded-full items-center justify-center bg-blue-100 text-blue-500">
                              <i className="bi bi-telephone"></i>
                            </span>
                          </dt>
                          <dd className="ml-3 flex-1">
                            <span className="block text-sm font-medium text-gray-500">Phone</span>
                            {hr.phone ? (
                              <a href={`tel:${hr.phone}`} className="block text-sm text-blue-600 hover:underline">{hr.phone}</a>
                            ) : (
                              <span className="block text-sm text-gray-400 italic">Not specified</span>
                            )}
                          </dd>
                        </div>
                        
                        <div className="flex items-start">
                          <dt className="flex-shrink-0">
                            <span className="flex h-8 w-8 rounded-full items-center justify-center bg-blue-100 text-blue-500">
                              <i className="bi bi-building"></i>
                            </span>
                          </dt>
                          <dd className="ml-3 flex-1">
                            <span className="block text-sm font-medium text-gray-500">Department</span>
                            <span className="block text-sm">{hr.department || 'Human Resources'}</span>
                          </dd>
                        </div>
                        
                        {hr.address && (
                          <div className="flex items-start">
                            <dt className="flex-shrink-0">
                              <span className="flex h-8 w-8 rounded-full items-center justify-center bg-blue-100 text-blue-500">
                                <i className="bi bi-geo-alt"></i>
                              </span>
                            </dt>
                            <dd className="ml-3 flex-1">
                              <span className="block text-sm font-medium text-gray-500">Address</span>
                              <span className="block text-sm">{hr.address}</span>
                            </dd>
                          </div>
                        )}
                      </dl>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="mt-8 p-6 bg-blue-50 rounded-lg border border-blue-100">
              <h3 className="text-lg font-semibold mb-4" style={{ color: JADE_BLUE }}>HR Support Hours</h3>
              <p className="text-gray-600">Our HR team is available to assist you during the following hours:</p>
              <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h4 className="font-medium text-gray-700">Monday - Friday</h4>
                  <p className="text-gray-600">9:00 AM - 5:00 PM</p>
                </div>
                <div>
                  <h4 className="font-medium text-gray-700">Response Time</h4>
                  <p className="text-gray-600">Within 24 business hours</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ContactHR;