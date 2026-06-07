import React, { useState } from "react";
import { Settings, Bell, Moon, Shield } from "lucide-react";
import Sidebar from "../../components/admin/Sidebar";

const SettingsPage = () => {
  const [darkMode, setDarkMode] = useState(false);
  const [notifications, setNotifications] = useState(true);
  const [security, setSecurity] = useState(true);

  return (
    <div>
        
      {/* SIDEBAR FIXED */}
      <div className="fixed top-0 left-0 h-screen w-64 z-50">
        <Sidebar />
      </div>
      
      <div className="ml-64 flex-1 p-6">

      <h1 className="text-3xl font-bold text-blue-900 flex items-center gap-2">
        <Settings /> System Settings
      </h1>

      <div className="mt-6 space-y-4">

        {/* Dark Mode */}
        <div className="bg-white p-5 rounded-2xl shadow flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Moon /> Dark Mode
          </div>
          <input
            type="checkbox"
            checked={darkMode}
            onChange={() => setDarkMode(!darkMode)}
          />
        </div>

        {/* Notifications */}
        <div className="bg-white p-5 rounded-2xl shadow flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Bell /> Notifications
          </div>
          <input
            type="checkbox"
            checked={notifications}
            onChange={() => setNotifications(!notifications)}
          />
        </div>

        {/* Security */}
        <div className="bg-white p-5 rounded-2xl shadow flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Shield /> Security Access
          </div>
          <input
            type="checkbox"
            checked={security}
            onChange={() => setSecurity(!security)}
          />
        </div>

      </div>
    </div>
    </div>
  );
};

export default SettingsPage;