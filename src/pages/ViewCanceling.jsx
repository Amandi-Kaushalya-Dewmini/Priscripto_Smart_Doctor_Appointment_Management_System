import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { formatDoctorName } from "../lib/formatters";
import { supabase } from "../lib/supabase";
import { getCurrentUser } from "../lib/auth";

const MyAppointment = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      setError(null);

      const { user, role, profile } = await getCurrentUser();
      if (!user || role !== "patient" || !profile) {
        setError("Please log in as a patient to view your appointments.");
        return;
      }

      const { data, error: queryError } = await supabase
        .from("appointments")
        .select(`
          id,
          appointment_date,
          appointment_time,
          status,
          reason,
          doctors ( full_name, specialization ),
          branches ( branch_name )
        `)
        .eq("patient_id", profile.id)
        .order("appointment_date", { ascending: false });

      if (queryError) throw queryError;

      const formatted = (data || []).map((a) => ({
        id: a.id,
        doctor: a.doctors?.full_name || "Unknown Doctor",
        specialty: a.doctors?.specialization || "",
        branch: a.branches?.branch_name || "",
        date: a.appointment_date || "",
        time: a.appointment_time || "",
        status: a.status
          ? a.status.charAt(0).toUpperCase() + a.status.slice(1)
          : "Pending",
      }));

      setAppointments(formatted);
    } catch (err) {
      console.error("Failed to load appointments:", err);
      setError("Failed to load appointments. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  // Cancel Appointment — persists to database
  const handleCancel = async (id) => {
    if (!window.confirm("Are you sure you want to cancel this appointment?")) return;

    try {
      const { error } = await supabase
        .from("appointments")
        .update({ status: "cancelled" })
        .eq("id", id);

      if (error) throw error;

      setAppointments((prev) =>
        prev.map((a) =>
          a.id === id ? { ...a, status: "Cancelled" } : a
        )
      );
    } catch (err) {
      console.error("Failed to cancel appointment:", err);
      alert("Failed to cancel appointment. Please try again.");
    }
  };

  // Reschedule Appointment — navigates to reschedule page
  const handleReschedule = (id) => {
    const newDate = prompt("Enter new appointment date (YYYY-MM-DD):");
    const newTime = prompt("Enter new appointment time (HH:MM):");

    if (newDate && newTime) {
      setAppointments((prev) =>
        prev.map((a) =>
          a.id === id
            ? { ...a, date: newDate, time: newTime, status: "Rescheduled" }
            : a
        )
      );
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 px-4 py-10">

      {/* Heading */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <h1 className="text-4xl font-bold text-blue-600">
          My Appointments
        </h1>

        <p className="text-gray-600 mt-3">
          View, cancel, and reschedule your appointments.
        </p>
      </motion.div>

      {/* Loading / Error States */}
      {loading && (
        <p className="text-center mt-16 text-gray-500 animate-pulse">
          Loading your appointments...
        </p>
      )}

      {!loading && error && (
        <p className="text-center mt-16 text-red-500">{error}</p>
      )}

      {!loading && !error && appointments.length === 0 && (
        <p className="text-center mt-16 text-gray-500">
          You have no appointments yet.{" "}
          <Link to="/BookAppointment" className="text-blue-600 underline">
            Book one now
          </Link>
          .
        </p>
      )}

      {/* Appointment Cards */}
      {!loading && !error && appointments.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-12">

          {appointments.map((appointment, index) => (
            <motion.div
              key={appointment.id}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.2 }}
              className="bg-white rounded-2xl shadow-lg p-6"
            >

              <h2 className="text-2xl font-bold text-gray-800">
                {formatDoctorName(appointment.doctor)}
              </h2>

              <p className="text-blue-600 font-medium mt-2">
                {appointment.specialty}
              </p>

              <div className="mt-4 space-y-2 text-gray-600">
                {appointment.branch && (
                  <p>
                    <span className="font-semibold">Branch:</span>{" "}
                    {appointment.branch}
                  </p>
                )}

                <p>
                  <span className="font-semibold">Date:</span>{" "}
                  {appointment.date}
                </p>

                <p>
                  <span className="font-semibold">Time:</span>{" "}
                  {appointment.time}
                </p>

                <p>
                  <span className="font-semibold">Status:</span>{" "}
                  <span
                    className={`font-semibold ${
                      appointment.status === "Cancelled"
                        ? "text-red-500"
                        : appointment.status === "Rescheduled"
                        ? "text-yellow-500"
                        : "text-green-500"
                    }`}
                  >
                    {appointment.status}
                  </span>
                </p>
              </div>

              {/* Buttons */}
              <div className="flex gap-4 mt-6">

                <button
                  onClick={() => handleCancel(appointment.id)}
                  disabled={appointment.status === "Cancelled"}
                  className="bg-red-500 text-white px-5 py-2 rounded-lg hover:bg-red-700 transition duration-300 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Cancel
                </button>

              <Link
                to="/Reschedule"
                state={{ appointmentId: appointment.id }}
              >
                <button
                  className="bg-yellow-500 text-white px-5 py-2 rounded-lg hover:bg-yellow-700 transition duration-300"
                  >
                  Reschedule
                </button>
              </Link>
              </div>

            </motion.div>
          ))}

        </div>
      )}
    </div>
  );
};

export default MyAppointment;