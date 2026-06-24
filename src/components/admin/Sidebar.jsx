import React from "react";


import {
  LayoutDashboard,
  Users,
  CalendarDays,
  ClipboardList,
  Building2,
  Settings,
  LogOut,
} from "lucide-react";

import { NavLink } from "react-router-dom";
import { supabase } from "../../lib/supabase";

const Sidebar = () => {
  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
      window.location.href = "/login";
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  return (
    <div className="w-64 h-screen bg-gradient-to-b from-blue-800 to-blue-600 text-white shadow-2xl flex flex-col justify-between fixed left-0 top-0">

      {/* Top Section */}
      <div>

        {/* Logo */}
        <div className="p-6 border-b border-blue-700">
          <h1 className="text-3xl font-extrabold tracking-wide">
            Priscripto
          </h1>
          <p className="text-sm text-blue-200 mt-1">
            Admin Panel
          </p>
        </div>

        {/* Menu */}
        <div className="mt-8 px-4 space-y-3">

          <NavLink
            to="/admin/dashboard"
            className={({ isActive }) =>
              `flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-300 ${
                isActive
                  ? "bg-white text-blue-900 shadow-lg"
                  : "hover:bg-blue-700"
              }`
            }
          >
            <LayoutDashboard size={22} />
            <span>Dashboard</span>
          </NavLink>

          <NavLink
            to="/admin/ManageUsers"
            className={({ isActive }) =>
              `flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-300 ${
                isActive
                  ? "bg-white text-blue-900 shadow-lg"
                  : "hover:bg-blue-700"
              }`
            }
          >
            <Users size={22} />
            <span>Manage Users</span>
          </NavLink>

          <NavLink
            to="/admin/AdminBranchPage"
            className={({ isActive }) =>
              `flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-300 ${
                isActive
                  ? "bg-white text-blue-900 shadow-lg"
                  : "hover:bg-blue-700"
              }`
            }
          >
            <Building2 size={22} />
            <span>Branches</span>
          </NavLink>

          <NavLink
            to="/admin/AttendancePage"
            className={({ isActive }) =>
              `flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-300 ${
                isActive
                  ? "bg-white text-blue-900 shadow-lg"
                  : "hover:bg-blue-700"
              }`
            }
          >
            <ClipboardList size={22} />
            <span>Attendance</span>
          </NavLink>

          <NavLink
            to="/admin/BookingsPage"
            className={({ isActive }) =>
              `flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-300 ${
                isActive
                  ? "bg-white text-blue-900 shadow-lg"
                  : "hover:bg-blue-700"
              }`
            }
          >
            <CalendarDays size={22} />
            <span>Bookings</span>
          </NavLink>

          <NavLink
            to="/admin/SettingsPage"
            className={({ isActive }) =>
              `flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-300 ${
                isActive
                  ? "bg-white text-blue-900 shadow-lg"
                  : "hover:bg-blue-700"
              }`
            }
          >
            <Settings size={22} />
            <span>Settings</span>
          </NavLink>

        </div>
      </div>

      {/* Bottom */}
      <div className="p-4 border-t border-blue-700">
        <button onClick={handleLogout} className="w-full flex items-center gap-4 px-4 py-3 rounded-xl hover:bg-red-600 transition-all duration-300">
          <LogOut size={22} />
          <span>Logout</span>
        </button>
      </div>

    </div>
  );
};

export default Sidebar;
