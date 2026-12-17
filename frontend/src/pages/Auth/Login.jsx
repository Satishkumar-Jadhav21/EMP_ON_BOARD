// NEW ALL is HERE


import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import authService from "../../services/authService";
import registrationService from "../../services/registrationService";
import api from "../../services/api";

// Toast message popup for success/error
const Toast = ({ message, type, visible }) =>
  visible ? (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-11/12 max-w-sm">
      <div
        className={`rounded-lg shadow-lg px-4 py-3 text-center text-sm font-medium transition-all ${type === "success"
          ? "bg-green-100 border border-green-500 text-green-700"
          : "bg-red-100 border border-red-500 text-red-700"
          }`}
      >
        {message}
      </div>
    </div>
  ) : null;

// Main theme color
const JADE_BLUE = "#005091";

// Job positions for dropdown
const positions = [
  "Java Developer",
  "Python Developer",
  "Frontend Developer",
  "Backend Developer",
  "Full Stack Developer",
  "DevOps Engineer",
  "UI/UX Designer",
  "QA Engineer",
  "Data Scientist",
  "Machine Learning Engineer",
  "Product Manager",
  "Other",
];

const Login = () => {
  const [activeTab, setActiveTab] = useState("register"); // Tabs: register / employee / hr
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [backendStatus, setBackendStatus] = useState("unknown");
  const [uploadProgress, setUploadProgress] = useState(0);
  const [parsingStatus, setParsingStatus] = useState("");

  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [showForgotPasswordModal, setShowForgotPasswordModal] = useState(false);
  const [forgotPasswordEmail, setForgotPasswordEmail] = useState("");
  const [resetStatus, setResetStatus] = useState("");
  const [resetMessage, setResetMessage] = useState("");
  const [toastMessage, setToastMessage] = useState("");
  const [toastType, setToastType] = useState("success");
  const [toastVisible, setToastVisible] = useState(false);

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  // Registration form state
  const [registerForm, setRegisterForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phoneNumber: "",
    collegeName: "",
    cgpa: "",
    position: "Java Developer",
    resumeFile: null,
  });

  // Form validation errors
  const [formErrors, setFormErrors] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phoneNumber: "",
    collegeName: "",
    cgpa: "",
    resumeFile: "",
  });

  // --- Backend Status Check ---
  useEffect(() => {
    const checkBackend = async () => {
      try {
        await api.get("/auth/ping", { timeout: 3000 });
        setBackendStatus("available");
      } catch {
        setBackendStatus("unavailable");
      }
    };
    checkBackend();
  }, []);

  // --- Helper to set error messages per field ---
  const setErrorFor = (field, message) => {
    setFormErrors((prev) => ({ ...prev, [field]: message }));
  };

  // --- Field Validations ---
  const validateField = (name, value) => {
    let errorMsg = "";

    switch (name) {
      case "firstName":
      case "lastName":
        if (!/^[A-Za-z]+(?: [A-Za-z]+)*$/.test(value.trim())) {
          errorMsg =
            name === "firstName"
              ? "First Name must contain only alphabets and spaces."
              : "Last Name must contain only alphabets and spaces.";
        }
        break;

      case "email":
        if (!value.trim()) {
          errorMsg = "Email is invalid. Use a standard email format.";
        } else if (!/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(value.trim())) {
          errorMsg = "Email is invalid. Use a standard email format.";
        }
        break;

      case "phoneNumber":
        if (!/^\d{10}$/.test(value.trim())) {
          errorMsg = "Phone Number should be a 10-digit number.";
        }
        break;

      case "collegeName":
        if (!/^.{1,}$/.test(value.trim())) {
          errorMsg = "College Name cannot be empty.";
        }
        break;

      case "cgpa":
        if (!/^\d{1,2}(\.\d{1,2})?$/.test(value.trim()) || Number(value) < 1 || Number(value) > 10) {
          errorMsg = "CGPA must be between 1.00 and 10.00 (up to 2 decimals).";
        }
        break;

      case "resumeFile":
        if (!value) {
          errorMsg = "Please upload your resume.";
        } else {
          const validTypes = [
            "application/pdf",
            "application/msword",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
          ];
          if (!validTypes.includes(value.type)) {
            errorMsg = "Upload valid resume (PDF, DOC, DOCX).";
          }
        }
        break;

      default:
        break;
    }

    setErrorFor(name, errorMsg);
    return errorMsg === "";
  };

  // --- Handle Registration Input Changes ---
  const handleRegisterInputChange = (e) => {
    const { name } = e.target;
    let value = e.target.value;
    if (name === "phoneNumber") {
      // Only allow up to 10 digits, no prefix
      value = value.replace(/[^0-9]/g, "");
      if (value.length > 10) value = value.slice(0, 10);
    }
    if (name === "cgpa") {
      value = value.replace(/[^0-9.]/g, "");
      if (value.length > 4) value = value.slice(0, 4);
    }
    setRegisterForm((prev) => ({ ...prev, [name]: value }));
    validateField(name, value);
  };

  // --- Handle Resume File Upload ---
  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setRegisterForm((prev) => ({ ...prev, resumeFile: file }));
      validateField("resumeFile", file);
    }
  };

  // --- Reset all forms and states ---
  const resetForms = () => {
    setUsername("");
    setPassword("");
    setRegisterForm({
      firstName: "",
      lastName: "",
      email: "",
      phoneNumber: "",
      collegeName: "",
      cgpa: "",
      position: "Java Developer",
      resumeFile: null,
    });
    setFormErrors({
      firstName: "",
      lastName: "",
      email: "",
      phoneNumber: "",
      collegeName: "",
      cgpa: "",
      resumeFile: "",
    });
    setError("");
    setParsingStatus("");
    setUploadProgress(0);
    setShowForgotPasswordModal(false);
  };

  // --- Switch between tabs ---
  const handleTabChange = (tab) => {
    setActiveTab(tab);
    resetForms();
  };

  // --- Display uploaded file name ---
  const getFileName = () => {
    if (!registerForm.resumeFile) return "No file chosen";
    return registerForm.resumeFile.name.length > 25
      ? registerForm.resumeFile.name.substring(0, 22) + "..."
      : registerForm.resumeFile.name;
  };

  // --- Login Submit Handler ---
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    if (!username || !password) {
      setError("Username and Password are required.");
      setLoading(false);
      return;
    }
    try {
      const formattedUsername = username.trim().toLowerCase();
      await authService.login(formattedUsername, password, activeTab === "hr" ? "HR" : "Employee");
      const user = authService.getCurrentUser();
      setToastMessage("Login successful!");
      setToastType("success");
      setToastVisible(true);
      setTimeout(() => {
        setToastVisible(false);
        if (user.role === "HR") navigate("/hr/dashboard");
        else navigate("/employee/dashboard");
      }, 2000);
    } catch (err) {
      setError(
        err?.response?.data?.message ||
        (typeof err === "string" ? err : "Failed to login. Please try again.")
      );
    } finally {
      setLoading(false);
    }
  };

  // --- Registration Submit Handler ---
  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setParsingStatus("");
    setLoading(true);
    setUploadProgress(0);

    let progressInterval;
    try {
      // Validate all fields
      let valid = true;
      for (const field in registerForm) {
        if (!registerForm[field]) {
          setErrorFor(field, "This field is required.");
          valid = false;
        } else {
          valid = validateField(field, registerForm[field]) && valid;
        }
      }
      if (!valid) throw "Please fix validation errors before submitting.";
      if (!registerForm.resumeFile) throw "Please upload your resume.";

      const registrationData = {
        username: `${registerForm.firstName.toLowerCase()}.${registerForm.lastName.toLowerCase()}`,
        email: registerForm.email,
        firstName: registerForm.firstName,
        lastName: registerForm.lastName,
        phoneNumber: registerForm.phoneNumber,
        position: registerForm.position,
        department: registerForm.collegeName,
        cgpa: registerForm.cgpa,
      };

      setParsingStatus("parsing");
      progressInterval = setInterval(() => {
        setUploadProgress((prev) => (prev + 5 <= 90 ? prev + 5 : 90));
      }, 500);

      await registrationService.submitRegistrationRequest(registrationData, registerForm.resumeFile);

      clearInterval(progressInterval);
      setUploadProgress(100);
      setParsingStatus("success");

      setToastMessage("Registration submitted successfully! HR will review your application.");
      setToastType("success");
      setToastVisible(true);
      setTimeout(() => {
        setToastVisible(false);
        setActiveTab("employee");
        resetForms();
      }, 2000);
    } catch (err) {
      clearInterval(progressInterval);
      const backendMsg =
        typeof err === "string"
          ? err
          : err?.response?.data?.message || err?.message || "Failed to register. Please try again.";
      const lowerMsg = backendMsg.toLowerCase();

      if (lowerMsg.includes("please fix validation errors") || lowerMsg.includes("please upload your resume")) {
        setParsingStatus("");
        setError("");
      } else if (lowerMsg.includes("email")) {
        setParsingStatus("");
        setErrorFor("email", backendMsg);
        setError("");
      } else if (lowerMsg.includes("username")) {
        setParsingStatus("");
        setErrorFor("firstName", "An account with this name already exists.");
        setErrorFor("lastName", "Try a different first/last name.");
        setError("");
      } else {
        setParsingStatus("error");
        setError(backendMsg);
      }
    } finally {
      setLoading(false);
    }
  };

  // --- Handle Forgot Password ---
  const handleForgotPassword = async () => {
    setResetStatus("loading");
    setResetMessage("");
    try {
      if (!forgotPasswordEmail.trim() || !/\S+@\S+\.\S+/.test(forgotPasswordEmail.trim())) {
        throw "Please enter a valid email address";
      }
      await authService.forgotPassword(forgotPasswordEmail);
      setResetStatus("success");
      setToastMessage("Password reset link sent to your email.");
      setToastType("success");
      setToastVisible(true);

      setTimeout(() => {
        setShowForgotPasswordModal(false);
        setForgotPasswordEmail("");
        setResetStatus("");
        setResetMessage("");
        setToastVisible(false);
      }, 2000);
    } catch (err) {
      setResetStatus("error");
      const msg = typeof err === "string" ? err : "Failed to send reset link.";
      setToastMessage(msg);
      setToastType("error");
      setToastVisible(true);
      setTimeout(() => setToastVisible(false), 2000);
    }
  };

  // --- JSX Render ---
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-gray-100 p-6">
      <Toast message={toastMessage} type={toastType} visible={toastVisible} />
      <div className="flex w-full max-w-6xl rounded-2xl shadow-xl overflow-hidden bg-white">
        {/* Left Panel */}
        <div className="hidden lg:flex w-1/2 flex-col justify-center items-center p-12 bg-gradient-to-br from-blue-100 to-blue-200">
          <img src="/EMP-Logo (1).png" alt="Logo" className="h-40 mb-1" />
          <h1 className="text-3xl font-bold text-[#005091]">Employee-Onboarding</h1>
          <p className="mt-4 text-lg text-gray-700 text-center">
            Effortless Onboarding. Lasting Impact
          </p>
        </div>

        {/* Right Panel */}
        <div className="w-full lg:w-1/2 flex flex-col items-center justify-center p-8 bg-white">
          <div className="flex lg:hidden justify-center items-center py-0">
            <img src="/EMP-Logo (1).png" alt="Logo" className="h-40" />
          </div>

          <div className="w-full max-w-md">
            {/* Backend Status */}
            {backendStatus !== "available" && (
              <div
                className={`w-full text-center py-2 rounded mb-4 ${backendStatus === "error"
                  ? "bg-yellow-100 text-yellow-700 border border-yellow-300"
                  : backendStatus === "unavailable"
                    ? "bg-red-100 text-red-700 border border-red-300"
                    : ""
                  }`}
              >
                {backendStatus === "error" && "Backend responded with an error"}
                {backendStatus === "unavailable" && "Connect Backend Server"}
              </div>
            )}

            {/* Tabs */}
            <nav className="mb-6 border-b border-gray-200 flex">
              {["register", "employee", "hr"].map((tab) => (
                <button
                  key={tab}
                  onClick={() => handleTabChange(tab)}
                  className={`w-1/3 py-3 text-center border-b-2 font-medium text-sm transition-colors ${activeTab === tab
                    ? "border-[#005091] text-[#005091]"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                    }`}
                >
                  {tab === "register"
                    ? "Register"
                    : tab === "employee"
                      ? "Employee Login"
                      : "HR Login"}
                </button>
              ))}
            </nav>

            {/* Register Form */}
            {activeTab === "register" && (
              <form onSubmit={handleRegisterSubmit} className="space-y-4" noValidate>
                {/* First & Last Name */}
                <div className="grid grid-cols-2 gap-4">
                  {/* First Name */}
                  <div>
                    <label className="block font-semibold text-xs mb-1" htmlFor="firstName">
                      First Name <span className="text-red-600">*</span>
                    </label>
                    <input
                      type="text"
                      id="firstName"
                      name="firstName"
                      placeholder="Enter first name"
                      maxLength={30}
                      value={registerForm.firstName}
                      onChange={handleRegisterInputChange}
                      className={`w-full p-2 border rounded text-xs ${formErrors.firstName ? "border-red-600" : "border-gray-300"
                        }`}
                      required
                    />
                    {formErrors.firstName && (
                      <p className="text-red-600 text-xs mt-1">{formErrors.firstName}</p>
                    )}
                  </div>

                  {/* Last Name */}
                  <div>
                    <label className="block font-semibold text-xs mb-1" htmlFor="lastName">
                      Last Name <span className="text-red-600">*</span>
                    </label>
                    <input
                      type="text"
                      id="lastName"
                      name="lastName"
                      placeholder="Enter last name"
                      maxLength={30}
                      value={registerForm.lastName}
                      onChange={handleRegisterInputChange}
                      className={`w-full p-2 border rounded text-xs ${formErrors.lastName ? "border-red-600" : "border-gray-300"
                        }`}
                      required
                    />
                    {formErrors.lastName && (
                      <p className="text-red-600 text-xs mt-1">{formErrors.lastName}</p>
                    )}
                  </div>
                </div>

                {/* Email */}
                <div>
                  <label className="block font-semibold text-xs mb-1" htmlFor="email">
                    Email <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    placeholder="Enter email"
                    maxLength={40}
                    value={registerForm.email}
                    onChange={handleRegisterInputChange}
                    className={`w-full p-2 border rounded text-xs ${formErrors.email ? "border-red-600" : "border-gray-300"
                      }`}
                    required
                  />
                  {formErrors.email && (
                    <p className="text-red-600 text-xs mt-1">{formErrors.email}</p>
                  )}
                </div>

                {/* Phone Number */}
                <div>
                  <label className="block font-semibold text-xs mb-1" htmlFor="phoneNumber">
                    Phone Number <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="tel"
                    id="phoneNumber"
                    name="phoneNumber"
                    placeholder="10-digit number"
                    value={registerForm.phoneNumber}
                    onChange={handleRegisterInputChange}
                    className={`w-full p-2 border rounded text-xs ${formErrors.phoneNumber ? "border-red-600" : "border-gray-300"
                      }`}
                    required
                  />
                  {formErrors.phoneNumber && (
                    <p className="text-red-600 text-xs mt-1">{formErrors.phoneNumber}</p>
                  )}
                </div>

                {/* College Name */}
                <div>
                  <label className="block font-semibold text-xs mb-1" htmlFor="collegeName">
                    College Name <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    id="collegeName"
                    name="collegeName"
                    placeholder="Enter college name"
                    maxLength={40}
                    value={registerForm.collegeName}
                    onChange={handleRegisterInputChange}
                    className={`w-full p-2 border rounded text-xs ${formErrors.collegeName ? "border-red-600" : "border-gray-300"
                      }`}
                    required
                  />
                  {formErrors.collegeName && (
                    <p className="text-red-600 text-xs mt-1">{formErrors.collegeName}</p>
                  )}
                </div>

                {/* CGPA */}
                <div>
                  <label className="block font-semibold text-xs mb-1" htmlFor="cgpa">
                    CGPA (1.00 - 10.00)<span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    id="cgpa"
                    name="cgpa"
                    placeholder="Enter CGPA"
                    value={registerForm.cgpa}
                    onChange={handleRegisterInputChange}
                    className={`w-full p-2 border rounded text-xs ${formErrors.cgpa ? "border-red-600" : "border-gray-300"
                      }`}
                    required
                  />
                  {formErrors.cgpa && (
                    <p className="text-red-600 text-xs mt-1">{formErrors.cgpa}</p>
                  )}
                </div>

                {/* Position */}
                <div>
                  <label className="block font-semibold text-xs mb-1" htmlFor="position">
                    Position <span className="text-red-600">*</span>
                  </label>
                  <select
                    id="position"
                    name="position"
                    value={registerForm.position}
                    onChange={handleRegisterInputChange}
                    className="w-full p-2 border rounded text-xs"
                  >
                    {positions.map((pos) => (
                      <option key={pos} value={pos}>
                        {pos}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Resume Upload */}
                <div>
                  <label className="block font-semibold text-xs mb-1" htmlFor="resumeFile">
                    Upload Resume (PDF, DOC, DOCX) <span className="text-red-600">*</span>
                  </label>
                  <div className="flex items-center space-x-2">
                    <label
                      htmlFor="resumeFile"
                      className="bg-[#005091] text-white px-4 py-2 rounded cursor-pointer hover:bg-blue-700"
                    >
                      Choose File
                    </label>
                    <input
                      id="resumeFile"
                      type="file"
                      onChange={handleFileChange}
                      accept=".pdf,.doc,.docx"
                      className="hidden"
                    />
                    <span className="text-xs text-gray-600">{getFileName()}</span>
                  </div>
                  {formErrors.resumeFile && (
                    <p className="text-red-600 text-xs mt-1">{formErrors.resumeFile}</p>
                  )}
                </div>

                {/* Upload Progress */}
                {parsingStatus === "parsing" && (
                  <div className="mt-2">
                    <p className="text-xs text-gray-600">Processing resume...</p>
                    <div className="w-full bg-gray-200 rounded h-2 mt-1">
                      <div
                        className="bg-blue-600 h-2 rounded"
                        style={{ width: `${uploadProgress}%` }}
                      ></div>
                    </div>
                  </div>
                )}
                {parsingStatus === "error" && (
                  <p className="text-red-600 text-xs mt-2">Failed to process resume.</p>
                )}

                {/* Submit Button */}
                <button
                  disabled={loading}
                  type="submit"
                  className="w-full py-2 rounded bg-[#005091] text-white hover:bg-blue-700"
                >
                  {loading ? "Processing..." : "Submit Registration"}
                </button>

                {error && <p className="text-red-600 text-xs mt-2">{error}</p>}
              </form>
            )}

            {/* Employee Login */}
            {activeTab === "employee" && (
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <label className="block font-semibold text-xs mb-1" htmlFor="username">
                    Username <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="username"
                    type="text"
                    placeholder="Username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    className="p-2 border rounded w-full"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-xs mb-1" htmlFor="password">
                    Password <span className="text-red-600">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      className="p-2 border rounded w-full"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-2 top-2 text-sm text-gray-500"
                    >
                      {showPassword ? "Hide" : "Show"}
                    </button>
                  </div>
                </div>
                {error && <p className="text-red-600 text-xs">{error}</p>}
                <div className="text-right">
                  <button
                    type="button"
                    onClick={() => setShowForgotPasswordModal(true)}
                    className="text-xs text-blue-600 hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>
                <button
                  disabled={loading}
                  type="submit"
                  className="w-full py-2 rounded bg-[#005091] text-white hover:bg-blue-700"
                >
                  {loading ? "Logging in..." : "Login"}
                </button>
              </form>
            )}

            {/* HR Login */}
            {activeTab === "hr" && (
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <label className="block font-semibold text-xs mb-1" htmlFor="hrusername">
                    HR Username <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="hrusername"
                    type="text"
                    placeholder="HR Username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    className="p-2 border rounded w-full"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-xs mb-1" htmlFor="hrpassword">
                    Password <span className="text-red-600">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id="hrpassword"
                      type={showPassword ? "text" : "password"}
                      placeholder="Password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      className="p-2 border rounded w-full"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-2 top-2 text-sm text-gray-500"
                    >
                      {showPassword ? "Hide" : "Show"}
                    </button>
                  </div>
                </div>
                {error && <p className="text-red-600 text-xs">{error}</p>}
                <button
                  disabled={loading}
                  type="submit"
                  className="w-full py-2 rounded bg-[#005091] text-white hover:bg-blue-700"
                >
                  {loading ? "Logging in..." : "Login"}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {showForgotPasswordModal && (
        <div className="fixed inset-0 flex items-center justify-center p-4 bg-black bg-opacity-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6">
            <h2 className="text-xl font-bold mb-4">Forgot Password</h2>
            <label className="block text-xs font-semibold mb-1" htmlFor="forgotEmail">
              Email <span className="text-red-600">*</span>
            </label>
            <input
              id="forgotEmail"
              type="email"
              placeholder="Enter your email"
              value={forgotPasswordEmail}
              onChange={(e) => setForgotPasswordEmail(e.target.value)}
              className="w-full p-2.5 border border-gray-300 rounded-lg text-sm mb-4 transition-all focus:ring-2 focus:ring-blue-100"
            />
            {resetStatus && (
              <p
                className={`text-sm mb-4 ${resetStatus === "success"
                  ? "text-green-600"
                  : resetStatus === "error"
                    ? "text-red-600"
                    : "text-gray-600"
                  }`}
              >
                {resetMessage}
              </p>
            )}
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setShowForgotPasswordModal(false)}
                className="px-4 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleForgotPassword}
                disabled={resetStatus === "loading"}
                className="px-4 py-2 bg-[#005091] text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors disabled:opacity-50"
              >
                {resetStatus === "loading" ? "Sending..." : "Send Link"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Login;


