import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useLocation, useNavigate } from "react-router-dom";
import { getCurrentUser } from "../lib/auth";
import { rescheduleAppointment } from "../lib/api";
import { sendRescheduledEmail } from "../lib/emailService";

const Reschedule = () => {
  const location = useLocation();
  const navigate = useNavigate();
  // appointmentId is a Supabase UUID (passed from ViewCanceling)
  const appointmentId = location.state?.appointmentId || null;

  useEffect(() => {
    if (appointmentId) {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const yyyy = tomorrow.getFullYear();
      const mm = String(tomorrow.getMonth() + 1).padStart(2, '0');
      const dd = String(tomorrow.getDate()).padStart(2, '0');
      setAppointmentDate(`${yyyy}-${mm}-${dd}`);
      setAppointmentTime('09:00');
    }
  }, [appointmentId]);

  const [appointmentDate, setAppointmentDate] = useState("");
  const [appointmentTime, setAppointmentTime] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!appointmentId) {
      alert("No appointment selected. Please open reschedule from your appointments list.");
      return;
    }

    if (!appointmentDate || !appointmentTime) {
      alert("Please select a new date and time.");
      return;
    }

    setSubmitting(true);

    try {
      const { user, role, profile } = await getCurrentUser();
      if (!user) {
        alert("Please log in to reschedule your appointment.");
        navigate("/Login");
        return;
      }

      if (role !== "patient" || !profile) {
        throw new Error("Only patients can reschedule appointments.");
      }

      // rescheduleAppointment in api.js updates Supabase directly
      await rescheduleAppointment(appointmentId, {
        appointment_date: appointmentDate,
        appointment_time: appointmentTime,
      });

<<<<<<< HEAD
=======
<<<<<<< Updated upstream
      
      // Fire-and-forget reschedule email
      const patientEmail = profile?.email || user?.email || "";
      const patientName  = profile?.full_name || user?.email || "Patient";
=======
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358

      // Fire-and-forget reschedule email
      const patientEmail = profile?.email || user?.email || "";
      const patientName = profile?.full_name || user?.email || "Patient";
<<<<<<< HEAD
=======
>>>>>>> Stashed changes
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358
      const oldData = location.state || {};
      if (patientEmail) {
        sendRescheduledEmail({
          appointmentId,
          patientEmail,
          patientName,
          doctorName: oldData.doctorName || "Your Doctor",
          oldDate: oldData.oldDate || "—",
          oldTime: oldData.oldTime || "—",
          newDate: appointmentDate,
          newTime: appointmentTime,
        });
      }
<<<<<<< HEAD

=======
<<<<<<< Updated upstream
      
=======

>>>>>>> Stashed changes
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358
      alert("Appointment rescheduled successfully.");
      navigate("/ViewCanceling");
    } catch (err) {
      console.error("Failed to reschedule appointment:", err);
      alert(err.message || "Failed to reschedule. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }
 

  return (
    <div className="min-h-screen bg-gray-100 px-4 py-10">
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

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="max-w-md mx-auto bg-white p-8 rounded-2xl shadow-xl"
      >
        <h2 className="text-2xl font-bold mb-6 text-gray-800 text-center">
          Reschedule Your Appointment
        </h2>

        {!appointmentId && (
          <div className="mb-5 text-center text-amber-600 bg-amber-50 border border-amber-200 rounded-lg px-4 py-3 text-sm">
            No appointment selected. Please go to{" "}
            <a href="/ViewCanceling" className="underline font-medium">
              My Appointments
            </a>{" "}
            and click Reschedule.
          </div>
        )}

        <form className="space-y-5" onSubmit={handleSubmit}>
          <div>
            <label className="block text-gray-700 font-medium mb-2">
              New Appointment Date
            </label>

            <input
              type="date"
              required
              value={appointmentDate}
              min={new Date().toISOString().split("T")[0]}
              onChange={(e) => setAppointmentDate(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-gray-700 font-medium mb-2">
              New Appointment Time
            </label>

            <input
              type="time"
              required
              value={appointmentTime}
              onChange={(e) => setAppointmentTime(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="text-center">
            <button
              type="submit"
              disabled={submitting || !appointmentId}
              className="w-full bg-blue-600 text-white px-5 py-3 rounded-lg font-medium transition duration-300 hover:bg-blue-700 disabled:bg-gray-400"
            >
              {submitting ? "Rescheduling..." : "Reschedule Appointment"}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export default Reschedule;
