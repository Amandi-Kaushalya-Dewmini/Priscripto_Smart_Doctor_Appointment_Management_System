import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useSearchParams, useNavigate, useParams, Link, Outlet } from "react-router-dom";
import {
  ChevronLeft,
  ChevronRight,
  Clock3,
  BadgeDollarSign,
  CalendarDays,
  Users,
  X,
  Filter,
  Stethoscope,
  AlertCircle,
  CheckCircle2,
  XCircle,
  CalendarX2,
} from "lucide-react";
import { formatDoctorName } from "../lib/formatters";
import { supabase } from "../lib/supabase";
import { getCurrentUser } from "../lib/auth";
import { createAppointmentBooking } from "../lib/api";

// ─── Date helpers ────────────────────────────────────────────────────────────
/** Returns today as YYYY-MM-DD using LOCAL time (no UTC shift). */
const getTodayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
/** Returns today + N days as YYYY-MM-DD using LOCAL time. */
const getFutureDateStr = (daysAhead) => {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
/** Formats a YYYY-MM-DD string as "Weekday, Month Day, Year" — no UTC shift. */
const formatDateDisplay = (dateStr) => {
  if (!dateStr) return "";
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-IN", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};
/** Formats "HH:MM:SS" → "H:MM AM/PM". */
const fmtTime = (t) => {
  if (!t) return "—";
  const [h, m] = t.split(":");
  const hour = parseInt(h, 10);
  const ampm = hour >= 12 ? "PM" : "AM";
  const h12 = hour % 12 || 12;
  return `${h12}:${m} ${ampm}`;
};
const WEEKDAY_NAMES = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];


const normalizeDayOfWeek = (value) => {
  if (value == null || value === "") return "";
  const trimmed = String(value).trim().toLowerCase();

  if (/^\d+$/.test(trimmed)) {
    const idx = parseInt(trimmed, 10) % 7;
    return WEEKDAY_NAMES[idx]?.slice(0, 3) ?? "";
  }

  const byPrefix = WEEKDAY_NAMES.find(
    (name) => name.startsWith(trimmed) || trimmed.startsWith(name.slice(0, 3))
  );
  return byPrefix ? byPrefix.slice(0, 3) : trimmed.slice(0, 3);
};

const getWeekdayKey = (year, monthIndex, dayOfMonth) =>
  WEEKDAY_NAMES[new Date(year, monthIndex, dayOfMonth).getDay()].slice(0, 3);

/**
 * Converts a Supabase `schedule` row into the shape the calendar UI expects.
 *
 * Database table (see smart_doctor_drop_recreate.sql):
 *   schedule { id, doctor_id, branch_id, day_of_week, start_time, end_time,
 *              max_patient, current_booking, is_available }
 *   doctors  { full_name, consultation_fee }
 */
const rowToScheduleEntry = (row, branchName = "") => {
  if (row.is_available === false) {
    return { doctor: row.doctors?.full_name ?? "", branch: branchName, holiday: true };
  }



  return {
    doctor: row.doctors?.full_name ?? "",
    branch: branchName,
    time: `${fmtTime(row.start_time)} – ${fmtTime(row.end_time)}`,
    fee: row.doctors?.consultation_fee ?? 0,
    startTime: row.start_time ?? null,
    scheduleId: row.id ?? null,
    holiday: false,
    maxPatients: row.max_patient ?? 0,
    bookedPatients: 0,
  };
};

// ─── Status badge helpers ─────────────────────────────────────────────────────────────────────────────────────────────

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
const STATUS_DOT = {
  confirmed: "bg-blue-900",
  pending: "bg-blue-500",
  completed: "bg-green-600",
  cancelled: "bg-red-500",
  rescheduled: "bg-orange-500",
};

const STATUS_BADGE = {
  confirmed: "bg-blue-900 text-white",
  pending: "bg-blue-100 text-blue-700",
  completed: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-700",
  rescheduled: "bg-orange-100 text-orange-700",
};

// ─── Component ────────────────────────────────────────────────────────────────
const DoctorCalendarUI = ({ doctorId: propDoctorId = 1, branchId: propBranchId = 1 }) => {
  // ── URL params ──────────────────────────────────────────────────────────────
  const [searchParams] = useSearchParams();
  const urlDoctorId = searchParams.get("doctorId") ? parseInt(searchParams.get("doctorId"), 10) : null;
  const urlBranchId = searchParams.get("branchId") ? parseInt(searchParams.get("branchId"), 10) : null;

  // ── Auth / role ─────────────────────────────────────────────────────────────
  const [currentRole, setCurrentRole] = useState(null);  // "patient"|"doctor"|"admin"|null
  const [loggedDoctorId, setLoggedDoctorId] = useState(null);  // only set when role === "doctor"
  const [roleLoading, setRoleLoading] = useState(true);

  useEffect(() => {
    getCurrentUser().then(({ role, profile }) => {
      setCurrentRole(role ?? null);
      if (role === "doctor" && profile?.id) setLoggedDoctorId(profile.id);
      setRoleLoading(false);
    });
  }, []);

  // ── Active doctor / branch selection ────────────────────────────────────────
  //   Doctor role → always locked to their own ID.
  //   Admin / Patient / Guest → uses URL param > prop default, and can change via dropdown.
  const [selectedDocId, setSelectedDocId] = useState(urlDoctorId ?? propDoctorId);
  const [selectedBranchId, setSelectedBranchId] = useState(urlBranchId ?? propBranchId);

  // When auth resolves, lock doctor role to their own ID
  useEffect(() => {
    if (currentRole === "doctor" && loggedDoctorId) {
      setSelectedDocId(loggedDoctorId);
    }
  }, [currentRole, loggedDoctorId]);

  const activeDoctorId = selectedDocId;
  const activeBranchId = selectedBranchId;
  const canChangeDoctor = currentRole !== "doctor"; // admin / patient / guest can switch

<<<<<<< HEAD
=======
<<<<<<< Updated upstream
=======
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358
  // ── URL synchronization ──────────────────────────────────────────────────────
  useEffect(() => {
    if (urlDoctorId !== null) setSelectedDocId(urlDoctorId);
  }, [urlDoctorId]);

  useEffect(() => {
    if (urlBranchId !== null) setSelectedBranchId(urlBranchId);
  }, [urlBranchId]);

  // Selected time slot for booking
  const [selectedTimeSlot, setSelectedTimeSlot] = useState("");

<<<<<<< HEAD
=======
>>>>>>> Stashed changes
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358
  // ── Doctors list for dropdown ────────────────────────────────────────────────
  const [doctorsList, setDoctorsList] = useState([]);
  const [doctorName, setDoctorName] = useState("Doctor");

  useEffect(() => {
    supabase.from("doctors").select("id, full_name").then(({ data }) => {
      if (data) setDoctorsList(data);
    });
  }, []);

  useEffect(() => {
    if (!activeDoctorId) return;
<<<<<<< HEAD
    supabase.from("doctors").select("full_name").eq("id", activeDoctorId).maybeSingle().then(({ data }) => {
=======
<<<<<<< Updated upstream
    supabase.from("doctors").select("full_name").eq("id", activeDoctorId).single().then(({ data }) => {
=======
    supabase.from("doctors").select("full_name").eq("id", activeDoctorId).maybeSingle().then(({ data }) => {
>>>>>>> Stashed changes
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358
      if (data) setDoctorName(data.full_name);
    });
  }, [activeDoctorId]);

<<<<<<< HEAD
=======
<<<<<<< Updated upstream
=======
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358
  // ── Branches list for dropdown ───────────────────────────────────────────────
  const [branchesList, setBranchesList] = useState([]);

  useEffect(() => {
    supabase.from("branches").select("id, branch_name").then(({ data }) => {
      if (data) setBranchesList(data);
    });
  }, []);

<<<<<<< HEAD
=======
>>>>>>> Stashed changes
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358
  // ── Calendar navigation ──────────────────────────────────────────────────────
  const [currentDate, setCurrentDate] = useState(new Date());
  const month = currentDate.getMonth();
  const year = currentDate.getFullYear();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const prevMonth = () => setCurrentDate(new Date(year, month - 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1));
  const getDateKey = (day) =>
    `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  const generateCalendar = () => {
    const dates = [];
    for (let i = 0; i < firstDay; i++) dates.push(null);
    for (let d = 1; d <= daysInMonth; d++) dates.push(d);

    return dates;
  };

  const calendarDays = generateCalendar();

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
  ];
  const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];


  // ── Date range filters ───────────────────────────────────────────────────────
  const [showPastDates, setShowPastDates] = useState(false);
  const [filterNext2Weeks, setFilterNext2Weeks] = useState(false);

  const todayStr = getTodayStr();
  const twoWeeksStr = getFutureDateStr(14);
  const isDateDisabled = (dateKey) => {
<<<<<<< HEAD
    if (!scheduleMap[dateKey]) return true;
=======
<<<<<<< Updated upstream
=======
    if (!scheduleMap[dateKey]) return true;
>>>>>>> Stashed changes
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358
    if (filterNext2Weeks && (dateKey < todayStr || dateKey > twoWeeksStr)) return true;
    if (!showPastDates && dateKey < todayStr) return true;
    return false;
  };

  // ── Schedule data (weekly availability mapped onto calendar dates) ────────────
  const [scheduleMap, setScheduleMap] = useState({});    // { YYYY-MM-DD: scheduleEntry }
  const [schedulesLoading, setSchedulesLoading] = useState(false);
  const [schedulesError, setSchedulesError] = useState(null);


  const loadSchedules = useCallback(async () => {
    if (!activeDoctorId) return;
    setSchedulesLoading(true);
    setSchedulesError(null);
<<<<<<< HEAD

    try {
      const { data: rows, error: schedErr } = await supabase
        .from("doctor_schedules")
        .select(`
          *,
          doctors(*),
          branches(*)
        `)
        .eq("doctor_id", activeDoctorId)
        .eq("branch_id", activeBranchId)
        .eq("is_active", true)
        .eq("is_holiday", false);

      if (schedErr) throw schedErr;

=======
<<<<<<< Updated upstream


    try {
      const { data: rows, error: schedErr } = await supabase
        .from("schedule")
        .select(`id, day_of_week, start_time, end_time, max_patient,
           current_booking, is_available, branch_id,
        doctors ( full_name, consultation_fee )`)
        .eq("doctor_id", activeDoctorId)
        .eq("branch_id", activeBranchId)

        .order("day_of_week", { ascending: true });

      if (schedErr) throw schedErr;

      let branchName = "";
      const { data: branchRow } = await supabase
        .from("branches").select("branch_name").eq("id", activeBranchId).single();
      if (branchRow) branchName = branchRow.branch_name ?? "";

      const byWeekday = (rows ?? []).reduce((acc, row) => {
        const key = normalizeDayOfWeek(row.day_of_week);
        if (key) acc[key] = row;
        return acc;
      }, {});
=======

    try {
      const { data: rows, error: schedErr } = await supabase
        .from("doctor_schedules")
        .select(`
          *,
          doctors(*),
          branches(*)
        `)
        .eq("doctor_id", activeDoctorId)
        .eq("branch_id", activeBranchId)
        .eq("is_active", true)
        .eq("is_holiday", false);

      if (schedErr) throw schedErr;

>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358
      if (!rows || rows.length === 0) {
        setSchedulesError("No available schedules.");
        setScheduleMap({});
        return;
      }
<<<<<<< HEAD
=======
>>>>>>> Stashed changes
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358

      const map = {};
      for (let day = 1; day <= daysInMonth; day++) {
        const dateKey = getDateKey(day);
<<<<<<< HEAD
=======
<<<<<<< Updated upstream
        const weekdayKey = getWeekdayKey(year, month, day);
        const row = byWeekday[weekdayKey];
        if (row) map[dateKey] = rowToScheduleEntry(row, branchName);
=======
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358
        const weekdayNum = new Date(year, month, day).getDay();

        // 1. Look for a schedule with available_date === dateKey
        let matchingSched = rows.find(r => r.available_date === dateKey);

        // 2. If not found, look for a recurring schedule with day_of_week === weekdayNum and available_date === null
        if (!matchingSched) {
          matchingSched = rows.find(r => r.available_date === null && r.day_of_week === weekdayNum);
<<<<<<< HEAD
        }

        if (matchingSched) {
          map[dateKey] = {
            doctor: matchingSched.doctors?.full_name || "",
            branch: matchingSched.branches?.branch_name || "",
            time: `${fmtTime(matchingSched.start_time)} – ${fmtTime(matchingSched.end_time)}`,
            fee: matchingSched.fee || 0,
            startTime: matchingSched.start_time || null,
            endTime: matchingSched.end_time || null,
            slotDuration: matchingSched.slot_duration || 30,
            scheduleId: matchingSched.id || null,
            holiday: matchingSched.is_holiday || false,
            maxPatients: matchingSched.max_patients || 0,
            bookedPatients: 0,
          };
=======
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358
        }

        if (matchingSched) {
          map[dateKey] = {
            doctor: matchingSched.doctors?.full_name || "",
            branch: matchingSched.branches?.branch_name || "",
            time: `${fmtTime(matchingSched.start_time)} – ${fmtTime(matchingSched.end_time)}`,
            fee: matchingSched.fee || 0,
            startTime: matchingSched.start_time || null,
            endTime: matchingSched.end_time || null,
            slotDuration: matchingSched.slot_duration || 30,
            scheduleId: matchingSched.id || null,
            holiday: matchingSched.is_holiday || false,
            maxPatients: matchingSched.max_patients || 0,
            bookedPatients: 0,
          };
        }
>>>>>>> Stashed changes
      }

      setScheduleMap(map);
    } catch (err) {
      console.error("Failed to load doctor schedules:", err);
      setSchedulesError(err.message ?? "Could not load schedule.");
    } finally {
      setScheduleMap(prev => Object.keys(prev).length === 0 ? {} : prev);
      setSchedulesLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeDoctorId, activeBranchId, month, year, daysInMonth]);

  // ── Full appointments list (YYYY-MM-DD → Appointment[]) ─────────────────────
  const [apptsByDate, setApptsByDate] = useState({});  // Map<dateKey, Appointment[]>
  const loadAppointmentsList = useCallback(async () => {
    if (!activeDoctorId) return;
    const startDate = `${year}-${String(month + 1).padStart(2, "0")}-01`;
    const endObj = new Date(year, month + 1, 1);
    const endDate = `${endObj.getFullYear()}-${String(endObj.getMonth() + 1).padStart(2, "0")}-01`;

    try {
      const { data: rows, error } = await supabase
        .from("appointments")
        .select(`id, appointment_date, appointment_time, status, reason, token_number,
                 patient:patient_id ( id, full_name, phone )`)
        .eq("doctor_id", activeDoctorId)
        .eq("branch_id", activeBranchId)
        .gte("appointment_date", startDate)
        .lt("appointment_date", endDate)
        .order("appointment_time", { ascending: true });
      if (error) throw error;
      const map = {};
      (rows ?? []).forEach((row) => {
        // appointment_date comes as "YYYY-MM-DD" string — no Date parsing needed!
        const dateKey = row.appointment_date;
        if (!dateKey) return;
        if (!map[dateKey]) map[dateKey] = [];
        map[dateKey].push({
          id: row.id,
          patientName: row.patient?.full_name ?? "Unknown Patient",
          phone: row.patient?.phone ?? "",
          time: fmtTime(row.appointment_time),
          rawTime: row.appointment_time,
          status: row.status ?? "pending",
          reason: row.reason ?? "",
          tokenNumber: row.token_number ?? "—",
        });
      });
      setApptsByDate(map);
    } catch (err) {
      console.error("Failed to load appointments list:", err);
    }
  }, [activeDoctorId, activeBranchId, month, year]);

  // ── Trigger fetches ──────────────────────────────────
  useEffect(() => {
    if (roleLoading) return;
    loadSchedules();
    loadAppointmentsList();
  }, [loadSchedules, loadAppointmentsList, roleLoading]);

  // ── Real-time subscription ───────────────────────────────────────────────────
  useEffect(() => {
    if (!activeDoctorId) return;
    const channel = supabase
      .channel(`cal-doctor-${activeDoctorId}-branch-${activeBranchId}`)
      .on("postgres_changes", {
        event: "*",
        schema: "public",
        table: "appointments",
        filter: `doctor_id=eq.${activeDoctorId}`,
      }, () => {
        loadAppointmentsList();
      })
      .subscribe();
    return () => supabase.removeChannel(channel);
  }, [activeDoctorId, activeBranchId, loadAppointmentsList]);

  // ── Selected date & modal ────────────────────────────────────────────────────
  const [selectedDate, setSelectedDate] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleDayClick = (dateKey) => {
    if (isDateDisabled(dateKey)) return;
    setSelectedDate(dateKey);
    setIsModalOpen(true);
  };

  // ── Per-date computed values ─────────────────────────────────────────────────
  const getAppts = (dateKey) => apptsByDate[dateKey] ?? [];
  const getBookedCount = (dateKey) =>
    getAppts(dateKey).filter((a) => a.status !== "cancelled").length;

  const isCancellationDay = (dateKey) => {
    const appts = getAppts(dateKey);
    return appts.length > 0 && appts.every((a) => a.status === "cancelled");
  };
  /** Determine the CELL colour class based on availability + bookings. */
  const getCellClass = (dateKey, schedEntry) => {
    if (isDateDisabled(dateKey))
      return "bg-gray-100 border-gray-200 text-gray-300 cursor-not-allowed opacity-60";
    if (!schedEntry)
      return "bg-gray-50 border-gray-200 text-gray-400 cursor-not-allowed";
    if (schedEntry.holiday)
      return "bg-gray-200 border-gray-300 text-gray-500 cursor-not-allowed";
    if (isCancellationDay(dateKey))
      return "bg-red-50 border-red-300 text-red-700 cursor-pointer hover:shadow-lg";
    const booked = getBookedCount(dateKey);
    const remaining = schedEntry.maxPatients - booked;
    const appts = getAppts(dateKey);
    const hasConfirmed = appts.some((a) => a.status === "confirmed");
    if (remaining <= 0) {
      return hasConfirmed
        ? "bg-blue-900 border-blue-950 text-white cursor-pointer hover:shadow-lg"
        : "bg-blue-600 border-blue-700 text-white cursor-pointer hover:shadow-lg";
    }
    return "bg-emerald-50 border-emerald-300 text-emerald-900 cursor-pointer hover:scale-105 hover:shadow-xl";
  };
  // ── Selected date info ───────────────────────────────────────────────────────
  const selectedSchedule = selectedDate ? scheduleMap[selectedDate] : null;
  const selectedAppts = selectedDate ? getAppts(selectedDate) : [];
  const selectedValidAppts = selectedAppts.filter((a) => a.status !== "cancelled");
  const selectedBookedCount = selectedDate ? getBookedCount(selectedDate) : 0;
  const selectedRemaining = selectedSchedule
    ? Math.max(0, selectedSchedule.maxPatients - selectedBookedCount)
    : 0;
  const isPastDate = selectedDate && selectedDate < todayStr;
  const isSelectedCancelDay = selectedDate && isCancellationDay(selectedDate);
<<<<<<< HEAD
=======
<<<<<<< Updated upstream
=======
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358
  // ── Available Slots Generation ──────────────────────────────────────────────
  const availableSlots = useMemo(() => {
    if (!selectedDate || !selectedSchedule) return [];

    const dur = parseInt(selectedSchedule.slotDuration, 10);
    if (!selectedSchedule.startTime || !selectedSchedule.endTime || !dur || dur <= 0) return [];

    const [startH, startM] = selectedSchedule.startTime.split(':').map(Number);
    const [endH, endM] = selectedSchedule.endTime.split(':').map(Number);

    const startMins = startH * 60 + startM;
    const endMins   = endH   * 60 + endM;

    const slots = [];
    for (let m = startMins; m + dur <= endMins; m += dur) {
      const startHH = String(Math.floor(m / 60)).padStart(2, '0');
      const startMM = String(m % 60).padStart(2, '0');
      const endHH = String(Math.floor((m + dur) / 60)).padStart(2, '0');
      const endMM = String((m + dur) % 60).padStart(2, '0');

      slots.push({
        doctor_id: activeDoctorId,
        doctor_name: doctorName,
        branch_id: activeBranchId,
        branch_name: selectedSchedule.branch,
        date: selectedDate,
        start_time: `${startHH}:${startMM}`,
        end_time: `${endHH}:${endMM}`,
        fee: selectedSchedule.fee,
      });
    }

    // Remove booked appointments (status !== "cancelled")
    const dayAppts = getAppts(selectedDate);
    const activeAppts = dayAppts.filter(a => a.status !== "cancelled");

    const unbooked = slots.filter(slot => {
      return !activeAppts.some(appt => {
        const apptTime = (appt.rawTime || '').slice(0, 5);
        return apptTime === slot.start_time;
      });
    });

    // Sort ascending by time
    unbooked.sort((a, b) => a.start_time.localeCompare(b.start_time));

    return unbooked;
  }, [selectedDate, selectedSchedule, activeDoctorId, doctorName, activeBranchId, apptsByDate]);

  useEffect(() => {
    if (availableSlots.length > 0) {
      setSelectedTimeSlot(availableSlots[0].start_time);
    } else {
      setSelectedTimeSlot("");
    }
  }, [availableSlots]);

<<<<<<< HEAD
=======
>>>>>>> Stashed changes
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358
  const canBook = selectedSchedule &&
    !selectedSchedule.holiday &&
    !isSelectedCancelDay &&
    !isPastDate &&
<<<<<<< HEAD
=======
<<<<<<< Updated upstream
    selectedRemaining > 0;
=======
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358
    selectedRemaining > 0 &&
    availableSlots.length > 0 &&
    selectedTimeSlot !== "";

<<<<<<< HEAD
=======
>>>>>>> Stashed changes
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358
  // ── Book appointment ─────────────────────────────────────────────────────────
  const [booking, setBooking] = useState(false);
  const [bookError, setBookError] = useState(null);
  const handleBookAppointment = async () => {
    if (!canBook || !selectedDate) return;
    setBookError(null);
    setBooking(true);
    try {
      const { user, role, profile } = await getCurrentUser();
      if (!user) throw new Error("Please log in to book an appointment.");
      if (role !== "patient" || !profile) throw new Error("Only patients can book appointments.");
<<<<<<< HEAD

      await createAppointmentBooking({
        appointment_date: selectedDate,
        appointment_time: selectedTimeSlot || selectedSchedule.startTime || null,
=======
<<<<<<< Updated upstream


      await createAppointmentBooking({
        appointment_date: selectedDate,
        appointment_time: selectedSchedule.startTime || null,
=======

      await createAppointmentBooking({
        appointment_date: selectedDate,
        appointment_time: selectedTimeSlot || selectedSchedule.startTime || null,
>>>>>>> Stashed changes
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358
        doctor_id: activeDoctorId,
        branch_id: activeBranchId,
        schedule_id: selectedSchedule.scheduleId || null,
        patient_id: profile.id,
        reason: "Booked from calendar view",
        status: "pending",
      });

      // Reload list so the new booking appears immediately
      await loadAppointmentsList();
      alert("Appointment booked successfully!");
    } catch (err) {
      console.error(err);
      setBookError(err.message ?? "Booking failed. Please try again.");
      alert(err.message ?? "Booking failed. Please try again.");
    } finally {
      setBooking(false);
    }
  };

  // ─────────────────────────────────────────────────────────────────────────────
  // RENDER
  // ─────────────────────────────────────────────────────────────────────────────


  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50 p-4 md:p-6">
      {/* ── Page heading ── */}
      <div className="text-center mb-8">
        <h1 className="text-4xl md:text-5xl font-extrabold text-blue-900 mb-2">
          Doctor Appointment Calendar
        </h1>
        <p className="text-gray-500 text-base md:text-lg">
          {currentRole === "doctor"
            ? `Viewing your schedule — ${formatDoctorName(doctorName)}`
            : "View doctor schedules, availability and booking status"}
        </p>
      </div>

      {/* ── Filter bar ── */}
      <div className="max-w-7xl mx-auto mb-6 bg-white rounded-2xl shadow-md border border-gray-100 px-5 py-4 flex flex-wrap gap-4 items-center justify-between">
<<<<<<< HEAD
=======
<<<<<<< Updated upstream
        {/* Doctor selector (hidden when role === doctor) */}
        {canChangeDoctor && (
          <div className="flex items-center gap-2">
            <Stethoscope size={18} className="text-blue-600 shrink-0" />
            <span className="text-sm font-semibold text-gray-500 whitespace-nowrap">Doctor:</span>
            <select
              value={activeDoctorId}
              onChange={(e) => setSelectedDocId(parseInt(e.target.value, 10))}
              className="text-sm border border-gray-200 rounded-xl px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-blue-300 font-semibold text-gray-700 cursor-pointer min-w-[160px]"
            >
              {doctorsList.map((d) => (
                <option key={d.id} value={d.id}>
                  {formatDoctorName(d.full_name)}
                </option>
              ))}
            </select>
          </div>
        )}
=======
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358
        <div className="flex items-center gap-4 flex-wrap">
          {/* Doctor selector (hidden when role === doctor) */}
          {canChangeDoctor && (
            <div className="flex items-center gap-2">
              <Stethoscope size={18} className="text-blue-600 shrink-0" />
              <span className="text-sm font-semibold text-gray-500 whitespace-nowrap">Doctor:</span>
              <select
                value={activeDoctorId}
                onChange={(e) => setSelectedDocId(parseInt(e.target.value, 10))}
                className="text-sm border border-gray-200 rounded-xl px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-blue-300 font-semibold text-gray-700 cursor-pointer min-w-[160px]"
              >
                {doctorsList.map((d) => (
                  <option key={d.id} value={d.id}>
                    {formatDoctorName(d.full_name)}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Branch selector (hidden when role === doctor) */}
          {canChangeDoctor && (
            <div className="flex items-center gap-2">
              <Filter size={18} className="text-blue-600 shrink-0" />
              <span className="text-sm font-semibold text-gray-500 whitespace-nowrap">Branch:</span>
              <select
                value={activeBranchId}
                onChange={(e) => setSelectedBranchId(parseInt(e.target.value, 10))}
                className="text-sm border border-gray-200 rounded-xl px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-blue-300 font-semibold text-gray-700 cursor-pointer min-w-[160px]"
              >
                {branchesList.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.branch_name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
<<<<<<< HEAD
=======
>>>>>>> Stashed changes
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358
        {/* Date range toggles */}
        <div className="flex items-center gap-3 flex-wrap">
          <Filter size={16} className="text-gray-400" />
          <button
            onClick={() => { setFilterNext2Weeks(!filterNext2Weeks); if (!filterNext2Weeks) setShowPastDates(false); }}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all duration-300 ${filterNext2Weeks
                ? "bg-blue-600 text-white shadow-md"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
          >
            📅 Next 2 Weeks Only
          </button>
          <button
            onClick={() => setShowPastDates(!showPastDates)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all duration-300 ${showPastDates
                ? "bg-blue-600 text-white shadow-md"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
          >
            🕓 Show Past Dates
          </button>
        </div>
        {/* Colour legend */}
        <div className="flex items-center gap-3 flex-wrap text-xs text-gray-500 font-medium">
          {[
            { color: "bg-emerald-400", label: "Available" },
            { color: "bg-blue-500", label: "Booked" },
            { color: "bg-blue-900", label: "Confirmed" },
            { color: "bg-red-400", label: "Cancelled" },
            { color: "bg-gray-300", label: "Holiday" },
          ].map(({ color, label }) => (
            <span key={label} className="flex items-center gap-1">
              <span className={`inline-block w-3 h-3 rounded-full ${color}`} />
              {label}
            </span>
          ))}
        </div>
      </div>
      {/* ── Main grid ── */}
      <div className="grid lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
        {/* ── Calendar card ── */}
        <div className="lg:col-span-2 bg-white rounded-3xl shadow-2xl p-5 md:p-6 border border-gray-100">
          {/* Month navigation */}
          <div className="flex items-center justify-between mb-6">
            <button
              onClick={prevMonth}
              className="p-3 rounded-full bg-blue-100 hover:bg-blue-200 transition cursor-pointer"
            >
              <ChevronLeft className="text-blue-900" />
            </button>

            <h2 className="text-2xl md:text-3xl font-bold text-blue-900">
              {monthNames[month]} {year}
            </h2>

            <button
              onClick={nextMonth}
              className="p-3 rounded-full bg-blue-100 hover:bg-blue-200 transition cursor-pointer"
            >
              <ChevronRight className="text-blue-900" />
            </button>
          </div>

          {/* Weekday headers */}
          <div className="grid grid-cols-7 gap-2 mb-3">
            {weekDays.map((d) => (
              <div key={d} className="text-center text-xs md:text-sm font-bold text-gray-500">{d}</div>
            ))}
          </div>


          {/* Loading overlay */}
          {schedulesLoading && (
            <div className="flex justify-center items-center py-16 text-blue-700 font-semibold text-lg animate-pulse">
              Loading schedule…
            </div>
          )}

          {!schedulesLoading && schedulesError && (
            <div className="text-center py-10 text-red-500 font-semibold flex items-center justify-center gap-2">
              <AlertCircle size={18} /> {schedulesError}
            </div>
          )}

          {/* Day grid */}
          <div className={`grid grid-cols-7 gap-2 ${schedulesLoading ? "opacity-30 pointer-events-none" : ""}`}>
            {calendarDays.map((day, index) => {
              if (!day) return <div key={index} />;

              const dateKey = getDateKey(day);
              const schedEntry = scheduleMap[dateKey];
              const dayAppts = getAppts(dateKey);
              const booked = getBookedCount(dateKey);
              const remaining = schedEntry ? Math.max(0, schedEntry.maxPatients - booked) : 0;
              const disabled = isDateDisabled(dateKey);
              const isToday = dateKey === todayStr;
              const cellClass = getCellClass(dateKey, schedEntry);

              return (
                <div
                  key={index}
                  onClick={() => !disabled && handleDayClick(dateKey)}
                  className={`h-28 md:h-32 rounded-2xl p-2 md:p-3 border-2 transition-all duration-300 relative
                    ${cellClass}
                    ${isToday ? "ring-2 ring-amber-400 ring-offset-1" : ""}
                    ${selectedDate === dateKey ? "ring-2 ring-blue-500 ring-offset-1" : ""}
                  `}
                >
                  {/* Day number */}
                  <div className="flex justify-between items-start">
                    <span className={`font-bold text-sm md:text-base ${isToday ? "text-amber-600" : ""}`}>
                      {day}
                    </span>


                    {/* Status badge (top-right) */}
                    {!disabled && schedEntry?.holiday && (
                      <span className="text-[9px] md:text-[10px] bg-gray-500 text-white px-1.5 py-0.5 rounded-full font-bold">
                        Holiday
                      </span>
                    )}
                    {!disabled && !schedEntry?.holiday && isCancellationDay(dateKey) && (
                      <span className="text-[9px] md:text-[10px] bg-red-600 text-white px-1.5 py-0.5 rounded-full font-bold">
                        Cancelled
                      </span>
                    )}
                    {!disabled && schedEntry && !schedEntry.holiday && !isCancellationDay(dateKey) && remaining <= 0 && (
                      <span className="text-[9px] md:text-[10px] bg-white/30 text-current px-1.5 py-0.5 rounded-full font-bold">
                        FULL
                      </span>
                    )}
                    {!disabled && schedEntry && !schedEntry.holiday && !isCancellationDay(dateKey) && remaining > 0 && (
                      <span className="text-[9px] md:text-[10px] bg-white/50 text-emerald-900 px-1.5 py-0.5 rounded-full font-bold">
                        {remaining} Left
                      </span>
                    )}
                  </div>

                  {/* Schedule info line */}
                  {!disabled && schedEntry && !schedEntry.holiday && (
                    <p className="text-[9px] md:text-[10px] opacity-80 mt-1 truncate">
                      {schedEntry.time}
                    </p>
                  )}

                  {/* Stacked appointment indicators */}
                  {!disabled && dayAppts.length > 0 && (
                    <div className="mt-1 flex flex-wrap gap-1 items-center">
                      {dayAppts.slice(0, 4).map((appt) => (
                        <span
                          key={appt.id}
                          className={`w-2 h-2 rounded-full ${STATUS_DOT[appt.status] ?? "bg-gray-400"}`}
                          title={`${appt.patientName} — ${appt.status}`}
                        />
                      ))}
                      {dayAppts.length > 4 && (
                        <span className="text-[9px] font-bold opacity-70">+{dayAppts.length - 4}</span>
                      )}
                      <span className="text-[9px] md:text-[10px] font-semibold opacity-70 ml-0.5">
                        {dayAppts.length} Appt{dayAppts.length > 1 ? "s" : ""}
                      </span>

                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* ── Details panel ── */}
        <div className="bg-white rounded-3xl shadow-2xl p-5 md:p-6 border border-gray-100 h-fit sticky top-5">
          <div className="flex items-center gap-3 mb-5">
            <CalendarDays className="text-blue-900" size={28} />
            <h2 className="text-xl md:text-2xl font-bold text-blue-900">Appointment Details</h2>
          </div>

          {!selectedDate ? (
            <div className="text-center py-16 text-gray-400">
              <CalendarDays size={48} className="mx-auto mb-3 opacity-20" />
              <p className="font-semibold text-gray-500">Select a date to view details</p>
            </div>
          ) : !selectedSchedule ? (
            <div className="text-center py-16 text-gray-400">
              <CalendarX2 size={48} className="mx-auto mb-3 opacity-20" />
              <p className="font-semibold text-gray-500">No schedule on this date</p>
              <p className="text-xs mt-1 text-gray-400">{formatDateDisplay(selectedDate)}</p>
            </div>
          ) : (
            <div>
              {/* Selected Date */}
              <div className="mb-5">
                <p className="text-xs text-gray-400 uppercase font-bold tracking-wider mb-1">Selected Date</p>
                <p className="text-lg font-bold text-blue-900">{formatDateDisplay(selectedDate)}</p>
              </div>

              {/* Doctor card */}
              <div className="bg-blue-50 rounded-2xl p-5 border border-blue-100 space-y-4">
                <h2 className="text-xl font-bold text-gray-800">{formatDoctorName(selectedSchedule.doctor || doctorName)}</h2>

                {selectedSchedule.holiday ? (
                  <div className="bg-gray-100 text-gray-600 font-bold text-center py-4 rounded-xl text-lg">
                    HOLIDAY — No Consultations
                  </div>
                ) : isSelectedCancelDay ? (
                  <div className="bg-red-100 text-red-700 font-bold text-center py-4 rounded-xl text-lg flex items-center justify-center gap-2">
                    <XCircle size={20} /> All Appointments Cancelled
                  </div>
                ) : (
                  <>

                    {/* Branch */}
                    <div>
                      <p className="text-gray-400 text-xs uppercase font-bold tracking-wider">Branch</p>
                      <p className="font-semibold">{selectedSchedule.branch || "—"}</p>

                    </div>
                    {/* Time */}
                    <div className="flex items-center gap-3">
                      <Clock3 className="text-green-600 shrink-0" size={18} />

                      <div>
                        <p className="text-gray-400 text-xs">Time</p>
                        <p className="font-semibold">{selectedSchedule.time}</p>
                      </div>
                    </div>

                    {/* Fee */}
                    <div className="flex items-center gap-3">
                      <BadgeDollarSign className="text-yellow-600 shrink-0" size={18} />

                      <div>
                        <p className="text-gray-400 text-xs">Consultation Fee</p>
                        <p className="font-semibold">Rs. {selectedSchedule.fee}</p>
                      </div>
                    </div>

                    {/* Booking status */}
                    <div className="flex items-start gap-3">
                      <Users className="text-blue-700 shrink-0 mt-0.5" size={18} />

                      <div className="w-full">
                        <p className="text-gray-400 text-xs">Booking Status</p>

                        <p className="font-semibold">
                          {selectedBookedCount}/{selectedSchedule.maxPatients} Booked
                        </p>

                        {/* Progress Bar */}
                        <div className="w-full h-2.5 bg-gray-200 rounded-full mt-2 overflow-hidden">
                          <div
                            className={`h-full transition-all duration-500 ${selectedBookedCount >= selectedSchedule.maxPatients
                                ? "bg-red-500"
                                : "bg-blue-500"
                              }`}
                            style={{ width: `${Math.min((selectedBookedCount / selectedSchedule.maxPatients) * 100, 100)}%` }}
                          />
                        </div>
                      </div>
                    </div>

<<<<<<< HEAD
                    {/* Time Slots grid selector */}
                    <div className="space-y-2">
                      <p className="text-gray-400 text-xs uppercase font-bold tracking-wider">Select a Time Slot</p>
                      {availableSlots.length === 0 ? (
                        <p className="text-sm font-semibold text-red-500 bg-red-50 py-2 px-3 rounded-xl border border-red-100">
                          No available slots for this date.
                        </p>
                      ) : (
=======
<<<<<<< Updated upstream
                    {/* Slots remaining */}
                    <div>
                      {selectedRemaining <= 0 ? (
                        <div className="bg-red-100 text-red-700 py-3 rounded-xl text-center font-bold">
                          Fully Booked ❌
                        </div>
                      ) : (
                        <div className="bg-emerald-100 text-emerald-700 py-3 rounded-xl text-center font-bold">
                          {selectedRemaining} Slots Available ✓
=======
                    {/* Time Slots grid selector */}
                    <div className="space-y-2">
                      <p className="text-gray-400 text-xs uppercase font-bold tracking-wider">Select a Time Slot</p>
                      {availableSlots.length === 0 ? (
                        <p className="text-sm font-semibold text-red-500 bg-red-50 py-2 px-3 rounded-xl border border-red-100">
                          No available slots for this date.
                        </p>
                      ) : (
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358
                        <div className="grid grid-cols-3 gap-2">
                          {availableSlots.map((slot) => (
                            <button
                              key={slot.start_time}
                              type="button"
                              onClick={() => setSelectedTimeSlot(slot.start_time)}
                              className={`py-2 px-1.5 text-xs font-bold rounded-xl border text-center transition cursor-pointer ${
                                selectedTimeSlot === slot.start_time
                                  ? "bg-blue-600 border-blue-600 text-white shadow-sm"
                                  : "bg-white hover:bg-blue-50 border-gray-200 text-gray-700 hover:text-blue-700"
                              }`}
                            >
                              {fmtTime(slot.start_time)}
                            </button>
                          ))}
<<<<<<< HEAD
=======
>>>>>>> Stashed changes
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358
                        </div>
                      )}
                    </div>

<<<<<<< HEAD
=======
<<<<<<< Updated upstream
=======
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358
                    {/* Slots remaining */}
                    <div>
                      {selectedRemaining <= 0 || availableSlots.length === 0 ? (
                        <div className="bg-red-100 text-red-700 py-3 rounded-xl text-center font-bold">
                          Fully Booked ❌
                        </div>
                      ) : (
                        <div className="bg-emerald-100 text-emerald-700 py-3 rounded-xl text-center font-bold">
                          {availableSlots.length} Slots Available ✓
                        </div>
                      )}
                    </div>

<<<<<<< HEAD
=======
>>>>>>> Stashed changes
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358
                    {/* View appointments button */}
                    {selectedAppts.length > 0 && (
                      <button
                        onClick={() => setIsModalOpen(true)}
                        className="w-full py-3 rounded-xl border-2 border-blue-200 text-blue-700 font-semibold text-sm hover:bg-blue-50 transition"
                      >
                        View {selectedValidAppts.length} Valid Appointment{selectedValidAppts.length !== 1 ? "s" : ""}
                      </button>
                    )}
                    {/* Book button */}
                    {currentRole !== "doctor" && currentRole !== "admin" && (
                      <button
                        onClick={handleBookAppointment}
                        disabled={!canBook || booking}
                        className={`w-full py-4 rounded-2xl text-base font-semibold shadow-lg transition-all duration-300 ${!canBook
                            ? "bg-gray-300 cursor-not-allowed text-gray-500"
                            : "bg-gradient-to-r from-blue-900 to-blue-600 hover:scale-[1.02] text-white hover:shadow-xl"
                          }`}
                      >
                        {booking
                          ? "Booking…"
                          : !canBook
                            ? isPastDate
                              ? "Past Date"
                              : "Not Available"
                            : "Book Appointment"}
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>

          )}
        </div>
      </div>
      {/* ── Appointments List Modal ── */}
      {isModalOpen && selectedDate && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          onClick={() => setIsModalOpen(false)}
        >
          <div
            className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden border border-gray-100"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal header */}
            <div className="bg-gradient-to-r from-blue-900 to-blue-700 text-white px-6 py-5 flex justify-between items-start">
              <div>
                <h3 className="text-lg md:text-xl font-bold">
                  Appointments — {formatDateDisplay(selectedDate)}
                </h3>
                <p className="text-blue-200 text-xs mt-1">
                  Dr. {formatDoctorName(selectedSchedule?.doctor || doctorName)}
                  {selectedSchedule?.branch ? ` · ${selectedSchedule.branch}` : ""}
                </p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-white/80 hover:text-white transition mt-1 cursor-pointer"
              >
                <X size={24} />
              </button>
            </div>
            {/* Stats row */}
            {selectedSchedule && !selectedSchedule.holiday && (
              <div className="grid grid-cols-3 divide-x divide-gray-100 border-b border-gray-100 text-center text-sm">
                {[
                  { label: "Total", value: selectedAppts.length, color: "text-gray-700" },
                  { label: "Valid", value: selectedValidAppts.length, color: "text-blue-700" },
                  { label: "Remaining", value: selectedRemaining, color: "text-emerald-700" },
                ].map(({ label, value, color }) => (
                  <div key={label} className="py-3">
                    <p className={`text-xl font-bold ${color}`}>{value}</p>
                    <p className="text-gray-400 text-xs">{label}</p>
                  </div>
                ))}
              </div>
            )}
            {/* Modal body — ONLY valid appointments */}
            <div className="p-5 max-h-[55vh] overflow-y-auto space-y-3">
              {selectedValidAppts.length === 0 ? (
                <div className="text-center py-12 text-gray-400">
                  <CheckCircle2 size={48} className="mx-auto mb-3 opacity-20" />
                  <p className="font-semibold text-gray-500">No valid appointments scheduled</p>
                  <p className="text-xs mt-1">All bookings for this date have been cancelled.</p>
                </div>
              ) : (
                selectedValidAppts.map((appt) => (
                  <div
                    key={appt.id}
                    className="bg-gray-50 hover:bg-blue-50 border border-gray-100 hover:border-blue-200 p-4 rounded-2xl flex items-start justify-between gap-3 transition duration-200"
                  >
                    <div className="space-y-1 flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="bg-blue-100 text-blue-800 text-xs px-2 py-0.5 rounded-full font-bold shrink-0">
                          #{appt.tokenNumber}
                        </span>
                        <span className="font-bold text-gray-800 truncate">{appt.patientName}</span>
                      </div>
                      <p className="text-sm text-gray-500 flex items-center gap-1.5">
                        <Clock3 size={12} className="text-gray-400 shrink-0" />
                        {appt.time}
                        {appt.phone && (
                          <span className="ml-2 text-gray-400">· {appt.phone}</span>
                        )}
                      </p>
                      {appt.reason && (
                        <p className="text-xs text-gray-400 italic truncate">"{appt.reason}"</p>
                      )}
                    </div>
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase shrink-0 ${STATUS_BADGE[appt.status] ?? "bg-gray-100 text-gray-600"}`}>
                      {appt.status}
                    </span>
                  </div>
                ))
              )}
            </div>
            {/* Modal footer */}
            <div className="bg-gray-50 px-5 py-4 flex justify-end border-t border-gray-100">
              <button
                onClick={() => setIsModalOpen(false)}
                className="px-6 py-2.5 bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold rounded-xl transition cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DoctorCalendarUI;