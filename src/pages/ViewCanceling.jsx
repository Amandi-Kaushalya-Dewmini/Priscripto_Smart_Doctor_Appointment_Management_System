import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import { formatDoctorName } from "../lib/formatters";
import { getCurrentUser } from "../lib/auth";
import { getPatientAppointments, cancelAppointmentById } from "../lib/api";
import { sendCancelledEmail } from "../lib/emailService";

const ViewCanceling = () => {
  const navigate = useNavigate();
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

      const rows = await getPatientAppointments(profile.id);

      const formatted = (rows || []).map((a) => {
        // payments is returned as an array (one-to-many relation in Supabase)
        const payment = Array.isArray(a.payment) ? a.payment[0] : a.payment;
        return {
          id: a.id,
          doctor: a.doctor?.full_name || "Unknown Doctor",
          specialization: a.doctor?.specialization || "",
          branch: a.branch?.branch_name || "",
          date: a.appointment_date
            ? new Date(a.appointment_date).toLocaleDateString()
            : "",
          time: a.appointment_time || "",
          paymentMethod: payment?.payment_method || "",
          paymentStatus: payment?.payment_status || "",
          status: a.status || "pending",
          reason: a.reason || "",
        };
      });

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

  const handleCancel = async (id) => {
    if (!window.confirm("Are you sure you want to cancel this appointment?")) return;

    try {
      // Lookup the appointment before updating state
      const appt = appointments.find((a) => a.id === id);
      await cancelAppointmentById(id);
      setAppointments((prev) =>
        prev.map((a) => (a.id === id ? { ...a, status: "cancelled" } : a))
      );
      
      // Fire-and-forget cancellation email
      if (appt) {
        const { user, profile } = await getCurrentUser().catch(() => ({}));
        const patientEmail = profile?.email || user?.email || "";
        const patientName  = profile?.full_name || user?.email || "Patient";
        if (patientEmail) {
          sendCancelledEmail({
            appointmentId: id,
            patientEmail,
            patientName,
            doctorName: appt.doctor,
            date: appt.date,
            time: appt.time,
          });
        }
      }
    } catch (err) {
      console.error("Failed to cancel appointment:", err);
      alert("Failed to cancel appointment. Please try again.");
    }
  };

  const handleReschedule = (id) => {
    navigate("/Reschedule", { state: { appointmentId: id } });
  };

  return (
    <div className="min-h-screen bg-gray-100 px-4 py-10">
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
              {appointment.specialization && (
                <p className="text-blue-500 text-sm mt-1">{appointment.specialization}</p>
              )}

              <div className="mt-4 space-y-2 text-gray-600">
                {appointment.branch && (
                  <p>
                    <span className="font-semibold">Branch:</span> {appointment.branch}
                  </p>
                )}
                <p>
                  <span className="font-semibold">Date:</span> {appointment.date}
                </p>

                <p>
                  <span className="font-semibold">Time:</span> {appointment.time}
                </p>

                {appointment.paymentMethod && (
                  <p>
                    <span className="font-semibold">Payment Method:</span>{" "}
                    <span className="capitalize">{appointment.paymentMethod}</span>
                  </p>
                )}

                {appointment.paymentStatus && (
                  <p>
                    <span className="font-semibold">Payment Status:</span>{" "}
                    <span className="capitalize">{appointment.paymentStatus}</span>
                  </p>
                )}

                <p>
                  <span className="font-semibold">Status:</span>{" "}
                  <span
                    className={`font-semibold ${
                      appointment.status === "cancelled"
                        ? "text-red-500"
                        : appointment.status === "rescheduled"
                        ? "text-yellow-500"
                        : appointment.status === "completed"
                        ? "text-green-500"
                        : appointment.status === "confirmed"
                        ? "text-blue-500"
                        : "text-gray-500"
                    }`}
                  >
                    {appointment.status}
                  </span>
                </p>

                {appointment.reason && (
                  <p>
                    <span className="font-semibold">Reason:</span> {appointment.reason}
                  </p>
                )}
              </div>

              <div className="flex gap-4 mt-6">
                <button
                  onClick={() => handleCancel(appointment.id)}
                  disabled={
                    appointment.status === "cancelled" ||
                    appointment.status === "completed"
                  }
                  className="bg-red-500 text-white px-5 py-2 rounded-lg hover:bg-red-700 transition duration-300 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Cancel
                </button>

                <button
                  onClick={() => handleReschedule(appointment.id)}
                  disabled={
                    appointment.status === "cancelled" ||
                    appointment.status === "completed"
                  }
                  className="bg-yellow-500 text-white px-5 py-2 rounded-lg hover:bg-yellow-700 transition duration-300 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Reschedule
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ViewCanceling;
