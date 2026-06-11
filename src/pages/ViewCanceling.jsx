import React, { useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { formatDoctorName } from "../lib/formatters";

const appointmentsData = [
  {
    id: 1,
    doctor: "Dr. John Doe",
    specialty: "Cardiologist",
    date: "2026-05-20",
    time: "10:00 AM",
    status: "Upcoming",
  },
  {
    id: 2,
    doctor: "Dr. Sarah Smith",
    specialty: "Dermatologist",
    date: "2026-05-25",
    time: "02:30 PM",
    status: "Upcoming",
  },
];

const MyAppointment = () => {
  const [appointments, setAppointments] = useState(appointmentsData);

  // Cancel Appointment
  const handleCancel = (id) => {
    const updatedAppointments = appointments.map((appointment) =>
      appointment.id === id
        ? { ...appointment, status: "Cancelled" }
        : appointment
    );

    setAppointments(updatedAppointments);
  };

  // Reschedule Appointment
  const handleReschedule = (id) => {
    const newDate = prompt("Enter new appointment date:");
    const newTime = prompt("Enter new appointment time:");

    if (newDate && newTime) {
      const updatedAppointments = appointments.map((appointment) =>
        appointment.id === id
          ? {
              ...appointment,
              date: newDate,
              time: newTime,
              status: "Rescheduled",
            }
          : appointment
      );

      setAppointments(updatedAppointments);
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

      {/* Appointment Cards */}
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
                className="bg-red-500 text-white px-5 py-2 rounded-lg hover:bg-red-700 transition duration-300"
              >
                Cancel
              </button>

            <Link to="/Reschedule">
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
    </div>
  );
};

export default MyAppointment;