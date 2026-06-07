import React from "react";
import Layout from "../../components/admin/Layout";
import { motion } from "framer-motion";
import Sidebar from "../../components/admin/Sidebar";

function Dashboard() {
  return (
    <div>


    <Layout>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >

        {/* Heading */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800">
            Dashboard
          </h1>

          <p className="text-gray-500 mt-2">
            Welcome to the Priscripto Admin Panel 👋
          </p>
        </div>

        {/* Dashboard Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">

          <div className="bg-white p-6 rounded-2xl shadow-md">
            <h2 className="text-gray-500 text-lg">
              Total Users
            </h2>

            <p className="text-3xl font-bold mt-3 text-blue-700">
              1,250
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-md">
            <h2 className="text-gray-500 text-lg">
              Doctors
            </h2>

            <p className="text-3xl font-bold mt-3 text-green-600">
              85
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-md">
            <h2 className="text-gray-500 text-lg">
              Bookings
            </h2>

            <p className="text-3xl font-bold mt-3 text-purple-600">
              320
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-md">
            <h2 className="text-gray-500 text-lg">
              Branches
            </h2>

            <p className="text-3xl font-bold mt-3 text-red-500">
              12
            </p>
          </div>

        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-2xl shadow-md p-6 mt-10">

          <h2 className="text-2xl font-semibold mb-5">
            Recent Activities
          </h2>

          <div className="space-y-4">

            <div className="p-4 bg-gray-100 rounded-lg">
              ✅ New appointment booked
            </div>

            <div className="p-4 bg-gray-100 rounded-lg">
              👨‍⚕️ Doctor updated profile
            </div>

            <div className="p-4 bg-gray-100 rounded-lg">
              ❌ Appointment cancelled
            </div>

            <div className="p-4 bg-gray-100 rounded-lg">
              🏥 New branch added
            </div>

          </div>

        </div>


      </motion.div>


    </Layout>
    </div>
  );
}

export default Dashboard;