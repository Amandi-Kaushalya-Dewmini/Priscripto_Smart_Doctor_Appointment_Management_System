import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { getCurrentUser } from "../lib/auth";
import BackButton from "../components/BackButton";

const MyAppointment = () => {
  const [stats, setStats] = useState({
    total: null,
    upcoming: null,
    cancelled: null,
  });

  useEffect(() => {
    const loadStats = async () => {
      try {
        const { user, role, profile } = await getCurrentUser();
        if (!user || role !== "patient" || !profile) return;

        const { data, error } = await supabase
          .from("appointments")
          .select("status")
          .eq("patient_id", profile.id);

        if (error) throw error;

        const total = data.length;
        const upcoming = data.filter(
          (a) => a.status === "pending" || a.status === "booked"
        ).length;
        const cancelled = data.filter(
          (a) => a.status === "cancelled"
        ).length;

        setStats({ total, upcoming, cancelled });
      } catch (err) {
        console.error("Failed to load appointment stats:", err);
      }
    };

    loadStats();
  }, []);

  const actions = [
    {
      title: "View Appointments",
      color: "bg-blue-500 hover:bg-blue-700",
      link: "/ViewCanceling",
      badge: stats.total,
    },
    {
      title: "Book New Appointment",
      color: "bg-green-500 hover:bg-green-700",
      link: "/BookAppointment",
      badge: null,
    },
    {
      title: "Cancel Appointment",
      color: "bg-red-500 hover:bg-red-700",
      link: "/ViewCanceling",
      badge: null,
    },
    {
      title: "Reschedule Appointment",
      color: "bg-yellow-500 hover:bg-yellow-700",
      link: "/Reschedule",
      badge: stats.upcoming,
    },
    {
      title: "View Prescription",
      color: "bg-purple-500 hover:bg-purple-700",
      link: "/ViewCanceling",
      badge: null,
    },
    {
      title: "Contact Doctor",
      color: "bg-gray-500 hover:bg-gray-700",
      link: "/Contact",
      badge: null,
    },
    {
      title: "Leave Feedback",
      color: "bg-teal-500 hover:bg-teal-700",
      link: "/FeedBack",
      badge: null,
    },
    {
      title: "View Medical History",
      color: "bg-indigo-500 hover:bg-indigo-700",
      link: "/ViewCanceling",
      badge: null,
    },
  ];

  return (
    <div className="min-h-screen bg-gray-100 px-4 py-10">
      <div className="max-w-6xl mx-auto mb-6 flex justify-start">
        <BackButton title="Home" fallbackRoute="/" />
      </div>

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
            className="bg-white shadow-lg rounded-2xl p-6 text-center hover:shadow-2xl transition duration-300 relative"
          >

            {/* Live count badge */}
            {action.badge !== null && action.badge !== undefined && (
              <span className="absolute top-4 right-4 bg-blue-600 text-white text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center">
                {action.badge}
              </span>
            )}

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
