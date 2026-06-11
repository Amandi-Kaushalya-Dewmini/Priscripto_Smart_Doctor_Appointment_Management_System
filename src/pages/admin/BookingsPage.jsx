import React from "react";
import { Calendar, User, Stethoscope } from "lucide-react";
import Sidebar from "../../components/admin/Sidebar";
import { formatDoctorName } from "../../lib/formatters";

const BookingsPage = () => {
  const bookings = [
    {
      patient: "Kamal Perera",
      doctor: "Dr. Sithija",
      specialty: "Cardiologist",
      status: "Confirmed",
      date: "2026-05-27",
      time: "9AM - 10AM",
    },
    {
      patient: "Sunil Fernando",
      doctor: "Dr. Nisha",
      specialty: "Neurologist",
      status: "Pending",
      date: "2026-05-28",
      time: "11AM - 12PM",
    },
  ];

  const getStatusColor = (status) =>
    status === "Confirmed"
      ? "bg-green-500"
      : status === "Pending"
      ? "bg-yellow-400"
      : "bg-red-500";

  return (
    <div>
        
      {/* SIDEBAR FIXED */}
      <div className="fixed top-0 left-0 h-screen w-64 z-50">
        <Sidebar />
      </div>
        <div className="ml-64 flex-1 p-6">
      <h1 className="text-3xl font-bold text-blue-900 mb-6">
        Bookings Overview
      </h1>

      <div className="bg-white rounded-2xl shadow overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-blue-900 text-white">
            <tr>
              <th className="p-3">Patient</th>
              <th>Doctor</th>
              <th>Specialty</th>
              <th>Date</th>
              <th>Time</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {bookings.map((b, i) => (
              <tr key={i} className="border-b">
                <td className="p-3 flex items-center gap-2">
                  <User size={16} /> {b.patient}
                </td>
                <td>{formatDoctorName(b.doctor)}</td>
                <td className="flex items-center gap-1">
                  <Stethoscope size={16} /> {b.specialty}
                </td>
                <td>
                  <Calendar size={16} className="inline mr-1" />
                  {b.date}
                </td>
                <td>{b.time}</td>
                <td>
                  <span
                    className={`px-3 py-1 rounded-full text-white text-sm ${getStatusColor(
                      b.status
                    )}`}
                  >
                    {b.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
    </div>
  );
};

export default BookingsPage;