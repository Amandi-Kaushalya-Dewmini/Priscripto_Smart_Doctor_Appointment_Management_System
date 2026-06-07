import React from "react";
import { motion } from "framer-motion";

const Reschedule = () => {
  return (
    <div className="min-h-screen bg-gray-100 px-4 py-10">

      {/* Heading */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center mb-10"
      >
        <h1 className="text-4xl font-bold text-blue-600">
          Reschedule Appointment
        </h1>

        <p className="text-gray-600 mt-3">
          Easily reschedule your appointments with our user-friendly interface.
        </p>
      </motion.div>

      {/* Form Card */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="max-w-md mx-auto bg-white p-8 rounded-2xl shadow-xl"
      >

        <h2 className="text-2xl font-bold mb-6 text-gray-800 text-center">
          Reschedule Your Appointment
        </h2>

        <form className="space-y-5">

          {/* Date */}
          <div>
            <label className="block text-gray-700 font-medium mb-2">
              New Appointment Date
            </label>

            <input
              type="date"
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Time */}
          <div>
            <label className="block text-gray-700 font-medium mb-2">
              New Appointment Time
            </label>

            <input
              type="time"
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Button */}
          <div className="text-center">
            <button
              type="submit"
              className="w-full bg-blue-600 text-white px-5 py-3 rounded-lg font-medium transition duration-300 hover:bg-blue-700"
            >
              Reschedule Appointment
            </button>
          </div>

        </form>
      </motion.div>
    </div>
  );
};

export default Reschedule;