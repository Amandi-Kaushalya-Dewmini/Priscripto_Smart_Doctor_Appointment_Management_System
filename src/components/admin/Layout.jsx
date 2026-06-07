import React from "react";
import { motion } from "framer-motion";
import Sidebar from "./Sidebar";

function Layout({ children }) {
  return (
    <div className="flex bg-gray-100 min-h-screen">
        {/* Sidebar */}
        <div className="fixed h-screen z-50">
          <Sidebar />
        </div>

      {/* Main Content */}
      <motion.div
        className="flex-1 ml-64 p-8"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >

        {/* Top Header */}
        <div className="bg-white rounded-2xl shadow-md p-5 mb-8 flex items-center justify-between">

          <div>
            <h1 className="text-3xl font-bold text-gray-800">
              Admin Dashboard
            </h1>

            <p className="text-gray-500 mt-1">
              Welcome back, Admin 👋
            </p>
          </div>

          {/* Profile */}
          <div className="flex items-center gap-4">

            <div className="text-right">
              <h2 className="font-semibold text-gray-700">
                Admin User
              </h2>

              <p className="text-sm text-gray-500">
                Super Admin
              </p>
            </div>

            <img
              src="https://i.pravatar.cc/100"
              alt="admin"
              className="w-12 h-12 rounded-full border-2 border-blue-500"
            />

          </div>

        </div>

        {/* Main Page Content */}
        <div className="bg-white rounded-2xl shadow-md p-6 min-h-[80vh]">
          {children}
        </div>

      </motion.div>
    </div>
  );
}

export default Layout;