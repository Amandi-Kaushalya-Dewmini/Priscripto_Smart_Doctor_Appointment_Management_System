import React from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { link } from "framer-motion/client";

const actions = [
  {
    title: "View Appointments",
    color: "bg-blue-500 hover:bg-blue-700",
    link: "/ViewCanceling"
  },
  {
    title: "Book New Appointment",
    color: "bg-green-500 hover:bg-green-700",
    link: "/BookAppointment"
  },
  {
    title: "Cancel Appointment",
    color: "bg-red-500 hover:bg-red-700",
    link: "/ViewCanceling"
  },
  {
    title: "Reschedule Appointment",
    color: "bg-yellow-500 hover:bg-yellow-700",
    link: "/Reschedule"
  },
  {
    title: "View Prescription",
    color: "bg-purple-500 hover:bg-purple-700",
    link: "/ViewCanceling"
  },
  {
    title: "Contact Doctor",
    color: "bg-gray-500 hover:bg-gray-700",
    link: "/Contact"
  },
  {
    title: "Leave Feedback",
    color: "bg-teal-500 hover:bg-teal-700",
    link: "/FeedBack"
  },
  {
    title: "View Medical History",
    color: "bg-indigo-500 hover:bg-indigo-700",
    link: "/ViewCanceling"
  },
];

const MyAppointment = () => {
  return (
    <div className="min-h-screen bg-gray-100 px-4 py-10">

      {/* Heading */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center"
      >
        <h1 className="text-4xl font-bold text-blue-600">
          My Appointment Page
        </h1>

        <p className="text-gray-600 mt-4 text-lg">
          View and manage all your appointments easily.
        </p>
      </motion.div>

      {/* Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-12">

        {actions.map((action, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            className="bg-white shadow-lg rounded-2xl p-6 text-center hover:shadow-2xl transition duration-300"
          >

            <h2 className="text-xl font-semibold text-gray-800 mb-5">
              {action.title}
            </h2>

            <Link to={action.link}>
              <button
                className={`${action.color} text-white px-5 py-3 rounded-lg font-medium transition duration-300`}
              >
                Open
              </button>
            </Link>

          </motion.div>
        ))}

      </div>
    </div>
  );
};

export default MyAppointment;