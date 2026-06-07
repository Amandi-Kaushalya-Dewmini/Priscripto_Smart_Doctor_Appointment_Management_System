import React, { useState } from "react";
import { CalendarDays, UserCheck } from "lucide-react";
import Sidebar from "../../components/admin/Sidebar";

const AttendancePage = () => {
  const [month] = useState("May 2026");

  const attendance = [
    { name: "Dr. Sithija", present: 22, absent: 3 },
    { name: "Dr. Nisha", present: 20, absent: 5 },
    { name: "Admin Staff", present: 25, absent: 0 },
  ];

  return (
    <div>

        
      {/* SIDEBAR FIXED */}
      <div className="fixed top-0 left-0 h-screen w-64 z-50">
        <Sidebar />
      </div>

      <div className="ml-64 flex-1 p-6">
      <h1 className="text-3xl font-bold text-blue-900 flex items-center gap-2">
        <CalendarDays /> Attendance - {month}
      </h1>

      <div className="grid md:grid-cols-3 gap-6 mt-6">
        {attendance.map((user, i) => (
          <div key={i} className="bg-white p-6 rounded-2xl shadow">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <UserCheck /> {user.name}
            </h2>

            <div className="mt-4 space-y-2">
              <p className="text-green-600 font-semibold">
                Present Days: {user.present}
              </p>
              <p className="text-red-500 font-semibold">
                Absent Days: {user.absent}
              </p>
            </div>

            <div className="mt-4 h-2 bg-gray-200 rounded-full">
              <div
                className="h-2 bg-green-500 rounded-full"
                style={{
                  width: `${(user.present / 30) * 100}%`,
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
    </div>
  );
};

export default AttendancePage;