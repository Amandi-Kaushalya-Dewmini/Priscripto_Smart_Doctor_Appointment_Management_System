import React, { useState } from "react";
import {
  LayoutDashboard,
  Users,
  CalendarDays,
  Building2,
  Settings,
  LogOut,
  FileBarChart2,
  ChevronDown,
  Mail,
} from "lucide-react";
import { NavLink, useLocation } from "react-router-dom";
import { supabase } from "../../lib/supabase";

const Sidebar = () => {
<<<<<<< HEAD
=======
<<<<<<< Updated upstream
   const location = useLocation();
  const isReportsPath = location.pathname.startsWith("/admin/reports") || location.pathname === "/admin/Reports";
=======
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358
  const location = useLocation();
  const isReportsPath =
    location.pathname.startsWith("/admin/reports") ||
    location.pathname === "/admin/Reports";

<<<<<<< HEAD
=======
>>>>>>> Stashed changes
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358
  const [reportsOpen, setReportsOpen] = useState(isReportsPath);

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
      window.location.href = "/login";
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  const linkClass = ({ isActive }) =>
    `flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-300 ${
      isActive
        ? "bg-white text-blue-900 shadow-lg"
        : "hover:bg-blue-700"
    }`;

  return (
    <div className="w-64 h-screen bg-gradient-to-b from-blue-800 to-blue-600 text-white shadow-2xl flex flex-col fixed left-0 top-0">
<<<<<<< HEAD
=======
<<<<<<< Updated upstream
      {/* ── Scrollable top section (logo + nav links) ── */}
      <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-blue-500 scrollbar-track-transparent">
=======
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358

      {/* Scrollable Area */}
      <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-blue-500 scrollbar-track-transparent">

        {/* Logo */}
<<<<<<< HEAD
=======
>>>>>>> Stashed changes
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358
        <div className="p-6 border-b border-blue-700">
          <h1 className="text-3xl font-extrabold tracking-wide">
            Priscripto
          </h1>
          <p className="text-sm text-blue-200 mt-1">
            Admin Panel
          </p>
        </div>

<<<<<<< HEAD
        {/* Navigation */}
        <div className="mt-8 px-4 space-y-3 pb-6">

=======
<<<<<<< Updated upstream
        <div className="mt-8 px-4 space-y-3 pb-4">
=======
        {/* Navigation */}
        <div className="mt-8 px-4 space-y-3 pb-6">

>>>>>>> Stashed changes
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358
          <NavLink to="/admin/dashboard" className={linkClass}>
            <LayoutDashboard size={22} />
            <span>Dashboard</span>
          </NavLink>

          <NavLink to="/admin/ManageUsers" className={linkClass}>
            <Users size={22} />
            <span>Manage Users</span>
          </NavLink>

          <NavLink to="/admin/AdminBranchPage" className={linkClass}>
            <Building2 size={22} />
            <span>Branches</span>
          </NavLink>
<<<<<<< HEAD

=======
<<<<<<< Updated upstream
          {/*<NavLink to="/admin/AttendancePage" className={linkClass}>
            <ClipboardList size={22} />
            <span>Attendance</span>
          </NavLink>*/}
=======

>>>>>>> Stashed changes
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358
          <NavLink to="/admin/BookingsPage" className={linkClass}>
            <CalendarDays size={22} />
            <span>Bookings</span>
          </NavLink>
<<<<<<< HEAD

          <NavLink to="/admin/DoctorSchedulesPage" className={linkClass}>
            <CalendarDays size={22} />
            <span>Doctor Schedules</span>
          </NavLink>
=======
<<<<<<< Updated upstream
           <div>
            <button
              onClick={() => setReportsOpen(!reportsOpen)}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-300 cursor-pointer ${
                isReportsPath ? "bg-white/10 text-white" : "hover:bg-blue-700"
              }`}
            >
              <div className="flex items-center gap-4">
                <FileBarChart2 size={22} />
                <span>Reports</span>
              </div>
              <ChevronDown
                size={16}
                className={`transition-transform duration-300 ${reportsOpen ? "rotate-180" : ""}`}
              />
            </button>
            
            {reportsOpen && (
              <div className="mt-2 ml-6 pl-2 border-l border-blue-400/40 space-y-2">
                <NavLink
                  to="/admin/reports/appointments"
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all duration-300 ${
                      isActive ? "bg-white text-blue-900 shadow-md font-semibold" : "text-blue-100 hover:bg-blue-700/50"
                    }`
                  }
                >
                  <span>Appointment Report</span>
                </NavLink>
                <NavLink
                  to="/admin/reports/daily"
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all duration-300 ${
                      isActive ? "bg-white text-blue-900 shadow-md font-semibold" : "text-blue-100 hover:bg-blue-700/50"
                    }`
                  }
                >
                  <span>Daily Appointment</span>
                </NavLink>
                <NavLink
                  to="/admin/reports/payments"
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all duration-300 ${
                      isActive ? "bg-white text-blue-900 shadow-md font-semibold" : "text-blue-100 hover:bg-blue-700/50"
                    }`
                  }
                >
                  <span>Payment Report</span>
                </NavLink>
                <NavLink
                  to="/admin/reports/revenue"
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all duration-300 ${
                      isActive ? "bg-white text-blue-900 shadow-md font-semibold" : "text-blue-100 hover:bg-blue-700/50"
                    }`
                  }
                >
                  <span>Revenue Report</span>
                </NavLink>
              </div>
            )}
          </div>
          
          <NavLink to="/admin/EmailLogs" className={linkClass}>
            <Mail size={22} />
            <span>Email Logs</span>
          </NavLink>
          
=======

          <NavLink to="/admin/DoctorSchedulesPage" className={linkClass}>
            <CalendarDays size={22} />
            <span>Doctor Schedules</span>
          </NavLink>
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358

          {/* Reports */}
          <div>
            <button
              onClick={() => setReportsOpen(!reportsOpen)}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-300 cursor-pointer ${
                isReportsPath
                  ? "bg-white/10 text-white"
                  : "hover:bg-blue-700"
              }`}
            >
              <div className="flex items-center gap-4">
                <FileBarChart2 size={22} />
                <span>Reports</span>
              </div>

              <ChevronDown
                size={16}
                className={`transition-transform duration-300 ${
                  reportsOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {reportsOpen && (
              <div className="mt-2 ml-6 pl-2 border-l border-blue-400/40 space-y-2">

                <NavLink
                  to="/admin/reports/appointments"
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all duration-300 ${
                      isActive
                        ? "bg-white text-blue-900 shadow-md font-semibold"
                        : "text-blue-100 hover:bg-blue-700/50"
                    }`
                  }
                >
                  <span>Appointment Report</span>
                </NavLink>

                <NavLink
                  to="/admin/reports/daily"
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all duration-300 ${
                      isActive
                        ? "bg-white text-blue-900 shadow-md font-semibold"
                        : "text-blue-100 hover:bg-blue-700/50"
                    }`
                  }
                >
                  <span>Daily Appointment</span>
                </NavLink>

                <NavLink
                  to="/admin/reports/payments"
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all duration-300 ${
                      isActive
                        ? "bg-white text-blue-900 shadow-md font-semibold"
                        : "text-blue-100 hover:bg-blue-700/50"
                    }`
                  }
                >
                  <span>Payment Report</span>
                </NavLink>

                <NavLink
                  to="/admin/reports/revenue"
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all duration-300 ${
                      isActive
                        ? "bg-white text-blue-900 shadow-md font-semibold"
                        : "text-blue-100 hover:bg-blue-700/50"
                    }`
                  }
                >
                  <span>Revenue Report</span>
                </NavLink>

              </div>
            )}
          </div>

          <NavLink to="/admin/EmailLogs" className={linkClass}>
            <Mail size={22} />
            <span>Email Logs</span>
          </NavLink>

<<<<<<< HEAD
=======
>>>>>>> Stashed changes
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358
          <NavLink to="/admin/SettingsPage" className={linkClass}>
            <Settings size={22} />
            <span>Settings</span>
          </NavLink>

        </div>
      </div>

<<<<<<< HEAD
=======
<<<<<<< Updated upstream
      {/* ── Fixed bottom logout ── */}
      <div className="flex-shrink-0 p-4 border-t border-blue-700">
        <button onClick={handleLogout} className="w-full flex items-center gap-4 px-4 py-3 rounded-xl hover:bg-red-600 transition-all duration-300">
=======
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358
      {/* Fixed Logout */}
      <div className="flex-shrink-0 p-4 border-t border-blue-700">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-4 px-4 py-3 rounded-xl hover:bg-red-600 transition-all duration-300"
        >
<<<<<<< HEAD
=======
>>>>>>> Stashed changes
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358
          <LogOut size={22} />
          <span>Logout</span>
        </button>
      </div>

    </div>
  );
};

export default Sidebar;