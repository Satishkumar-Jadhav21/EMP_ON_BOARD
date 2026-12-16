// import React, { useState, useEffect } from 'react';
// import { useNavigate } from 'react-router-dom';
// import DashboardLayout from '../../components/Layout/DashboardLayout';

// const TrainingMaterial = ({ user, onLogout }) => {
//   const [searchTerm, setSearchTerm] = useState('');
//   const [activeCategory, setActiveCategory] = useState('all');
//   const [showModal, setShowModal] = useState(false);
//   const [selectedMaterial, setSelectedMaterial] = useState(null);
//   const [certificateFile, setCertificateFile] = useState(null);
//   const [uploadSuccess, setUploadSuccess] = useState(false);
//   const [materials, setMaterials] = useState([
//     {
//       id: 1,
//       title: 'Company Overview and Culture',
//       description: 'Learn about our company history, mission, vision, and values.',
//       type: 'video',
//       category: 'company-policy',
//       duration: '15 min',
//       completed: false,
//       link: 'https://sites.google.com/jadeglobal.com/jbuzz/jlinks',
//       externalResource: true,
//       thumbnail: 'https://images.unsplash.com/photo-1542744173-8e7e53415bb0?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
//     },
//     {
//       id: 2,
//       title: 'Information Security Training',
//       description: 'Essential security practices to protect company and customer data.',
//       type: 'course',
//       category: 'technical',
//       duration: '45 min',
//       completed: false,
//       link: 'https://www.edx.org/learn/cybersecurity/harvard-university-cs50-s-introduction-to-cybersecurity',
//       externalResource: true,
//       thumbnail: 'https://images.unsplash.com/photo-1563013544-824ae1b704d3?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
//     },
//     {
//       id: 3,
//       title: 'Employee Benefits Guide',
//       description: 'Detailed information about health insurance, retirement plans, and other benefits.',
//       type: 'document',
//       category: 'company-policy',
//       duration: '10 min read',
//       completed: false,
//       link: '/policies/benefits-guide.pdf',
//       externalResource: false,
//       thumbnail: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
//     },
//     {
//       id: 4,
//       title: 'Code of Conduct',
//       description: 'Our ethical guidelines and professional conduct expectations.',
//       type: 'document',
//       category: 'company-policy',
//       duration: '20 min read',
//       completed: false,
//       link: '/policies/code-of-conduct.pdf',
//       externalResource: false,
//       thumbnail: 'https://images.unsplash.com/photo-1521790797524-b2497295b8a0?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
//     },
//     {
//       id: 5,
//       title: 'IT Systems Overview',
//       description: 'Introduction to the company\'s technology stack and systems.',
//       type: 'interactive',
//       category: 'technical',
//       duration: '30 min',
//       completed: false,
//       link: 'https://www.coursera.org/learn/it-fundamentals-cloud',
//       externalResource: true,
//       thumbnail: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
//     },
//     {
//       id: 6,
//       title: 'Workplace Health and Safety',
//       description: 'Guidelines for maintaining a safe and healthy work environment.',
//       type: 'video',
//       category: 'company-policy',
//       duration: '25 min',
//       completed: false,
//       link: 'https://www.youtube.com/watch?v=3V_VmUj7jvk',
//       externalResource: true,
//       thumbnail: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
//     },
//     {
//       id: 7,
//       title: 'Business Communication Skills',
//       description: 'Effective communication techniques for business environments.',
//       type: 'course',
//       category: 'soft-skills',
//       duration: '60 min',
//       completed: false,
//       link: 'https://www.edx.org/learn/communication/rochester-institute-of-technology-business-communication',
//       externalResource: true,
//       thumbnail: 'https://images.unsplash.com/photo-1573497491765-dccce02b29df?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
//     },
//     {
//       id: 8,
//       title: 'Cloud Infrastructure Basics',
//       description: 'Understanding cloud computing concepts and our infrastructure.',
//       type: 'interactive',
//       category: 'technical',
//       duration: '40 min',
//       completed: false,
//       link: 'https://www.edx.org/learn/cloud-computing/the-linux-foundation-introduction-to-cloud-infrastructure-technologies',
//       externalResource: true,
//       thumbnail: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
//     },
//     {
//       id: 9,
//       title: 'Presentation Skills',
//       description: 'Techniques for creating and delivering effective presentations.',
//       type: 'video',
//       category: 'soft-skills',
//       duration: '35 min',
//       completed: false,
//       link: 'https://www.linkedin.com/learning/creating-and-giving-business-presentations',
//       externalResource: true,
//       thumbnail: 'https://images.unsplash.com/photo-1552581234-26160f608093?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
//     },
//     {
//       id: 10,
//       title: 'Prevention of Sexual Harassment (POSH)',
//       description: 'Understanding workplace harassment, prevention strategies, and reporting procedures.',
//       type: 'course',
//       category: 'company-policy',
//       duration: '30 min',
//       completed: false,
//       link: '/policies/posh-policy.pdf',
//       externalResource: false,
//       thumbnail: 'https://images.unsplash.com/photo-1557804506-669a67965ba0?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
//     },
//     {
//       id: 11,
//       title: 'Data Privacy Fundamentals',
//       description: 'Best practices for handling customer and employee data in compliance with regulations.',
//       type: 'document',
//       category: 'company-policy',
//       duration: '15 min read',
//       completed: false,
//       link: '/policies/data-privacy-policy.pdf',
//       externalResource: false,
//       thumbnail: 'https://images.unsplash.com/photo-1573164713714-d95e436ab8d6?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
//     }
//   ]);
//   const navigate = useNavigate();

//   // Function to handle closing the modal properly
//   const handleCloseModal = () => {
//     setShowModal(false);
//     // Add a small delay before clearing other states to ensure modal is fully closed
//     setTimeout(() => {
//       setSelectedMaterial(null);
//       setCertificateFile(null);
//       setUploadSuccess(false);
//     }, 300);
//   };

//   // Clean up states when component unmounts
//   useEffect(() => {
//     return () => {
//       if (showModal) {
//         // Ensure we clean up any pending modal state if the component unmounts
//         setShowModal(false);
//         setSelectedMaterial(null);
//         setCertificateFile(null);
//       }
//     };
//   }, [showModal]);

//   // Function to handle marking a course as completed
//   const handleMarkAsCompleted = (id) => {
//     const updatedMaterials = materials.map(material => 
//       material.id === id ? { ...material, completed: true } : material
//     );
//     setMaterials(updatedMaterials);
//     alert(`Training "${materials.find(m => m.id === id).title}" marked as completed!`);
//   };

//   // Function to handle opening the course modal
//   const handleOpenCourseModal = (material, e) => {
//     e.preventDefault(); // Prevent the default link behavior
//     e.stopPropagation(); // Stop event propagation to prevent multiple handlers
//     setSelectedMaterial(material);
//     setCertificateFile(null);
//     setUploadSuccess(false);
//     setShowModal(true);
//   };

//   // Function to handle going to the course URL
//   const handleGoToCourse = () => {
//     if (selectedMaterial) {
//       // Open the course link in a new tab
//       window.open(selectedMaterial.link, '_blank');
//     }
//   };

//   // Function to handle certificate file selection
//   const handleFileChange = (e) => {
//     if (e.target.files && e.target.files[0]) {
//       setCertificateFile(e.target.files[0]);
//     }
//   };

//   // Function to handle certificate upload
//   const handleUploadCertificate = () => {
//     if (!certificateFile) {
//       return;
//     }

//     // In a real application, you would upload the file to a server
//     // For now, we'll simulate a successful upload
//     setTimeout(() => {
//       // Mark the course as completed
//       if (selectedMaterial) {
//         const updatedMaterials = materials.map(material => 
//           material.id === selectedMaterial.id ? { ...material, completed: true } : material
//         );
//         setMaterials(updatedMaterials);
//       }
//       setUploadSuccess(true);
//       // Close the modal after 2 seconds
//       setTimeout(() => {
//         handleCloseModal();
//       }, 2000);
//     }, 1000);
//   };

//   // Categories for filter
//   const categories = [
//     { id: 'all', name: 'All Materials' },
//     { id: 'technical', name: 'Technical Training' },
//     { id: 'company-policy', name: 'Company Policy' },
//     { id: 'soft-skills', name: 'Soft Skills' }
//   ];

//   // Filter training materials based on search term and active category
//   const filteredMaterials = materials.filter(material => {
//     const matchesSearch = material.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
//                         material.description.toLowerCase().includes(searchTerm.toLowerCase());
//     const matchesCategory = activeCategory === 'all' || material.category === activeCategory;
//     return matchesSearch && matchesCategory;
//   });

//   // Get type badge class
//   const getTypeBadge = (type) => {
//     switch (type) {
//       case 'video':
//         return { text: 'Video', class: 'bg-blue-100 text-blue-800' };
//       case 'document':
//         return { text: 'Document', class: 'bg-green-100 text-green-800' };
//       case 'course':
//         return { text: 'Course', class: 'bg-purple-100 text-purple-800' };
//       case 'interactive':
//         return { text: 'Interactive', class: 'bg-yellow-100 text-yellow-800' };
//       default:
//         return { text: type, class: 'bg-gray-100 text-gray-800' };
//     }
//   };

//   return (
//     <DashboardLayout user={user} onLogout={onLogout}>
//       <div className="space-y-6">
//         <div className="flex justify-between items-center">
//           <h2 className="text-xl font-bold text-gray-900">Training Materials</h2>
//           <button
//             onClick={() => navigate('/employee/dashboard')}
//             className="px-4 py-2 border border-gray-300 rounded text-gray-700 hover:bg-gray-50 transition-colors"
//           >
//             <i className="bi bi-arrow-left mr-1"></i> Back to Dashboard
//           </button>
//         </div>

//         {/* Search and filter */}
//         <div className="bg-white shadow px-4 py-5 sm:rounded-lg sm:p-6">
//           <div className="md:flex md:items-center md:justify-between">
//             <div className="flex-1 min-w-0">
//               <div className="mt-1 flex rounded-md shadow-sm">
//                 <input
//                   type="text"
//                   name="search"
//                   id="search"
//                   className="focus:ring-blue-500 focus:border-blue-500 flex-1 block w-full rounded-md sm:text-sm border-gray-300 p-2 border"
//                   placeholder="Search training materials..."
//                   value={searchTerm}
//                   onChange={(e) => setSearchTerm(e.target.value)}
//                 />
//               </div>
//             </div>
//           </div>

//           {/* Category filter buttons */}
//           <div className="mt-4">
//             <div className="flex flex-wrap gap-2">
//               {categories.map((category) => (
//                 <button
//                   key={category.id}
//                   onClick={() => setActiveCategory(category.id)}
//                   className={`px-3 py-1 text-sm font-medium rounded-full ${
//                     activeCategory === category.id
//                       ? 'bg-blue-100 text-blue-800'
//                       : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
//                   }`}
//                 >
//                   {category.name}
//                 </button>
//               ))}
//             </div>
//           </div>
//         </div>

//         {/* Training Progress */}
//         <div className="bg-white shadow rounded-lg p-6">
//           <h3 className="text-lg font-medium text-gray-900">Training Progress</h3>
//           <div className="mt-4">
//             <div className="flex justify-between mb-1">
//               <span className="text-sm font-medium text-gray-700">
//                 {materials.filter(item => item.completed).length} of {materials.length} completed
//               </span>
//               <span className="text-sm font-medium text-gray-700">
//                 {Math.round((materials.filter(item => item.completed).length / materials.length) * 100)}%
//               </span>
//             </div>
//             <div className="w-full bg-gray-200 rounded-full h-2.5">
//               <div 
//                 className="bg-blue-600 h-2.5 rounded-full" 
//                 style={{ width: `${(materials.filter(item => item.completed).length / materials.length) * 100}%` }}
//               ></div>
//             </div>
//           </div>
//         </div>

//         {/* Training Material Cards */}
//         {filteredMaterials.length > 0 ? (
//           <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
//             {filteredMaterials.map((material) => (
//               <div key={material.id} className="bg-white shadow rounded-lg overflow-hidden flex flex-col">
//                 <div className="flex-shrink-0">
//                   <img className="h-48 w-full object-cover" src={material.thumbnail} alt={material.title} />
//                 </div>
//                 <div className="flex-1 bg-white p-6 flex flex-col justify-between">
//                   <div className="flex-1">
//                     <div className="flex items-center justify-between">
//                       <span className={`px-2 py-1 text-xs leading-5 font-semibold rounded-full ${getTypeBadge(material.type).class}`}>
//                         {getTypeBadge(material.type).text}
//                       </span>
//                       <span className="text-xs text-gray-500">
//                         {material.duration}
//                       </span>
//                     </div>
//                     <a href={material.link} onClick={(e) => handleOpenCourseModal(material, e)} className="block mt-2">
//                       <p className="text-lg font-semibold text-gray-900">{material.title}</p>
//                       <p className="mt-1 text-sm text-gray-600">{material.description}</p>
//                     </a>
//                   </div>
//                   <div className="mt-5">
//                     <div className="flex items-center">
//                       {material.completed ? (
//                         <span className="flex items-center text-sm text-green-600">
//                           <svg className="h-5 w-5 mr-1 text-green-500" fill="currentColor" viewBox="0 0 20 20">
//                             <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
//                           </svg>
//                           Completed
//                         </span>
//                       ) : (
//                         <button 
//                           onClick={(e) => handleOpenCourseModal(material, e)}
//                           className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
//                         >
//                           Start Training
//                         </button>
//                       )}
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             ))}
//           </div>
//         ) : (
//           <div className="bg-white shadow rounded-lg p-6 text-center">
//             <p className="text-gray-500">No training materials found matching your search.</p>
//           </div>
//         )}

//         {/* Required vs. Optional Training */}
//         <div className="bg-white shadow rounded-lg p-6">
//           <h3 className="text-lg font-medium text-gray-900 mb-4">Training Requirements</h3>
//           <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
//             <div>
//               <h4 className="text-base font-medium text-gray-900 mb-2">Required Training</h4>
//               <ul className="space-y-2">
//                 <li className="flex items-center">
//                   <span className={`mr-2 ${materials[1].completed ? 'text-green-500' : 'text-gray-300'}`}>
//                     {materials[1].completed ? '✓' : '○'}
//                   </span>
//                   <span className={`${materials[1].completed ? 'line-through text-gray-500' : ''}`}>
//                     Information Security Training
//                   </span>
//                 </li>
//                 <li className="flex items-center">
//                   <span className={`mr-2 ${materials[3].completed ? 'text-green-500' : 'text-gray-300'}`}>
//                     {materials[3].completed ? '✓' : '○'}
//                   </span>
//                   <span className={`${materials[3].completed ? 'line-through text-gray-500' : ''}`}>
//                     Code of Conduct
//                   </span>
//                 </li>
//                 <li className="flex items-center">
//                   <span className={`mr-2 ${materials[5].completed ? 'text-green-500' : 'text-gray-300'}`}>
//                     {materials[5].completed ? '✓' : '○'}
//                   </span>
//                   <span className={`${materials[5].completed ? 'line-through text-gray-500' : ''}`}>
//                     Workplace Health and Safety
//                   </span>
//                 </li>
//               </ul>
//             </div>
//             <div>
//               <h4 className="text-base font-medium text-gray-900 mb-2">Recommended Training</h4>
//               <ul className="space-y-2">
//                 <li className="flex items-center">
//                   <span className={`mr-2 ${materials[0].completed ? 'text-green-500' : 'text-gray-300'}`}>
//                     {materials[0].completed ? '✓' : '○'}
//                   </span>
//                   <span className={`${materials[0].completed ? 'line-through text-gray-500' : ''}`}>
//                     Company Overview and Culture
//                   </span>
//                 </li>
//                 <li className="flex items-center">
//                   <span className={`mr-2 ${materials[2].completed ? 'text-green-500' : 'text-gray-300'}`}>
//                     {materials[2].completed ? '✓' : '○'}
//                   </span>
//                   <span className={`${materials[2].completed ? 'line-through text-gray-500' : ''}`}>
//                     Employee Benefits Guide
//                   </span>
//                 </li>
//                 <li className="flex items-center">
//                   <span className={`mr-2 ${materials[4].completed ? 'text-green-500' : 'text-gray-300'}`}>
//                     {materials[4].completed ? '✓' : '○'}
//                   </span>
//                   <span className={`${materials[4].completed ? 'line-through text-gray-500' : ''}`}>
//                     IT Systems Overview
//                   </span>
//                 </li>
//               </ul>
//             </div>
//           </div>
//         </div>

//         {/* Course Modal */}
//         {showModal && selectedMaterial && (
//           <div className="fixed z-50 inset-0 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
//             <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
//               {/* Background overlay */}
//               <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" aria-hidden="true" onClick={handleCloseModal}></div>
              
//               <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
              
//               <div className="relative inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
//                 {/* Close button in the top right corner */}
//                 <button
//                   type="button"
//                   className="absolute top-2 right-2 text-gray-400 hover:text-gray-500 focus:outline-none"
//                   onClick={handleCloseModal}
//                 >
//                   <span className="sr-only">Close</span>
//                   <svg className="h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
//                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
//                   </svg>
//                 </button>
                
//                 <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
//                   <div className="sm:flex sm:items-start">
//                     <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left w-full">
//                       <h3 className="text-lg leading-6 font-medium text-gray-900">
//                         {selectedMaterial.title}
//                       </h3>
//                       <div className="mt-2">
//                         <p className="text-sm text-gray-500 mb-4">
//                           {selectedMaterial.description}
//                         </p>
                        
//                         {uploadSuccess ? (
//                           <div className="bg-green-50 border-l-4 border-green-400 p-4 mb-4">
//                             <div className="flex">
//                               <div className="flex-shrink-0">
//                                 <svg className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
//                                   <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
//                                 </svg>
//                               </div>
//                               <div className="ml-3">
//                                 <p className="text-sm font-medium text-green-800">
//                                   Certificate uploaded successfully! Course marked as completed.
//                                 </p>
//                               </div>
//                             </div>
//                           </div>
//                         ) : (
//                           <div className="mb-4">
//                             <div className="flex flex-col space-y-4">
//                               <button
//                                 onClick={handleGoToCourse}
//                                 className="inline-flex justify-center w-full rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:text-sm"
//                               >
//                                 <i className="bi bi-box-arrow-up-right mr-2"></i>
//                                 Start Training
//                               </button>
                              
//                               <div className="mt-2">
//                                 <label className="block text-sm font-medium text-gray-700 mb-2">
//                                   Or upload completion certificate
//                                 </label>
//                                 <div className="flex items-center">
//                                   <input
//                                     type="file"
//                                     accept=".pdf,.jpg,.jpeg,.png"
//                                     onChange={handleFileChange}
//                                     className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
//                                   />
//                                 </div>
//                                 {certificateFile && (
//                                   <p className="mt-1 text-xs text-gray-500">
//                                     Selected: {certificateFile.name}
//                                   </p>
//                                 )}
//                               </div>
                              
//                               <button
//                                 onClick={handleUploadCertificate}
//                                 disabled={!certificateFile}
//                                 className={`mt-2 inline-flex justify-center w-full rounded-md border border-transparent shadow-sm px-4 py-2 text-base font-medium text-white focus:outline-none focus:ring-2 focus:ring-offset-2 sm:text-sm ${
//                                   certificateFile ? 'bg-green-600 hover:bg-green-700 focus:ring-green-500' : 'bg-gray-300 cursor-not-allowed'
//                                 }`}
//                               >
//                                 <i className="bi bi-cloud-upload mr-2"></i>
//                                 Upload Certificate
//                               </button>
//                             </div>
//                           </div>
//                         )}
//                       </div>
//                     </div>
//                   </div>
//                 </div>
//                 <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
//                   <button
//                     type="button"
//                     onClick={handleCloseModal}
//                     className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
//                   >
//                     Close
//                   </button>
//                 </div>
//               </div>
//             </div>
//           </div>
//         )}
//       </div>
//     </DashboardLayout>
//   );
// };

// export default TrainingMaterial;


// import React, { useState } from 'react';
// import { useNavigate } from 'react-router-dom';
// import DashboardLayout from '../../components/Layout/DashboardLayout';

// const categories = [
//   { id: 'all', name: 'All Materials' },
//   { id: 'technical', name: 'Technical Training' },
//   { id: 'company-policy', name: 'Company Policy' },
//   { id: 'soft-skills', name: 'Soft Skills' }
// ];

// const initialMaterials = [
//   // Realistic titles/descriptions for onboarding context
//   {
//     id: 1,
//     title: 'Welcome & Company Orientation',
//     description: 'Introductory session covering Jade Global’s vision, mission, culture, and company history.',
//     type: 'video',
//     category: 'company-policy',
//     duration: '15 min',
//     completed: false,
//     link: 'https://www.youtube.com/watch?v=company_orientation',
//     externalResource: true,
//     uploadedOn: null,
//     certificate: null
//   },
//   {
//     id: 2,
//     title: 'Information Security Basics',
//     description: 'Fundamental cybersecurity best practices and compliance requirements for all employees.',
//     type: 'course',
//     category: 'technical',
//     duration: '45 min',
//     completed: false,
//     link: 'https://www.edx.org/course/introduction-to-cybersecurity',
//     externalResource: true,
//     uploadedOn: null,
//     certificate: null
//   },
//   {
//     id: 3,
//     title: 'Employee Benefits Overview',
//     description: 'Explanation of health insurance, paid leave, retirement plans, and other benefits available to staff.',
//     type: 'document',
//     category: 'company-policy',
//     duration: '12 min read',
//     completed: false,
//     link: '/policies/benefits-guide.pdf',
//     externalResource: false,
//     uploadedOn: null,
//     certificate: null
//   },
//   {
//     id: 4,
//     title: 'Workplace Code of Conduct',
//     description: 'Ethical guidelines and expected behaviors for maintaining a professional work environment.',
//     type: 'document',
//     category: 'company-policy',
//     duration: '20 min read',
//     completed: false,
//     link: '/policies/code-of-conduct.pdf',
//     externalResource: false,
//     uploadedOn: null,
//     certificate: null
//   },
//   {
//     id: 5,
//     title: 'Systems & IT Essentials',
//     description: "Overview of Jade Global's technology stack and accessing IT systems.",
//     type: 'interactive',
//     category: 'technical',
//     duration: '30 min',
//     completed: false,
//     link: 'https://www.coursera.org/learn/it-fundamentals-cloud',
//     externalResource: true,
//     uploadedOn: null,
//     certificate: null
//   },
//   {
//     id: 6,
//     title: 'Workplace Safety & Ergonomics',
//     description: 'Guidelines on maintaining a safe, healthy, and ergonomic workspace.',
//     type: 'video',
//     category: 'company-policy',
//     duration: '22 min',
//     completed: false,
//     link: 'https://www.youtube.com/watch?v=workplace_safety',
//     externalResource: true,
//     uploadedOn: null,
//     certificate: null
//   },
//   {
//     id: 7,
//     title: 'Business Communication Fundamentals',
//     description: 'Core techniques for effective professional and interdepartmental communication.',
//     type: 'course',
//     category: 'soft-skills',
//     duration: '60 min',
//     completed: false,
//     link: 'https://www.edx.org/course/business-communication',
//     externalResource: true,
//     uploadedOn: null,
//     certificate: null
//   },
//   {
//     id: 8,
//     title: 'Cloud Services Overview',
//     description: 'Basics of cloud computing, company infrastructure, and best practices.',
//     type: 'interactive',
//     category: 'technical',
//     duration: '40 min',
//     completed: false,
//     link: 'https://www.edx.org/course/introduction-to-cloud-infrastructure',
//     externalResource: true,
//     uploadedOn: null,
//     certificate: null
//   },
//   {
//     id: 9,
//     title: 'Presentation Skills Workshop',
//     description: 'Training in public speaking and creating effective business presentations.',
//     type: 'video',
//     category: 'soft-skills',
//     duration: '35 min',
//     completed: false,
//     link: 'https://www.linkedin.com/learning/presentation-skills',
//     externalResource: true,
//     uploadedOn: null,
//     certificate: null
//   },
//   {
//     id: 10,
//     title: 'Prevention of Sexual Harassment (POSH)',
//     description: 'Mandatory policy, prevention strategies, and reporting procedures for workplace harassment.',
//     type: 'course',
//     category: 'company-policy',
//     duration: '30 min',
//     completed: false,
//     link: '/policies/posh-policy.pdf',
//     externalResource: false,
//     uploadedOn: null,
//     certificate: null
//   },
//   {
//     id: 11,
//     title: 'Data Privacy & Protection',
//     description: 'How to handle employee and customer data securely and in compliance with company policy.',
//     type: 'document',
//     category: 'company-policy',
//     duration: '15 min read',
//     completed: false,
//     link: '/policies/data-privacy-policy.pdf',
//     externalResource: false,
//     uploadedOn: null,
//     certificate: null
//   }
// ];

// const getStatusBadgeClass = (completed, certificate) => {
//   if (completed && certificate) return "bg-green-50 text-green-700";
//   if (completed) return "bg-blue-50 text-blue-700";
//   return "bg-yellow-50 text-yellow-700";
// };

// const TrainingMaterial = ({ user, onLogout }) => {
//   const [searchTerm, setSearchTerm] = useState('');
//   const [activeCategory, setActiveCategory] = useState('all');
//   const [showModal, setShowModal] = useState(false);
//   const [selectedMaterial, setSelectedMaterial] = useState(null);
//   const [certificateFile, setCertificateFile] = useState(null);
//   const [uploadSuccess, setUploadSuccess] = useState(false);
//   const [materials, setMaterials] = useState(initialMaterials);
//   const navigate = useNavigate();

//   // Filtering logic
//   const filteredMaterials = materials.filter(material => {
//     const matchesSearch =
//       material.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
//       material.description.toLowerCase().includes(searchTerm.toLowerCase());
//     return (activeCategory === 'all' || material.category === activeCategory) && matchesSearch;
//   });

//   // Modal handlers
//   const handleOpenModal = (material, e) => {
//     e.preventDefault();
//     setSelectedMaterial(material);
//     setCertificateFile(null);
//     setUploadSuccess(false);
//     setShowModal(true);
//   };

//   const handleCloseModal = () => {
//     setShowModal(false);
//     setTimeout(() => {
//       setSelectedMaterial(null);
//       setCertificateFile(null);
//       setUploadSuccess(false);
//     }, 200);
//   };

//   const handleGoToCourse = () => {
//     if (selectedMaterial) window.open(selectedMaterial.link, '_blank');
//   };

//   // Certificate upload simulation
//   const handleFileChange = e => {
//     if (e.target.files && e.target.files) setCertificateFile(e.target.files);
//     setCertificateFile(e.target.files[0]);
//   };

//   const handleUploadCertificate = () => {
//     if (!certificateFile || !selectedMaterial) return;
//     setTimeout(() => {
//       setMaterials(prev =>
//         prev.map(mat =>
//           mat.id === selectedMaterial.id
//             ? {
//                 ...mat,
//                 completed: true,
//                 uploadedOn: new Date().toLocaleDateString(),
//                 certificate: certificateFile.name
//               }
//             : mat
//         )
//       );
//       setUploadSuccess(true);
//       setTimeout(() => {
//         handleCloseModal();
//       }, 1500);
//     }, 700);
//   };

//   const handleMarkCompletedManual = id => {
//     setMaterials(prev =>
//       prev.map(mat =>
//         mat.id === id
//           ? {
//               ...mat,
//               completed: true,
//               uploadedOn: new Date().toLocaleDateString(),
//               certificate: null
//             }
//           : mat
//       )
//     );
//   };

//   const getStatusText = mat =>
//     mat.completed && mat.certificate
//       ? 'Completed (Certificate)'
//       : mat.completed
//       ? 'Completed'
//       : 'Pending';

//   // Updated button styles: smaller, lighter, visually uniform
//   const buttonBase = "min-w-[100px] h-7 px-2 py-0.5 text-xs font-medium rounded transition-colors flex items-center justify-center border";
//   const startButton = `${buttonBase} bg-blue-100 text-blue-800 hover:bg-blue-200 border-blue-200`;
//   const markButton = `${buttonBase} bg-green-100 text-green-800 hover:bg-green-200 border-green-200`;

//   return (
//     <DashboardLayout user={user} onLogout={onLogout}>
//       <div className="space-y-6">
//         {/* Header */}
//         <div className="flex justify-between items-center">
//           <h2 className="text-xl font-bold text-gray-900">Training Materials</h2>
//           <button
//             onClick={() => navigate('/employee/dashboard')}
//             className="px-4 py-2 border border-gray-300 rounded text-gray-700 hover:bg-gray-50"
//           >
//             ← Back to Dashboard
//           </button>
//         </div>
//         {/* Progress Bar */}
//         <div>
//           <p className="text-sm font-medium text-gray-700 mb-1">
//             Progress:{' '}
//             <span className="text-blue-700">
//               {materials.filter(m => m.completed).length} of {materials.length} Completed (
//               {Math.round((materials.filter(m => m.completed).length / materials.length) * 100)}%)
//             </span>
//           </p>
//           <div className="w-full bg-gray-200 rounded-full h-3">
//             <div
//               className="bg-blue-300 h-3 rounded-full transition-all duration-300"
//               style={{
//                 width: `${Math.round(
//                   (materials.filter(m => m.completed).length / materials.length) * 100
//                 )}%`
//               }}
//             ></div>
//           </div>
//         </div>
//         {/* Filters */}
//         <div className="bg-white shadow px-4 py-5 rounded-lg">
//           <div className="flex gap-3 mb-3">
//             <input
//               type="text"
//               className="flex-1 border-gray-300 rounded-md shadow-sm px-2 py-1 text-sm"
//               placeholder="Search training materials..."
//               value={searchTerm}
//               onChange={e => setSearchTerm(e.target.value)}
//             />
//             <div className="flex gap-2">
//               {categories.map(category => (
//                 <button
//                   key={category.id}
//                   onClick={() => setActiveCategory(category.id)}
//                   className={`px-3 py-1 text-sm font-medium rounded-full ${
//                     activeCategory === category.id
//                       ? 'bg-blue-100 text-blue-800'
//                       : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
//                   }`}
//                 >
//                   {category.name}
//                 </button>
//               ))}
//             </div>
//           </div>
//         </div>

//         {/* Table */}
//         <div className="overflow-x-auto bg-white shadow rounded-lg">
//           <table className="min-w-full divide-y divide-gray-200">
//             <thead className="bg-gray-50">
//               <tr>
//                 <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Title</th>
//                 <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Description</th>
//                 <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Type</th>
//                 <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Duration</th>
//                 <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Status</th>
//                 <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Uploaded On</th>
//                 <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Certificate</th>
//                 <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Action</th>
//               </tr>
//             </thead>
//             <tbody className="divide-y divide-gray-200">
//               {filteredMaterials.length > 0 ? (
//                 filteredMaterials.map(material => (
//                   <tr key={material.id}>
//                     <td className="px-4 py-3 text-sm font-medium text-gray-900">{material.title}</td>
//                     <td className="px-4 py-3 text-sm text-gray-500">{material.description}</td>
//                     <td className="px-4 py-3 text-sm text-gray-700 capitalize">{material.type}</td>
//                     <td className="px-4 py-3 text-sm text-gray-500">{material.duration}</td>
//                     <td className="px-4 py-3">
//                       <span
//                         className={`px-2 py-1 text-xs rounded-full ${getStatusBadgeClass(
//                           material.completed,
//                           material.certificate
//                         )}`}
//                       >
//                         {getStatusText(material)}
//                       </span>
//                     </td>
//                     <td className="px-4 py-3 text-sm text-gray-500">
//                       {material.uploadedOn ? material.uploadedOn : '-'}
//                     </td>
//                     <td className="px-4 py-3 text-sm text-gray-500">
//                       {material.certificate ? material.certificate : '-'}
//                     </td>
//                     <td className="px-4 py-3 text-sm">
//                       {material.completed ? (
//                         <span className="text-green-600">✓</span>
//                       ) : (
//                         <div className="flex gap-2">
//                           <button
//                             onClick={e => handleOpenModal(material, e)}
//                             className={startButton}
//                           >
//                             Start / Upload
//                           </button>
//                           <button
//                             onClick={() => handleMarkCompletedManual(material.id)}
//                             className={markButton}
//                           >
//                             Mark as Completed
//                           </button>
//                         </div>
//                       )}
//                     </td>
//                   </tr>
//                 ))
//               ) : (
//                 <tr>
//                   <td colSpan={8} className="px-4 py-3 text-center text-gray-500">
//                     No training materials found matching your search.
//                   </td>
//                 </tr>
//               )}
//             </tbody>
//           </table>
//         </div>

//         {/* Modal for Start/Upload */}
//         {showModal && selectedMaterial && (
//           <div className="fixed z-50 inset-0 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
//             <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
//               <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" aria-hidden="true" onClick={handleCloseModal}></div>
//               <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
//               <div className="relative inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-md sm:w-full">
//                 <button
//                   type="button"
//                   className="absolute top-2 right-2 text-gray-400 hover:text-gray-500 focus:outline-none"
//                   onClick={handleCloseModal}
//                 >
//                   <span className="sr-only">Close</span>
//                   <svg className="h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
//                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
//                   </svg>
//                 </button>
//                 <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
//                   <div className="mt-3 sm:mt-0 sm:ml-4 sm:text-left w-full">
//                     <h3 className="text-lg font-medium text-gray-900">{selectedMaterial.title}</h3>
//                     <p className="text-sm text-gray-600 mb-4">{selectedMaterial.description}</p>
//                     {uploadSuccess ? (
//                       <div className="bg-green-50 border-l-4 border-green-400 p-4 mb-4">
//                         <div className="flex items-center">
//                           <svg className="h-5 w-5 text-green-400 mr-1" viewBox="0 0 20 20" fill="currentColor">
//                             <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
//                           </svg>
//                           <span className="text-sm font-medium text-green-800">
//                             Certificate uploaded successfully! Training marked as completed.
//                           </span>
//                         </div>
//                       </div>
//                     ) : (
//                       <div>
//                         <button
//                           onClick={handleGoToCourse}
//                           className="w-full rounded-md border border-blue-200 shadow-sm px-4 py-2 bg-blue-100 text-blue-800 font-medium hover:bg-blue-200 transition-colors"
//                         >
//                           Start Training
//                         </button>
//                         <div className="mt-4">
//                           <label className="block text-sm font-medium text-gray-700 mb-1">
//                             Or upload completion certificate (.pdf, .jpg, .png)
//                           </label>
//                           <div className="flex items-center">
//                             <input
//                               type="file"
//                               id="certificate-upload"
//                               accept=".pdf,.jpg,.jpeg,.png"
//                               onChange={handleFileChange}
//                               className="block w-full text-xs text-gray-600 border border-gray-300 rounded"
//                               style={{ padding: '4px', fontSize: '13px', backgroundColor: '#f8fafc' }}
//                             />
//                           </div>
//                           <button
//                             onClick={handleUploadCertificate}
//                             disabled={!certificateFile}
//                             className={`mt-2 w-full rounded-md border border-green-200 px-4 py-2 text-sm font-medium text-green-800 bg-green-100 hover:bg-green-200 transition-colors ${
//                               certificateFile ? '' : 'opacity-60 cursor-not-allowed'
//                             }`}
//                           >
//                             Upload Certificate
//                           </button>
//                         </div>
//                       </div>
//                     )}
//                   </div>
//                 </div>
//                 <div className="bg-gray-50 px-4 py-3 sm:px-6 flex justify-end">
//                   <button
//                     type="button"
//                     onClick={handleCloseModal}
//                     className="min-w-[80px] py-1 px-4 inline-flex justify-center rounded-md border border-gray-300 shadow-sm bg-white text-sm font-medium text-gray-700 hover:bg-gray-100"
//                   >
//                     Close
//                   </button>
//                 </div>
//               </div>
//             </div>
//           </div>
//             )}
//       </div>
//     </DashboardLayout>
//   );
// };

// export default TrainingMaterial;



import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/Layout/DashboardLayout';

const categories = [
  { id: 'all', name: 'All Materials' },
  { id: 'technical', name: 'Technical Training' },
  { id: 'company-policy', name: 'Company Policy' },
  { id: 'soft-skills', name: 'Soft Skills' }
];

const initialMaterials = [
  {
    id: 1,
    title: 'Welcome & Company Orientation',
    description: 'Introductory session covering Jade Global’s vision, mission, culture, and company history.',
    type: 'video',
    category: 'company-policy',
    duration: '15 min',
    completed: false,
    link: 'https://www.youtube.com/watch?v=company_orientation',
    externalResource: true,
    uploadedOn: null,
    certificate: null
  },
  {
    id: 2,
    title: 'Information Security Basics',
    description: 'Fundamental cybersecurity best practices and compliance requirements for all employees.',
    type: 'course',
    category: 'technical',
    duration: '45 min',
    completed: false,
    link: 'https://www.edx.org/course/introduction-to-cybersecurity',
    externalResource: true,
    uploadedOn: null,
    certificate: null
  },
  {
    id: 3,
    title: 'Employee Benefits Overview',
    description: 'Explanation of health insurance, paid leave, retirement plans, and other benefits available to staff.',
    type: 'document',
    category: 'company-policy',
    duration: '12 min read',
    completed: false,
    link: '/policies/benefits-guide.pdf',
    externalResource: false,
    uploadedOn: null,
    certificate: null
  },
  {
    id: 4,
    title: 'Workplace Code of Conduct',
    description: 'Ethical guidelines and expected behaviors for maintaining a professional work environment.',
    type: 'document',
    category: 'company-policy',
    duration: '20 min read',
    completed: false,
    link: '/policies/code-of-conduct.pdf',
    externalResource: false,
    uploadedOn: null,
    certificate: null
  },
  {
    id: 5,
    title: 'Systems & IT Essentials',
    description: "Overview of Jade Global's technology stack and accessing IT systems.",
    type: 'interactive',
    category: 'technical',
    duration: '30 min',
    completed: false,
    link: 'https://www.coursera.org/learn/it-fundamentals-cloud',
    externalResource: true,
    uploadedOn: null,
    certificate: null
  },
  {
    id: 6,
    title: 'Workplace Safety & Ergonomics',
    description: 'Guidelines on maintaining a safe, healthy, and ergonomic workspace.',
    type: 'video',
    category: 'company-policy',
    duration: '22 min',
    completed: false,
    link: 'https://www.youtube.com/watch?v=workplace_safety',
    externalResource: true,
    uploadedOn: null,
    certificate: null
  },
  {
    id: 7,
    title: 'Business Communication Fundamentals',
    description: 'Core techniques for effective professional and interdepartmental communication.',
    type: 'course',
    category: 'soft-skills',
    duration: '60 min',
    completed: false,
    link: 'https://www.edx.org/course/business-communication',
    externalResource: true,
    uploadedOn: null,
    certificate: null
  },
  {
    id: 8,
    title: 'Cloud Services Overview',
    description: 'Basics of cloud computing, company infrastructure, and best practices.',
    type: 'interactive',
    category: 'technical',
    duration: '40 min',
    completed: false,
    link: 'https://www.edx.org/course/introduction-to-cloud-infrastructure',
    externalResource: true,
    uploadedOn: null,
    certificate: null
  },
  {
    id: 9,
    title: 'Presentation Skills Workshop',
    description: 'Training in public speaking and creating effective business presentations.',
    type: 'video',
    category: 'soft-skills',
    duration: '35 min',
    completed: false,
    link: 'https://www.linkedin.com/learning/presentation-skills',
    externalResource: true,
    uploadedOn: null,
    certificate: null
  },
  {
    id: 10,
    title: 'Prevention of Sexual Harassment (POSH)',
    description: 'Mandatory policy, prevention strategies, and reporting procedures for workplace harassment.',
    type: 'course',
    category: 'company-policy',
    duration: '30 min',
    completed: false,
    link: '/policies/posh-policy.pdf',
    externalResource: false,
    uploadedOn: null,
    certificate: null
  },
  {
    id: 11,
    title: 'Data Privacy & Protection',
    description: 'How to handle employee and customer data securely and in compliance with company policy.',
    type: 'document',
    category: 'company-policy',
    duration: '15 min read',
    completed: false,
    link: '/policies/data-privacy-policy.pdf',
    externalResource: false,
    uploadedOn: null,
    certificate: null
  }
];

const getStatusBadgeClass = (completed, certificate) => {
  if (completed && certificate) return "bg-green-50 text-green-700";
  if (completed) return "bg-blue-50 text-blue-700";
  return "bg-yellow-50 text-yellow-700";
};

const TrainingMaterial = ({ user, onLogout }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [selectedMaterial, setSelectedMaterial] = useState(null);
  const [certificateFile, setCertificateFile] = useState(null);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [materials, setMaterials] = useState(initialMaterials);
  const navigate = useNavigate();

  // Filtering
  const filteredMaterials = materials.filter(material => {
    const matchesSearch =
      material.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      material.description.toLowerCase().includes(searchTerm.toLowerCase());
    return (activeCategory === 'all' || material.category === activeCategory) && matchesSearch;
  });

  // Modal
  const handleOpenModal = (material, e) => {
    e.preventDefault();
    setSelectedMaterial(material);
    setCertificateFile(null);
    setUploadSuccess(false);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setTimeout(() => {
      setSelectedMaterial(null);
      setCertificateFile(null);
      setUploadSuccess(false);
    }, 200);
  };

  const handleGoToCourse = () => {
    if (selectedMaterial) window.open(selectedMaterial.link, '_blank');
  };

  // File Upload
  const handleFileChange = e => {
    if (e.target.files && e.target.files[0]) {
      setCertificateFile(e.target.files[0]);
    }
  };

  const handleUploadCertificate = () => {
    if (!certificateFile || !selectedMaterial) return;
    setTimeout(() => {
      setMaterials(prev =>
        prev.map(mat =>
          mat.id === selectedMaterial.id
            ? {
                ...mat,
                completed: true,
                uploadedOn: new Date().toLocaleDateString(),
                certificate: certificateFile.name
              }
            : mat
        )
      );
      setUploadSuccess(true);
      setTimeout(() => {
        handleCloseModal();
      }, 1500);
    }, 700);
  };

  const handleMarkCompletedManual = id => {
    setMaterials(prev =>
      prev.map(mat =>
        mat.id === id
          ? {
              ...mat,
              completed: true,
              uploadedOn: new Date().toLocaleDateString(),
              certificate: null
            }
          : mat
      )
    );
  };

  const getStatusText = mat =>
    mat.completed && mat.certificate
      ? 'Completed (Certificate)'
      : mat.completed
      ? 'Completed'
      : 'Pending';

  // Button styles
  const buttonBase = "min-w-[100px] h-7 px-2 py-0.5 text-xs font-medium rounded transition-colors flex items-center justify-center border";
  const startButton = `${buttonBase} bg-blue-100 text-blue-800 hover:bg-blue-200 border-blue-200`;
  const markButton = `${buttonBase} bg-green-100 text-green-800 hover:bg-green-200 border-green-200`;

  return (
    <DashboardLayout user={user} onLogout={onLogout}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-bold text-gray-900">Training Materials</h2>
          <button
            onClick={() => navigate('/employee/dashboard')}
            className="px-4 py-2 border border-gray-300 rounded text-gray-700 hover:bg-gray-50"
          >
            ← Back to Dashboard
          </button>
        </div>

        {/* Progress Bar */}
        <div>
          <p className="text-sm font-medium text-gray-700 mb-1">
            Progress:{' '}
            <span className="text-blue-700">
              {materials.filter(m => m.completed).length} of {materials.length} Completed (
              {Math.round((materials.filter(m => m.completed).length / materials.length) * 100)}%)
            </span>
          </p>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div
              className="bg-blue-300 h-3 rounded-full transition-all duration-300"
              style={{
                width: `${Math.round(
                  (materials.filter(m => m.completed).length / materials.length) * 100
                )}%`
              }}
            ></div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white shadow px-4 py-5 rounded-lg">
          <div className="flex gap-3 mb-3">
            <input
              type="text"
              className="flex-1 border-gray-300 rounded-md shadow-sm px-2 py-1 text-sm"
              placeholder="Search training materials..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
            <div className="flex gap-2">
              {categories.map(category => (
                <button
                  key={category.id}
                  onClick={() => setActiveCategory(category.id)}
                  className={`px-3 py-1 text-sm font-medium rounded-full ${
                    activeCategory === category.id
                      ? 'bg-blue-100 text-blue-800'
                      : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                  }`}
                >
                  {category.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto bg-white shadow rounded-lg">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Title</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Description</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Type</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Duration</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Status</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Uploaded On</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Certificate</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredMaterials.length > 0 ? (
                filteredMaterials.map(material => (
                  <tr key={material.id}>
                    <td className="px-4 py-3 text-sm font-medium text-gray-900">{material.title}</td>
                    <td className="px-4 py-3 text-sm text-gray-500">{material.description}</td>
                    <td className="px-4 py-3 text-sm text-gray-700 capitalize">{material.type}</td>
                    <td className="px-4 py-3 text-sm text-gray-500">{material.duration}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-1 text-xs rounded-full ${getStatusBadgeClass(
                          material.completed,
                          material.certificate
                        )}`}
                      >
                        {getStatusText(material)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500">
                      {material.uploadedOn ? material.uploadedOn : '-'}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500">
                      {material.certificate ? material.certificate : '-'}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      {material.completed ? (
                        <span className="text-green-600">✓</span>
                      ) : (
                        <div className="flex gap-2">
                          <button
                            onClick={e => handleOpenModal(material, e)}
                            className={startButton}
                          >
                            Start / Upload
                          </button>
                          <button
                            onClick={() => handleMarkCompletedManual(material.id)}
                            className={markButton}
                          >
                            Mark as Completed
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="px-4 py-3 text-center text-gray-500">
                    No training materials found matching your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Modal */}
        {showModal && selectedMaterial && (
          <div className="fixed z-50 inset-0 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
            <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
              <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" aria-hidden="true" onClick={handleCloseModal}></div>
              <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
              <div className="relative inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-md sm:w-full">
                <button
                  type="button"
                  className="absolute top-2 right-2 text-gray-400 hover:text-gray-500 focus:outline-none"
                  onClick={handleCloseModal}
                >
                  <span className="sr-only">Close</span>
                  <svg className="h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
                <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                  <div className="mt-3 sm:mt-0 sm:ml-4 sm:text-left w-full">
                    <h3 className="text-lg font-medium text-gray-900">{selectedMaterial.title}</h3>
                    <p className="text-sm text-gray-600 mb-4">{selectedMaterial.description}</p>
                    {uploadSuccess ? (
                      <div className="bg-green-50 border-l-4 border-green-400 p-4 mb-4">
                        <div className="flex items-center">
                          <svg className="h-5 w-5 text-green-400 mr-1" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                          </svg>
                          <span className="text-sm font-medium text-green-800">
                            Certificate uploaded successfully! Training marked as completed.
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div>
                        <button
                          onClick={handleGoToCourse}
                          className="w-full rounded-md border border-blue-200 shadow-sm px-4 py-2 bg-blue-100 text-blue-800 font-medium hover:bg-blue-200 transition-colors"
                        >
                          Start Training
                        </button>
                        <div className="mt-4">
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Or upload completion certificate (.pdf, .jpg, .png)
                          </label>
                          <div className="flex items-center">
                            <input
                              type="file"
                              id="certificate-upload"
                              accept=".pdf,.jpg,.jpeg,.png"
                              onChange={handleFileChange}
                              className="block w-full text-xs text-gray-600 border border-gray-300 rounded"
                              style={{ padding: '4px', fontSize: '13px', backgroundColor: '#f8fafc' }}
                            />
                          </div>
                          <button
                            onClick={handleUploadCertificate}
                            disabled={!certificateFile}
                            className={`mt-2 w-full rounded-md border border-green-200 px-4 py-2 text-sm font-medium text-green-800 bg-green-100 hover:bg-green-200 transition-colors ${
                              certificateFile ? '' : 'opacity-60 cursor-not-allowed'
                            }`}
                          >
                            Upload Certificate
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                <div className="bg-gray-50 px-4 py-3 sm:px-6 flex justify-end">
                  <button
                    type="button"
                    onClick={handleCloseModal}
                    className="min-w-[80px] py-1 px-4 inline-flex justify-center rounded-md border border-gray-300 shadow-sm bg-white text-sm font-medium text-gray-700 hover:bg-gray-100"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default TrainingMaterial;
