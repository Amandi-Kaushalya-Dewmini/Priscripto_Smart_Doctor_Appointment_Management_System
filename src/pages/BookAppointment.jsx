import React from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

const BookAppointment = () => {
  const navigate = useNavigate();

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
          Book an Appointment
        </h1>

        <p className="text-gray-600 mt-3">
          Schedule your appointment with our professional doctors.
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
          Appointment Form
        </h2>

        <form className="space-y-5">

          {/* Doctor Selection */}
          <div>
            <label className="block text-gray-700 font-medium mb-2">
              Select Doctor
            </label>

            <select className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option>Dr. John Doe - Cardiologist</option>
              <option>Dr. Jane Smith - Dermatologist</option>
              <option>Dr. Emily Davis - Pediatrician</option>
            </select>
          </div>

          {/* branches selection */}
          <div>
            <label className="block text-gray-700 font-medium mb-2">
              Select Branch
            </label>
            <select className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option>Colombo</option>
              <option>Kandy</option>
              <option>Galle</option>
            </select>
          </div>


          {/* Date */}
          <div>
            <label className="block text-gray-700 font-medium mb-2">
              Appointment Date
            </label>

            <input
              type="date"
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Time */}
          <div>
            <label className="block text-gray-700 font-medium mb-2">
              Appointment Time
            </label>

            <input
              type="time"
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Notes */}
          <div>
            <label className="block text-gray-700 font-medium mb-2">
              Notes
            </label>

            <textarea
              rows="4"
              placeholder="Describe your symptoms or reason..."
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            ></textarea>
          </div>

          {/* Button */}
          <button
            type="button"
            onClick={() => navigate("/payment")}
            className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition duration-300"
          >
            Book Appointment
          </button>

        </form>
      </motion.div>
    </div>
  );
};

export default BookAppointment;