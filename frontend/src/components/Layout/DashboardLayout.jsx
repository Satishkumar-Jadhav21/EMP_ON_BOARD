import React, { useState, useEffect } from "react";
import { NavLink, useNavigate, useLocation } from "react-router-dom";
import authService from "../../services/authService";
import {
  Users,
  ClipboardList,
  FileText,
  BarChart3,
  Settings,
  LogOut,
  Bell,
  Home,
  BookOpen,
  UserPlus,
  Menu,
  X,
} from "lucide-react";

const JADE_BLUE = "#005091";
const JADE_YELLOW = "#F7A900";

const DashboardLayout = ({ onLogout, children }) => {
  const [user, setUser] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false); // NEW: toggle state
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const currentUser = authService.getCurrentUser();
    const isAuthenticated = authService.isAuthenticated();

    if (!isAuthenticated || !currentUser) {
      authService.logout();
      navigate("/login", { replace: true });
      return;
    }
    setUser(currentUser);
  }, [location.pathname, navigate]);

  const handleLogout = () => {
    authService.logout();
    navigate("/login", { replace: true });
  };

  if (!user) {
    return (
      <div className="h-screen flex items-center justify-center bg-gray-50">
        <div
          className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2"
          style={{ borderColor: JADE_BLUE }}
        />
      </div>
    );
  }

  // Role-based navigation
  const navLinks =
    user.role === "HR" || user.role === "admin"
      ? [
          { to: "/hr/dashboard", label: "Dashboard", icon: Home },
          { to: "/hr/employees", label: "Employees", icon: Users },
          { to: "/hr/tasks", label: "Tasks", icon: ClipboardList },
          { to: "/hr/progress", label: "Progress", icon: BarChart3 },
          { to: "/hr/documents", label: "Documents", icon: FileText },
          { to: "/hr/registration", label: "Registration", icon: UserPlus },
          { to: "/hr/profile", label: "Profile", icon: Settings },
        ]
      : [
          { to: "/employee/dashboard", label: "Dashboard", icon: Home },
          { to: "/employee/tasks", label: "My Tasks", icon: ClipboardList },
          { to: "/employee/progress", label: "My Progress", icon: BarChart3 },
          { to: "/employee/upload", label: "Upload Docs", icon: FileText },
          { to: "/employee/training", label: "Training", icon: BookOpen },
          { to: "/employee/contact-hr", label: "Contact HR", icon: Users },
          { to: "/employee/profile", label: "Profile", icon: Settings },
        ];

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar (Desktop & Mobile) */}
      <aside
        className={`fixed md:static top-0 left-0 h-full bg-white shadow-lg flex flex-col z-40 transform transition-transform duration-300 ${
          sidebarOpen ? "translate-x-0 w-64" : "-translate-x-full md:translate-x-0 md:w-64"
        }`}
      >
        <div
          className="h-16 flex items-center justify-between px-4 border-b"
          style={{ borderBottomColor: JADE_BLUE }}
        >
          <h1 className="text-xl font-bold" style={{ color: JADE_BLUE }}>
            OnBoardingPro
          </h1>
          {/* Close button (mobile) */}
          <button
            className="md:hidden text-gray-600"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={22} />
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              onClick={() => setSidebarOpen(false)} // close sidebar after click (mobile)
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-md w-full text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-blue-100 text-blue-700"
                    : "text-gray-700 hover:bg-gray-100 hover:text-blue-600"
                }`
              }
            >
              <link.icon className="w-5 h-5" />
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t">
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 text-red-600 font-medium hover:bg-red-50 px-3 py-2 rounded-md w-full"
          >
            <LogOut className="w-5 h-5" /> Logout
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col">
        {/* Topbar */}
        <header className="h-16 bg-white shadow-sm flex items-center justify-between px-6">
          {/* Sidebar toggle (mobile only) */}
          <button
            className="md:hidden text-gray-700"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu size={22} />
          </button>

          <h2 className="font-bold text-lg" style={{ color: JADE_BLUE }}>
            Welcome, {user.username}
          </h2>

          <div className="flex items-center gap-4">
            <button className="relative p-2 hover:bg-gray-100 rounded-full">
              <Bell className="w-5 h-5 text-gray-600" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
            </button>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full flex items-center justify-center bg-blue-100 text-blue-900 font-bold">
                {user.username?.charAt(0).toUpperCase() || "U"}
              </div>
              <div className="text-sm hidden sm:block">
                <p className="font-medium">{user.username}</p>
                <p className="text-xs text-gray-500">{user.email}</p>
              </div>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 p-6 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
};

export default DashboardLayout;
