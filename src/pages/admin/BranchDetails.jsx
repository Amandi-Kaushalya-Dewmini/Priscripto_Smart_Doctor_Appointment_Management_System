import React from "react";
import { X, CalendarDays, Clock } from "lucide-react";

const BranchDetails = ({ branch, onClose }) => {
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
      <div className="bg-white w-[650px] p-6 rounded-3xl shadow-2xl">

        {/* HEADER */}
        <div className="flex justify-between items-center mb-5">
          <h2 className="text-2xl font-bold text-blue-900">
            {branch.name}
          </h2>

          <button onClick={onClose}>
            <X />
          </button>
        </div>

        <p className="text-gray-600 mb-4">
          {branch.location} | {branch.email}
        </p>

        {/* APPOINTMENTS */}
        <div className="bg-purple-100 p-4 rounded-xl mb-5">
          Total Appointments: {branch.appointments}
        </div>

        {/* DOCTORS */}
        <h3 className="font-bold mb-3">Doctors & Schedule</h3>

        <div className="space-y-4 max-h-[300px] overflow-auto">
          {branch.doctors.map((doc, i) => (
            <div
              key={i}
              className="bg-blue-50 p-4 rounded-2xl"
            >
              <h4 className="font-bold">{doc.name}</h4>
              <p className="text-gray-600">
                {doc.specialty}
              </p>

              <div className="flex items-center gap-2 mt-2">
                <CalendarDays size={16} />
                {doc.date}
              </div>

              <div className="flex items-center gap-2">
                <Clock size={16} />
                {doc.time}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default BranchDetails;