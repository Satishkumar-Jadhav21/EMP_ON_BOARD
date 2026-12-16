
import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../../components/Layout/DashboardLayout";
import documentService from "../../services/documentService";
import employeeService from "../../services/employeeService";

const TOTAL_REQUIRED_DOCUMENTS = 5;

const UploadDocuments = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("required");
  const [requiredDocuments, setRequiredDocuments] = useState([]);
  const [additionalDocuments, setAdditionalDocuments] = useState([]);
  const [employeeId, setEmployeeId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);
  const [dragOver, setDragOver] = useState({});

  const handleTabChange = (tab) => setActiveTab(tab);

  const handleDragEnter = useCallback((e, documentId) => {
    e.preventDefault();
    setDragOver((prev) => ({ ...prev, [documentId]: true }));
  }, []);

  const handleDragOver = useCallback((e, documentId) => {
    e.preventDefault();
    if (!dragOver[documentId]) {
      setDragOver((prev) => ({ ...prev, [documentId]: true }));
    }
  }, [dragOver]);

  const handleDragLeave = useCallback((e, documentId) => {
    e.preventDefault();
    setDragOver((prev) => ({ ...prev, [documentId]: false }));
  }, []);

  const handleDrop = useCallback((e, document) => {
    e.preventDefault();
    setDragOver((prev) => ({ ...prev, [document.id]: false }));
    const files = e.dataTransfer.files;
    if (files && files.length) handleFileUpload(document, files);
  }, []);

  const requiredDocumentTypes = [
    { id: "id-proof", name: "ID Proof", description: "Government-issued photo ID" },
    { id: "address-proof", name: "Address Proof", description: "Utility bill or bank statement" },
    { id: "tax-forms", name: "Tax Forms", description: "Completed tax forms" },
    { id: "educational", name: "Educational Certificates", description: "All certificates in a single PDF" },
    { id: "banking", name: "Banking Information", description: "Direct deposit form or bank statement" },
  ];

  const additionalDocumentTypes = [
    { id: "certifications", name: "Professional Certifications", description: "Relevant certifications" },
    { id: "employment-records", name: "Previous Employment Records", description: "Employment verification letters" },
  ];

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const currentEmployee = await employeeService.getCurrentEmployee();
        setEmployeeId(currentEmployee.id);

        const documents = await documentService.getMyDocuments();

        const mapDocs = (types, isRequired) =>
          types.map((docType) => {
            const existingDoc = documents.find((d) => d.documentType === docType.name);
            return existingDoc
              ? {
                id: existingDoc.id,
                name: docType.name,
                description: docType.description,
                status: existingDoc.status.toLowerCase(),
                uploadDate: new Date(existingDoc.uploadedAt).toLocaleDateString(),
                comments: existingDoc.rejectionReason,
                documentType: docType.id,
                existingFile: true,
              }
              : {
                id: docType.id,
                name: docType.name,
                description: docType.description,
                status: isRequired ? "pending" : "optional",
                uploadDate: null,
                comments: null,
                documentType: docType.id,
                existingFile: false,
              };
          });

        setRequiredDocuments(mapDocs(requiredDocumentTypes, true));
        setAdditionalDocuments(mapDocs(additionalDocumentTypes, false));
      } catch (err) {
        setError("Failed to load documents. Please refresh.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleFileUpload = async (document, fileList) => {
    if (!fileList || !fileList.length) return;
    const file = fileList[0];
    setUploading(true);
    try {
      const documentData = { name: file.name, documentType: document.name, employeeId };
      await documentService.uploadDocument(documentData, file);

      const updateDocuments = (docs) =>
        docs.map((doc) =>
          doc.id === document.id
            ? {
              ...doc,
              status: "uploaded",
              uploadDate: new Date().toLocaleDateString(),
              existingFile: true,
              comments: null, // reset rejection reason
            }
            : doc
        );

      if (activeTab === "required") setRequiredDocuments(updateDocuments(requiredDocuments));
      else setAdditionalDocuments(updateDocuments(additionalDocuments));
    } catch (err) {
      setError(`Failed to upload ${document.name}.`);
    } finally {
      setUploading(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "verified": return "bg-green-100 text-green-800";
      case "uploaded": return "bg-blue-100 text-blue-800";
      case "rejected": return "bg-red-100 text-red-800";
      case "pending": return "bg-yellow-100 text-yellow-800";
      case "optional": return "bg-gray-100 text-gray-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const handleDownload = async (document) => {
    if (!document.existingFile) return;
    try {
      await documentService.downloadDocument(document.id);
    } catch {
      setError("Failed to download document.");
    }
  };

  const documentsToShow = activeTab === "required" ? requiredDocuments : additionalDocuments;

  const verifiedCount = requiredDocuments.filter((d) => d.status === "verified").length;

  if (loading) {
    return (
      <DashboardLayout user={user} onLogout={onLogout}>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout user={user} onLogout={onLogout}>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-bold text-gray-900">Document Upload</h2>
          <button
            onClick={() => navigate("/employee/dashboard")}
            className="px-4 py-2 border border-gray-300 rounded text-gray-700 hover:bg-gray-50"
          >
            ← Back to Dashboard
          </button>
        </div>

        {/* Progress Bar */}
        <div>
          <p className="text-sm font-medium text-gray-700 mb-1">
            Progress: <span className="text-blue-600">{verifiedCount} of {TOTAL_REQUIRED_DOCUMENTS} Verified</span>
          </p>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full"
              style={{ width: `${(verifiedCount / TOTAL_REQUIRED_DOCUMENTS) * 100}%` }}
            ></div>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border-l-4 border-red-400 p-4 text-sm text-red-700">{error}</div>
        )}

        {/* Tabs */}
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex">
            <button
              onClick={() => handleTabChange("required")}
              className={`w-1/2 py-2 text-center border-b-2 font-medium text-sm ${activeTab === "required" ? "border-blue-500 text-blue-600" : "border-transparent text-gray-500"
                }`}
            >
              Required Documents
            </button>
            <button
              onClick={() => handleTabChange("additional")}
              className={`w-1/2 py-2 text-center border-b-2 font-medium text-sm ${activeTab === "additional" ? "border-blue-500 text-blue-600" : "border-transparent text-gray-500"
                }`}
            >
              Additional Documents
            </button>
          </nav>
        </div>

        {/* Table */}
        <div className="overflow-x-auto bg-white shadow rounded-lg">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Document</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Description</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Status</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Uploaded On</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Rejection Reason / Comments</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Upload / Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {documentsToShow.map((document) => (
                <tr key={document.id}>
                  <td className="px-4 py-3 text-sm font-medium text-gray-900">{document.name}</td>
                  <td className="px-4 py-3 text-sm text-gray-500">{document.description}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 text-xs rounded-full ${getStatusBadge(document.status)}`}>
                      {document.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-500">{document.uploadDate || "-"}</td>
                  <td className={`px-4 py-3 text-sm ${document.status === "rejected" ? "text-red-600 font-medium" : "text-gray-500"}`}>
                    {document.status === "rejected" ? document.comments || "Reason not provided" : "-"}
                  </td>
                  <td className="px-4 py-3 text-sm">
                    {document.status === "verified" ? (
                      <button onClick={() => handleDownload(document)} className="text-blue-600 hover:underline">
                        Download
                      </button>
                    ) : (
                      <div
                        className={`p-2 border-2 rounded-md text-center cursor-pointer ${dragOver[document.id] ? "border-blue-300 bg-blue-50" : "border-gray-300 border-dashed"
                          }`}
                        onDragEnter={(e) => handleDragEnter(e, document.id)}
                        onDragOver={(e) => handleDragOver(e, document.id)}
                        onDragLeave={(e) => handleDragLeave(e, document.id)}
                        onDrop={(e) => handleDrop(e, document)}
                      >
                        <label className="cursor-pointer text-blue-600 hover:underline">
                          {document.status === "rejected" ? "Re-Upload" : "Upload"}
                          <input
                            type="file"
                            className="sr-only"
                            onChange={(e) => handleFileUpload(document, e.target.files)}
                            accept=".pdf,.png,.jpg,.jpeg,.doc,.docx"
                            disabled={uploading}
                          />
                        </label>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default UploadDocuments;


