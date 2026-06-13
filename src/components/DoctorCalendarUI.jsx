import React, { useState, useEffect, useCallback } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Clock3,
  BadgeDollarSign,
  CalendarDays,
  Users,
} from "lucide-react";
import { formatDoctorName } from "../lib/formatters";
import { supabase } from "../lib/supabase";
import { getCurrentUser } from "../lib/auth";
import {
  getAppointmentCountsByDate,
  createAppointmentBooking,
} from "../lib/api";

// ─── helpers ────────────────────────────────────────────────────────────────

/**
 * Converts a Supabase doctor_schedules row into the shape the calendar UI
 * already expects so that zero render-layer changes are required.
 *
 * branchName is passed in separately because doctor_schedules may not have
 * a FK constraint to branches, so we fetch the branch name independently.
 *
 * Source table assumed shape:
 *   doctor_schedules { id, doctor_id, branch_id, schedule_date, start_time,
 *                      end_time, fee, max_patients, is_holiday }
 *   doctors          { full_name }   ← joined via doctors FK
 */
const rowToAppointmentEntry = (row, branchName = "") => {
  if (row.is_holiday) {
    return {
      doctor: row.doctors?.full_name ?? "",
      branch: branchName,
      holiday: true,
    };
  }

  // Format "HH:MM:SS" → "H:MM AM/PM"
  const fmt = (t) => {
    if (!t) return "";
    const [h, m] = t.split(":");
    const hour = parseInt(h, 10);
    const ampm = hour >= 12 ? "PM" : "AM";
    const h12 = hour % 12 || 12;
    return `${h12}:${m} ${ampm}`;
  };

  return {
    doctor: row.doctors?.full_name ?? "",
    branch: branchName,
    time: `${fmt(row.start_time)} - ${fmt(row.end_time)}`,
    fee: row.fee ?? row.doctors?.consultation_fee ?? 0,
    startTime: row.start_time ?? null,
    holiday: false,
    maxPatients: row.max_patients ?? 0,
    bookedPatients: 0,
  };
};

// ─── component ──────────────────────────────────────────────────────────────

/**
 * DoctorCalendarUI
 *
 * Props
 * ─────
 * doctorId  {number}  – which doctor to show (defaults to 1 so existing
 *                        usage without props still works)
 * branchId  {number}  – which branch to show (defaults to 1)
 *
 * Both props are optional for backwards-compatibility.  Pass them in to make
 * the component multi-doctor/multi-branch aware.
 */
const DoctorCalendarUI = ({ doctorId = 1, branchId = 1 }) => {
  const [currentDate, setCurrentDate] = useState(new Date());

  const [selectedDate, setSelectedDate] = useState(null);

  // Replaces the static `appointments` constant – keyed by "YYYY-MM-DD"
  const [appointments, setAppointments] = useState({});
  const [schedulesLoading, setSchedulesLoading] = useState(false);
  const [schedulesError, setSchedulesError] = useState(null);

  // Live booking counts from the appointments table (same as before)
  const [backendCounts, setBackendCounts] = useState({});
  const [booking, setBooking] = useState(false);
  const [bookError, setBookError] = useState(null);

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

  const selectedBackendBooked = selectedDate
    ? backendCounts[selectedDate] || 0
    : 0;

  const selectedBookedPatients = selectedData
    ? (selectedData.bookedPatients || 0) + selectedBackendBooked
    : 0;

  const selectedRemaining = selectedData
    ? selectedData.maxPatients - selectedBookedPatients
    : 0;

  const canBookSelected = selectedData && !selectedData.holiday && selectedRemaining > 0;

  const getBookedCount = (data, dateKey) => {
    if (!data) return 0
    return (data.bookedPatients || 0) + (backendCounts[dateKey] || 0)
  }

  // ── 1. Fetch doctor schedules from Supabase for the current month ──────────
  const loadSchedules = useCallback(async () => {
    setSchedulesLoading(true);
    setSchedulesError(null);
    setAppointments({});
    setSelectedDate(null);

    const startDate = `${year}-${String(month + 1).padStart(2, "0")}-01`;
    const endDate   = new Date(year, month + 1, 1)
      .toISOString()
      .slice(0, 10); // "YYYY-MM-DD", first day of next month (exclusive)

    try {
      // ── A. Fetch schedules + doctor name (doctors FK exists) ──────────────
      const { data: rows, error: schedErr } = await supabase
        .from("doctor_schedules")
        .select(
          `id,
           schedule_date,
           start_time,
           end_time,
           max_patients,
           is_holiday,
           fee,
           branch_id,
           doctors ( full_name, consultation_fee )`
        )
        .eq("doctor_id", doctorId)
        .eq("branch_id", branchId)
        .gte("schedule_date", startDate)
        .lt("schedule_date", endDate)
        .order("schedule_date", { ascending: true });

      if (schedErr) throw schedErr;

      // ── B. Fetch the branch name independently (no FK join needed) ────────
      // We already know branchId from the prop, so one lightweight lookup is
      // enough for the whole month instead of joining on every row.
      let branchName = "";
      const { data: branchRow, error: branchErr } = await supabase
        .from("branches")
        .select("branch_name")
        .eq("id", branchId)
        .single();

      if (!branchErr && branchRow) {
        branchName = branchRow.branch_name ?? "";
      }

      // ── C. Build the keyed map the render layer already expects ───────────
      const map = {};
      (rows ?? []).forEach((row) => {
        const dateKey = row.schedule_date
          ? row.schedule_date.split("T")[0]
          : null;
        if (dateKey) {
          map[dateKey] = rowToAppointmentEntry(row, branchName);
        }
      });
      setAppointments(map);
    } catch (err) {
      console.error("Failed to load doctor schedules:", err);
      setSchedulesError(err.message ?? "Could not load schedule.");
    } finally {
      setSchedulesLoading(false);
    }
  }, [doctorId, branchId, month, year]);

  // ── 2. Fetch live appointment (booking) counts for the same window ─────────
  //
  // Reuses the existing `getAppointmentCountsByDate` helper unchanged.
  const loadAppointmentCounts = useCallback(async () => {
    const startDate = `${year}-${String(month + 1).padStart(2, "0")}-01`;
    const nextMonthDate = new Date(year, month + 1, 1);
    const endDate = `${nextMonthDate.getFullYear()}-${String(
      nextMonthDate.getMonth() + 1
    ).padStart(2, "0")}-01`;

    try {
      const counts = await getAppointmentCountsByDate(
        startDate,
        endDate,
        doctorId,
        branchId
      );
      setBackendCounts(counts);
    } catch (error) {
      console.error("Failed to load appointment counts:", error);
      setBackendCounts({});
    }
  }, [doctorId, branchId, month, year]);

  // ── 3. Run both fetches whenever month, year, doctor, or branch changes ────
  useEffect(() => {
    loadSchedules();
    loadAppointmentCounts();
  }, [loadSchedules, loadAppointmentCounts]);

  // ── 4. Real-time subscription – refresh counts when any appointment row
  //       for this doctor is inserted / updated / deleted ────────────────────
  useEffect(() => {
    const channel = supabase
      .channel(`appointments-doctor-${doctorId}-branch-${branchId}`)
      .on(
        "postgres_changes",
        {
          event: "*", // INSERT, UPDATE, DELETE
          schema: "public",
          table: "appointments",
          filter: `doctor_id=eq.${doctorId}`,
        },
        () => {
          // Re-fetch counts so the calendar tiles stay accurate in real-time
          loadAppointmentCounts();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [doctorId, branchId, loadAppointmentCounts]);

  const handleBookAppointment = async () => {
    if (!selectedDate || !selectedData || selectedRemaining <= 0) return

    setBookError(null)
    setBooking(true)

    try {
      const { user, role, profile } = await getCurrentUser()
      if (!user) {
        throw new Error("Please log in to book an appointment.")
      }

      if (role !== "patient" || !profile) {
        throw new Error("Only patients can book appointments.")
      }

      await createAppointmentBooking({
        appointment_date: selectedDate,
        appointment_time: selectedData.startTime || null,
        doctor_id: doctorId,
        branch_id: branchId,
        patient_id: profile.id,
        reason: "Booked from calendar view",
        status: "pending",
      })

      // Optimistically update the local count so the UI reflects the change
      // immediately; the real-time subscription will also fire and reconcile.
      setBackendCounts((prev) => ({
        ...prev,
        [selectedDate]: (prev[selectedDate] || 0) + 1,
      }))

      alert("Appointment booked successfully.")
    } catch (error) {
      console.error(error)
      setBookError(error.message || "Booking failed. Please try again.")
      alert(error.message || "Booking failed. Please try again.")
    } finally {
      setBooking(false)
    }
  }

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

          {/* Loading / error state – shown inside the calendar card only.
              The overlay sits above the day grid but does NOT alter any
              existing className, layout, or spacing. */}
          {schedulesLoading && (
            <div className="flex justify-center items-center py-16 text-blue-700 font-semibold text-lg animate-pulse">
              Loading schedule…
            </div>
          )}

          {!schedulesLoading && schedulesError && (
            <div className="text-center py-10 text-red-600 font-semibold">
              {schedulesError}
            </div>
          )}

          {/* Calendar Days */}
          <div className={`grid grid-cols-7 gap-4 ${schedulesLoading ? "opacity-30 pointer-events-none" : ""}`}>
            {calendarDays.map((day, index) => {
              if (!day) {
                return <div key={index}></div>;
              }

              const dateKey = getDateKey(day);

              const data = appointments[dateKey];

              const remaining = data
                ? data.maxPatients - getBookedCount(data, dateKey)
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
                        {getBookedCount(data, dateKey)}/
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
                  {formatDoctorName(selectedData.doctor)}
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
                            {selectedData.branch || "—"}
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
                          {selectedBookedPatients}/
                          {selectedData.maxPatients}{" "}
                          Patients Booked
                        </p>

                        {/* Progress Bar */}
                        <div className="w-full h-3 bg-gray-200 rounded-full mt-2 overflow-hidden">
                          <div
                            className={`h-full ${
                              selectedBookedPatients ===
                              selectedData.maxPatients
                                ? "bg-red-500"
                                : "bg-green-500"
                            }`}
                            style={{
                              width: `${
                                (selectedBookedPatients /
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
                        selectedBookedPatients <=
                      0 ? (
                        <div className="bg-red-100 text-red-700 py-3 rounded-xl text-center font-bold">
                          Fully Booked ❌
                        </div>
                      ) : (
                        <div className="bg-green-100 text-green-700 py-3 rounded-xl text-center font-bold">
                          {selectedRemaining}{" "}
                          Slots Available
                        </div>
                      )}
                    </div>

                    {/* Button */}
                    <button
                      onClick={handleBookAppointment}
                      disabled={!canBookSelected || booking}
                      className={`w-full py-4 rounded-2xl text-lg font-semibold shadow-lg transition-all duration-300
                      ${
                        !canBookSelected
                          ? "bg-gray-400 cursor-not-allowed text-white"
                          : "bg-gradient-to-r from-blue-900 to-cyan-600 hover:scale-105 text-white"
                      }`}
                    >
                      {booking
                        ? "Booking..."
                        : !canBookSelected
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