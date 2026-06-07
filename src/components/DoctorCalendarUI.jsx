import React, { useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Clock3,
  BadgeDollarSign,
  CalendarDays,
  Users,
} from "lucide-react";

const appointments = {
  "2026-05-26": {
    doctor: "Dr. Sithija Himantha",
    time: "9:00 AM - 2:00 PM",
    fee: 2500,
    holiday: false,
    maxPatients: 20,
    bookedPatients: 15,
  },

  "2026-05-27": {
    doctor: "Dr. Sithija Himantha",
    time: "10:00 AM - 4:00 PM",
    fee: 3000,
    holiday: false,
    maxPatients: 10,
    bookedPatients: 10,
  },

  "2026-05-28": {
    doctor: "Dr. Sithija Himantha",
    holiday: true,
  },

  "2026-05-30": {
    doctor: "Dr. Sithija Himantha",
    time: "8:00 AM - 1:00 PM",
    fee: 2200,
    holiday: false,
    maxPatients: 15,
    bookedPatients: 5,
  },
};

const DoctorCalendarUI = () => {
  const [currentDate, setCurrentDate] = useState(
    new Date(2026, 4)
  );

  const [selectedDate, setSelectedDate] = useState(null);

  const month = currentDate.getMonth();
  const year = currentDate.getFullYear();

  const firstDay = new Date(year, month, 1).getDay();

  const daysInMonth = new Date(
    year,
    month + 1,
    0
  ).getDate();

  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  const weekDays = [
    "Sun",
    "Mon",
    "Tue",
    "Wed",
    "Thu",
    "Fri",
    "Sat",
  ];

  const prevMonth = () => {
    setCurrentDate(new Date(year, month - 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1));
  };

  const generateCalendar = () => {
    const dates = [];

    for (let i = 0; i < firstDay; i++) {
      dates.push(null);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      dates.push(day);
    }

    return dates;
  };

  const calendarDays = generateCalendar();

  const getDateKey = (day) => {
    const formattedMonth = String(month + 1).padStart(
      2,
      "0"
    );

    const formattedDay = String(day).padStart(2, "0");

    return `${year}-${formattedMonth}-${formattedDay}`;
  };

  const selectedData = selectedDate
    ? appointments[selectedDate]
    : null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 via-white to-cyan-100 p-6">
      {/* Heading */}
      <div className="text-center mb-10">
        <h1 className="text-5xl font-extrabold text-blue-900 mb-3">
          Doctor Appointment Calendar
        </h1>

        <p className="text-gray-600 text-lg">
          View doctor schedules, holidays and booking
          limits
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
        {/* Calendar */}
        <div className="lg:col-span-2 bg-white rounded-3xl shadow-2xl p-6 border border-gray-100">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <button
              onClick={prevMonth}
              className="p-3 rounded-full bg-blue-100 hover:bg-blue-200 transition"
            >
              <ChevronLeft className="text-blue-900" />
            </button>

            <h2 className="text-3xl font-bold text-blue-900">
              {monthNames[month]} {year}
            </h2>

            <button
              onClick={nextMonth}
              className="p-3 rounded-full bg-blue-100 hover:bg-blue-200 transition"
            >
              <ChevronRight className="text-blue-900" />
            </button>
          </div>

          {/* Week Days */}
          <div className="grid grid-cols-7 gap-4 mb-4">
            {weekDays.map((day) => (
              <div
                key={day}
                className="text-center font-bold text-gray-600"
              >
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Days */}
          <div className="grid grid-cols-7 gap-4">
            {calendarDays.map((day, index) => {
              if (!day) {
                return <div key={index}></div>;
              }

              const dateKey = getDateKey(day);

              const data = appointments[dateKey];

              const remaining = data
                ? data.maxPatients -
                  data.bookedPatients
                : 0;

              return (
                <div
                  key={index}
                  onClick={() => setSelectedDate(dateKey)}
                  className={`
                    h-32 rounded-2xl cursor-pointer p-3 border transition-all duration-300
                    hover:scale-105 hover:shadow-xl
                    ${
                      data?.holiday
                        ? "bg-red-100 border-red-300"
                        : data
                        ? "bg-blue-50 border-blue-200"
                        : "bg-gray-50 border-gray-200"
                    }
                  `}
                >
                  <div className="flex justify-between items-start">
                    <h3 className="font-bold text-lg">
                      {day}
                    </h3>

                    {data?.holiday ? (
                      <span className="text-xs bg-red-500 text-white px-2 py-1 rounded-full">
                        Holiday
                      </span>
                    ) : data ? (
                      remaining <= 0 ? (
                        <span className="text-xs bg-red-500 text-white px-2 py-1 rounded-full">
                          FULL
                        </span>
                      ) : (
                        <span className="text-xs bg-green-500 text-white px-2 py-1 rounded-full">
                          {remaining} Left
                        </span>
                      )
                    ) : null}
                  </div>

                  {data && !data.holiday && (
                    <div className="mt-3 space-y-1">
                      <p className="text-xs text-blue-700 font-semibold">
                        Available
                      </p>

                      <p className="text-xs text-gray-600">
                        Rs. {data.fee}
                      </p>

                      <p className="text-xs text-gray-600">
                        {data.bookedPatients}/
                        {data.maxPatients} Booked
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Details Panel */}
        <div className="bg-white rounded-3xl shadow-2xl p-6 border border-gray-100 h-fit sticky top-5">
          <div className="flex items-center gap-3 mb-6">
            <CalendarDays
              className="text-blue-900"
              size={32}
            />

            <h2 className="text-2xl font-bold text-blue-900">
              Appointment Details
            </h2>
          </div>

          {!selectedDate ? (
            <div className="text-center py-20 text-gray-500">
              <p>Select a date to view details</p>
            </div>
          ) : selectedData ? (
            <div>
              {/* Selected Date */}
              <div className="mb-6">
                <h3 className="text-lg text-gray-500 mb-1">
                  Selected Date
                </h3>

                <p className="text-2xl font-bold text-blue-900">
                  {selectedDate}
                </p>
              </div>

              {/* Doctor Card */}
              <div className="bg-blue-50 rounded-2xl p-5 border border-blue-100">
                <h2 className="text-2xl font-bold text-gray-800 mb-5">
                  {selectedData.doctor}
                </h2>

                {selectedData.holiday ? (
                  <div className="bg-red-100 text-red-700 font-bold text-center py-5 rounded-xl text-xl">
                    HOLIDAY ❌
                  </div>
                ) : (
                  <>

                  {/*branches*/}
                  <div className="mb-5">
                        <h3 className="text-gray-500 text-sm">
                            Branch
                        </h3>

                        <p className="font-semibold text-lg">
                            Colombo
                        </p>
                    </div>
                    {/* Time */}
                    <div className="flex items-center gap-3 mb-5">
                      <Clock3 className="text-green-600" />

                      <div>
                        <p className="text-gray-500 text-sm">
                          Time
                        </p>

                        <p className="font-semibold text-lg">
                          {selectedData.time}
                        </p>
                      </div>
                    </div>

                    {/* Fee */}
                    <div className="flex items-center gap-3 mb-5">
                      <BadgeDollarSign className="text-yellow-600" />

                      <div>
                        <p className="text-gray-500 text-sm">
                          Fee
                        </p>

                        <p className="font-semibold text-lg">
                          Rs. {selectedData.fee}
                        </p>
                      </div>
                    </div>

                    {/* Booking Count */}
                    <div className="flex items-center gap-3 mb-5">
                      <Users className="text-blue-700" />

                      <div className="w-full">
                        <p className="text-gray-500 text-sm">
                          Booking Status
                        </p>

                        <p className="font-semibold">
                          {
                            selectedData.bookedPatients
                          }
                          /
                          {
                            selectedData.maxPatients
                          }{" "}
                          Patients Booked
                        </p>

                        {/* Progress Bar */}
                        <div className="w-full h-3 bg-gray-200 rounded-full mt-2 overflow-hidden">
                          <div
                            className={`h-full ${
                              selectedData.bookedPatients ===
                              selectedData.maxPatients
                                ? "bg-red-500"
                                : "bg-green-500"
                            }`}
                            style={{
                              width: `${
                                (selectedData.bookedPatients /
                                  selectedData.maxPatients) *
                                100
                              }%`,
                            }}
                          ></div>
                        </div>
                      </div>
                    </div>

                    {/* Remaining Slots */}
                    <div className="mb-8">
                      {selectedData.maxPatients -
                        selectedData.bookedPatients <=
                      0 ? (
                        <div className="bg-red-100 text-red-700 py-3 rounded-xl text-center font-bold">
                          Fully Booked ❌
                        </div>
                      ) : (
                        <div className="bg-green-100 text-green-700 py-3 rounded-xl text-center font-bold">
                          {selectedData.maxPatients -
                            selectedData.bookedPatients}{" "}
                          Slots Available
                        </div>
                      )}
                    </div>

                    {/* Button */}
                    <button
                      disabled={
                        selectedData.maxPatients -
                          selectedData.bookedPatients <=
                        0
                      }
                      className={`w-full py-4 rounded-2xl text-lg font-semibold shadow-lg transition-all duration-300
                      ${
                        selectedData.maxPatients -
                          selectedData.bookedPatients <=
                        0
                          ? "bg-gray-400 cursor-not-allowed text-white"
                          : "bg-gradient-to-r from-blue-900 to-cyan-600 hover:scale-105 text-white"
                      }`}
                    >
                      {selectedData.maxPatients -
                        selectedData.bookedPatients <=
                      0
                        ? "Fully Booked"
                        : "Book Appointment"}
                    </button>
                  </>
                )}
              </div>
            </div>
          ) : (
            <div className="text-center py-20 text-gray-500">
              <p>No doctor available on this date</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DoctorCalendarUI;