// src/pages/admin/Dashboard.jsx
import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Stethoscope, Users, Building2, CalendarDays,
  Shield, TrendingUp, Clock, CheckCircle,
  XCircle, AlertCircle, Loader2, RefreshCw,
<<<<<<< HEAD
  Activity, BarChart3, PieChart, LineChart,
=======
<<<<<<< Updated upstream
 Activity, BarChart3, PieChart, LineChart,
=======
  Activity, BarChart3, PieChart, LineChart,
>>>>>>> Stashed changes
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358
} from "lucide-react";
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, PointElement, LineElement,
  BarElement, ArcElement, Title, Tooltip, Legend, Filler,
} from "chart.js";
import { Line, Bar, Pie, Doughnut } from "react-chartjs-2";

<<<<<<< HEAD
import { getDashboardStats, getAppointments } from "../../lib/api";
=======
<<<<<<< Updated upstream
import { getDashboardStats, getAppointmentsAdmin } from "../../lib/api";
=======
import { getDashboardStats, getAppointments } from "../../lib/api";
>>>>>>> Stashed changes
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358
import {
  getMonthlyAppointments,
  getAppointmentStatusDistribution,
  getMonthlyRevenue,
  getTopDoctorsAnalytics,
  getDepartmentAppointments,
  getMonthlyPatientRegistrations,
} from "../../lib/api";
import { supabase } from "../../lib/supabase";
import Layout from "../../components/admin/Layout";
/* ── Register Chart.js components ── */
ChartJS.register(
  CategoryScale, LinearScale, PointElement, LineElement,
  BarElement, ArcElement, Title, Tooltip, Legend, Filler
);
/* ── Shared chart.js options ── */
const baseOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { labels: { font: { size: 12, family: "'Inter', sans-serif" }, padding: 16 } },
    tooltip: { padding: 10, cornerRadius: 8, titleFont: { size: 13 }, bodyFont: { size: 12 } },
  },
  scales: {},
};
const lineScales = {
  x: { grid: { display: false }, ticks: { color: "#9ca3af", font: { size: 11 } } },
  y: { grid: { color: "#f3f4f6" }, ticks: { color: "#9ca3af", font: { size: 11 } } },
};
/* ── MONTH helpers ── */
const MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function padMonths(data, valueKey) {
  // data: [{month: "YYYY-MM", <valueKey>: n}] → 12-element array aligned to current year
  const year = new Date().getFullYear();
  const result = Array(12).fill(0);
  (data || []).forEach((r) => {
    const [y, m] = (r.month || "").split("-");
    if (Number(y) === year) result[Number(m) - 1] = Number(r[valueKey] || 0);
  });
  return result;
}
/* ── animation variant ── */
const fadeUp = (delay = 0) => ({
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { delay, duration: 0.4, ease: "easeOut" } },
});

/* ── stat card config ── */
const STATS = [
<<<<<<< HEAD
=======
<<<<<<< Updated upstream
{ key: "doctors",           label: "Total Doctors",    Icon: Stethoscope, gradient: "from-blue-500 to-blue-600"    },
  { key: "patients",          label: "Patients",         Icon: Users,       gradient: "from-emerald-500 to-emerald-600" },
  { key: "branches",          label: "Branches",         Icon: Building2,   gradient: "from-violet-500 to-violet-600"  },
  { key: "todayAppointments", label: "Today's Bookings", Icon: CalendarDays,gradient: "from-amber-500 to-amber-600"   },
=======
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358
  { key: "doctors", label: "Total Doctors", Icon: Stethoscope, gradient: "from-blue-500 to-blue-600" },
  { key: "patients", label: "Patients", Icon: Users, gradient: "from-emerald-500 to-emerald-600" },
  { key: "branches", label: "Branches", Icon: Building2, gradient: "from-violet-500 to-violet-600" },
  { key: "todayAppointments", label: "Today's Bookings", Icon: CalendarDays, gradient: "from-amber-500 to-amber-600" },
<<<<<<< HEAD
=======
>>>>>>> Stashed changes
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358
];

/* ── appointment status helpers ── */
const statusMap = {
  confirmed: { label: "Confirmed", color: "bg-emerald-100 text-emerald-700", Icon: CheckCircle },
  pending: { label: "Pending", color: "bg-amber-100 text-amber-700", Icon: Clock },
  cancelled: { label: "Cancelled", color: "bg-red-100 text-red-700", Icon: XCircle },
  rescheduled: { label: "Rescheduled", color: "bg-blue-100 text-blue-700", Icon: RefreshCw },
};
const getStatus = (s) => statusMap[s?.toLowerCase()] || { label: s, color: "bg-gray-100 text-gray-600", Icon: Activity };

/* ══════════════════════════════════════════════════════════════════ */
function Dashboard() {
<<<<<<< HEAD
=======
<<<<<<< Updated upstream
  const [stats,         setStats]        = useState(null);
  const [appointments,  setAppointments] = useState([]);
  const [adminName,     setAdminName]    = useState("");
  const [loading,       setLoading]      = useState(true);
  const [chartsLoading, setChartsLoading]= useState(true);
  const [error,         setError]        = useState(null);

 /* ── Chart data state ── */
  const [monthlyAppts,   setMonthlyAppts]   = useState([]);
  const [statusDist,     setStatusDist]     = useState([]);
  const [monthlyRevenue, setMonthlyRevenue] = useState([]);
  const [topDoctors,     setTopDoctors]     = useState([]);
  const [deptAppts,      setDeptAppts]      = useState([]);
  const [monthlyRegs,    setMonthlyRegs]    = useState([]);
  useEffect(() => { load(); loadCharts(); }, []);

=======
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358
  const [stats, setStats] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [adminName, setAdminName] = useState("");
  const [loading, setLoading] = useState(true);
  const [chartsLoading, setChartsLoading] = useState(true);
  const [error, setError] = useState(null);

  /* ── Chart data state ── */
  const [monthlyAppts, setMonthlyAppts] = useState([]);
  const [statusDist, setStatusDist] = useState([]);
  const [monthlyRevenue, setMonthlyRevenue] = useState([]);
  const [topDoctors, setTopDoctors] = useState([]);
  const [deptAppts, setDeptAppts] = useState([]);
  const [monthlyRegs, setMonthlyRegs] = useState([]);
  useEffect(() => { loadAll(); }, []);
<<<<<<< HEAD
=======
>>>>>>> Stashed changes
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358

  const loadAll = async () => {
    try {
      setLoading(true);
      setChartsLoading(true);
      setError(null);

      const [
        userRes,
        statsRes,
        apptsRes,
        maRes,
        sdRes,
        mrRes,
        tdRes,
        daRes,
        mprRes
      ] = await Promise.all([
        supabase.auth.getUser(),
        getDashboardStats(),
<<<<<<< HEAD
        getAppointments(8),
        getMonthlyAppointments(),
        getAppointmentStatusDistribution(),
        getMonthlyRevenue(),
        getTopDoctorsAnalytics(),
        getDepartmentAppointments(),
        getMonthlyPatientRegistrations()
      ]);

=======
<<<<<<< Updated upstream
        getAppointmentsAdmin(8),
      ]);

      if (userRes.status === "fulfilled") {
        const user = userRes.value.data?.user;
        if (user) {
          const { data: adminRow } = await supabase
            .from("admin").select("full_name").eq("auth_id", user.id).single();
          setAdminName(adminRow?.full_name || user.user_metadata?.full_name || "Admin");
        }
      }
      if (statsRes.status === "fulfilled") setStats(statsRes.value);
      if (apptsRes.status === "fulfilled") {
        const rows = apptsRes.value.appointments || [];
        setAppointments(rows.slice(0, 8).map((appt) => ({
          id: appt._id || appt.bookingNumber,
          status: appt.appointmentStatus || "pending",
          appointment_date: appt.appointmentDate,
          appointment_time: appt.appointmentTime,
          bookingNumber: appt.bookingNumber,
          patient: { full_name: appt.patientName || "Unknown Patient" },
          doctor: { full_name: appt.doctorName || "Doctor", specialization: "" },
        })));
=======
        getAppointments(8),
        getMonthlyAppointments(),
        getAppointmentStatusDistribution(),
        getMonthlyRevenue(),
        getTopDoctorsAnalytics(),
        getDepartmentAppointments(),
        getMonthlyPatientRegistrations()
      ]);

>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358
      // 1. User
      const user = userRes.data?.user;
      if (user) {
        const { data: adminRow } = await supabase
          .from("admin").select("full_name").eq("auth_id", user.id).maybeSingle();
        setAdminName(adminRow?.full_name || user.user_metadata?.full_name || "Admin");
<<<<<<< HEAD
=======
>>>>>>> Stashed changes
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358
      }

      // 2. Stats
      setStats(statsRes);

      // 3. Appointments
      const rows = apptsRes || [];
      setAppointments(rows.map((appt) => ({
        id: appt.id,
        status: appt.status || "pending",
        appointment_date: appt.appointment_date,
        appointment_time: appt.appointment_time,
        bookingNumber: appt.token_number ? `APT-${appt.token_number}` : "",
        patient: appt.patient || { full_name: "Unknown Patient" },
        doctor: appt.doctor || { full_name: "Doctor", specialization: "" },
      })));

      // 4. Charts
      setMonthlyAppts(maRes || []);
      setStatusDist(sdRes || []);
      setMonthlyRevenue(mrRes || []);
      setTopDoctors(tdRes || []);
      setDeptAppts(daRes || []);
      setMonthlyRegs(mprRes || []);

    } catch (err) {
      console.error("Dashboard loadAll error:", err);
      setError(err.message || "Failed to load dashboard data. Please try again.");
    } finally {
      setLoading(false);
      setChartsLoading(false);
    }
  };
  /* ─────────── Chart datasets ─────────── */
  // 1. Monthly Appointments — Line
  const monthlyApptsData = {
    labels: MONTH_LABELS,
    datasets: [{
      label: "Appointments",
      data: padMonths(monthlyAppts, "count"),
      fill: true,
      tension: 0.4,
      borderColor: "#3b82f6",
      backgroundColor: "rgba(59,130,246,0.12)",
      pointBackgroundColor: "#3b82f6",
      pointRadius: 4,
      pointHoverRadius: 6,
    }],
  };
  // 2. Status Distribution — Pie
  const statusColors = { pending: "#f59e0b", confirmed: "#10b981", completed: "#3b82f6", cancelled: "#ef4444" };
  const statusLabels = statusDist.map(s => s.status?.charAt(0).toUpperCase() + s.status?.slice(1));
  const statusData = {
    labels: statusLabels,
    datasets: [{
      data: statusDist.map(s => s.count),
      backgroundColor: statusDist.map(s => statusColors[s.status?.toLowerCase()] || "#8b5cf6"),
      borderWidth: 2,
      borderColor: "#fff",
      hoverOffset: 6,
    }],
  };
  // 3. Monthly Revenue — Bar
  const monthlyRevData = {
    labels: MONTH_LABELS,
    datasets: [{
      label: "Revenue ($)",
      data: padMonths(monthlyRevenue, "revenue"),
      backgroundColor: "rgba(16,185,129,0.8)",
      borderRadius: 8,
      hoverBackgroundColor: "#10b981",
    }],
  };
  // 4. Top Doctors — Horizontal Bar
  const topDocsSorted = [...topDoctors].sort((a, b) => b.appointment_count - a.appointment_count).slice(0, 10);
  const topDocsData = {
    labels: topDocsSorted.map(d => d.full_name || `Doctor #${d.id}`),
    datasets: [{
      label: "Appointments",
      data: topDocsSorted.map(d => d.appointment_count || 0),
      backgroundColor: [
        "rgba(59,130,246,0.8)", "rgba(139,92,246,0.8)", "rgba(16,185,129,0.8)",
        "rgba(245,158,11,0.8)", "rgba(239,68,68,0.8)", "rgba(20,184,166,0.8)",
        "rgba(236,72,153,0.8)", "rgba(99,102,241,0.8)", "rgba(251,146,60,0.8)",
        "rgba(52,211,153,0.8)",
      ],
      borderRadius: 6,
    }],
  };
  // 5. Department — Doughnut
  const deptColors = [
    "#3b82f6", "#8b5cf6", "#10b981", "#f59e0b", "#ef4444",
    "#14b8a6", "#ec4899", "#6366f1", "#fb923c", "#34d399",
  ];
  const deptData = {
    labels: deptAppts.map(d => d.department || "General"),
    datasets: [{
      data: deptAppts.map(d => d.count),
      backgroundColor: deptColors.slice(0, deptAppts.length),
      borderWidth: 2,
      borderColor: "#fff",
      hoverOffset: 6,
    }],
  };
  // 6. New Patient Registrations — Line
  const monthlyRegsData = {
    labels: MONTH_LABELS,
    datasets: [{
      label: "New Patients",
      data: padMonths(monthlyRegs, "count"),
      fill: true,
      tension: 0.4,
      borderColor: "#8b5cf6",
      backgroundColor: "rgba(139,92,246,0.12)",
      pointBackgroundColor: "#8b5cf6",
      pointRadius: 4,
      pointHoverRadius: 6,
    }],
  };
  /* ─────────── Render ─────────── */
<<<<<<< HEAD
=======

   const loadCharts = async () => {
    try {
      setChartsLoading(true);
      const [ma, sd, mr, td, da, mr2] = await Promise.allSettled([
        getMonthlyAppointments(),
        getAppointmentStatusDistribution(),
        getMonthlyRevenue(),
        getTopDoctorsAnalytics(),
        getDepartmentAppointments(),
        getMonthlyPatientRegistrations(),
      ]);
      if (ma.status  === "fulfilled") setMonthlyAppts(ma.value);
      if (sd.status  === "fulfilled") setStatusDist(sd.value);
      if (mr.status  === "fulfilled") setMonthlyRevenue(mr.value);
      if (td.status  === "fulfilled") setTopDoctors(td.value);
      if (da.status  === "fulfilled") setDeptAppts(da.value);
      if (mr2.status === "fulfilled") setMonthlyRegs(mr2.value);
    } catch (e) {
      console.error("Chart data load error:", e);
    } finally {
      setChartsLoading(false);
    }
  };
  /* ─────────── Chart datasets ─────────── */
  // 1. Monthly Appointments — Line
  const monthlyApptsData = {
    labels: MONTH_LABELS,
    datasets: [{
      label: "Appointments",
      data: padMonths(monthlyAppts, "count"),
      fill: true,
      tension: 0.4,
      borderColor: "#3b82f6",
      backgroundColor: "rgba(59,130,246,0.12)",
      pointBackgroundColor: "#3b82f6",
      pointRadius: 4,
      pointHoverRadius: 6,
    }],
  };
  // 2. Status Distribution — Pie
  const statusColors = { pending: "#f59e0b", confirmed: "#10b981", completed: "#3b82f6", cancelled: "#ef4444" };
  const statusLabels = statusDist.map(s => s.status?.charAt(0).toUpperCase() + s.status?.slice(1));
  const statusData = {
    labels: statusLabels,
    datasets: [{
      data: statusDist.map(s => s.count),
      backgroundColor: statusDist.map(s => statusColors[s.status?.toLowerCase()] || "#8b5cf6"),
      borderWidth: 2,
      borderColor: "#fff",
      hoverOffset: 6,
    }],
  };
  // 3. Monthly Revenue — Bar
  const monthlyRevData = {
    labels: MONTH_LABELS,
    datasets: [{
      label: "Revenue ($)",
      data: padMonths(monthlyRevenue, "revenue"),
      backgroundColor: "rgba(16,185,129,0.8)",
      borderRadius: 8,
      hoverBackgroundColor: "#10b981",
    }],
  };
  // 4. Top Doctors — Horizontal Bar
  const topDocsSorted = [...topDoctors].sort((a, b) => b.appointment_count - a.appointment_count).slice(0, 10);
  const topDocsData = {
    labels: topDocsSorted.map(d => d.full_name || `Doctor #${d.id}`),
    datasets: [{
      label: "Appointments",
      data: topDocsSorted.map(d => d.appointment_count || 0),
      backgroundColor: [
        "rgba(59,130,246,0.8)", "rgba(139,92,246,0.8)", "rgba(16,185,129,0.8)",
        "rgba(245,158,11,0.8)", "rgba(239,68,68,0.8)",  "rgba(20,184,166,0.8)",
        "rgba(236,72,153,0.8)", "rgba(99,102,241,0.8)",  "rgba(251,146,60,0.8)",
        "rgba(52,211,153,0.8)",
      ],
      borderRadius: 6,
    }],
  };
  // 5. Department — Doughnut
  const deptColors = [
    "#3b82f6","#8b5cf6","#10b981","#f59e0b","#ef4444",
    "#14b8a6","#ec4899","#6366f1","#fb923c","#34d399",
  ];
  const deptData = {
    labels: deptAppts.map(d => d.department || "General"),
    datasets: [{
      data: deptAppts.map(d => d.count),
      backgroundColor: deptColors.slice(0, deptAppts.length),
      borderWidth: 2,
      borderColor: "#fff",
      hoverOffset: 6,
    }],
  };
  // 6. New Patient Registrations — Line
  const monthlyRegsData = {
    labels: MONTH_LABELS,
    datasets: [{
      label: "New Patients",
      data: padMonths(monthlyRegs, "count"),
      fill: true,
      tension: 0.4,
      borderColor: "#8b5cf6",
      backgroundColor: "rgba(139,92,246,0.12)",
      pointBackgroundColor: "#8b5cf6",
      pointRadius: 4,
      pointHoverRadius: 6,
    }],
  };
  /* ─────────── Render ─────────── */
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358

  return (
    <Layout>
      {loading ? (
        <div className="flex flex-col items-center justify-center h-64 gap-3 text-gray-400">
          <Loader2 className="animate-spin" size={36} />
          <p className="text-sm">Loading dashboard…</p>
        </div>
      ) : error ? (
        <div className="flex flex-col items-center justify-center h-64 gap-3 text-red-400">
          <AlertCircle size={36} />
          <p className="text-sm">{error}</p>
          <button onClick={load} className="text-blue-600 text-sm underline">Retry</button>
        </div>
      ) : (
        <motion.div initial="hidden" animate="show" className="p-8 max-w-7xl mx-auto space-y-8">

          {/* Welcome */}
          <motion.div variants={fadeUp(0)}>
            <h1 className="text-3xl font-bold text-gray-800">
              Good {getGreeting()}, <span className="text-blue-600">{adminName}</span> 👋
            </h1>
            <p className="text-gray-500 mt-1 text-sm">
              Here's what's happening in your clinic today —{" "}
              {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
            </p>
          </motion.div>

          {/* Stat Cards */}
<<<<<<< HEAD
          <motion.div variants={fadeUp(0.05)} className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
=======
<<<<<<< Updated upstream
            <motion.div variants={fadeUp(0.05)} className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
=======
          <motion.div variants={fadeUp(0.05)} className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
>>>>>>> Stashed changes
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358
            {STATS.map(({ key, label, Icon, gradient }, i) => (
              <motion.div key={key}
                initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.05 * i + 0.1 }}
                className={`bg-gradient-to-br ${gradient} text-white rounded-2xl p-6 shadow-sm relative overflow-hidden`}>
                {/* decorative circle */}
                <div className="absolute -right-4 -top-4 w-24 h-24 bg-white/10 rounded-full" />
                <div className="absolute -right-2 bottom-0 w-16 h-16 bg-white/10 rounded-full" />
                <div className="relative">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                      <Icon size={20} />
                    </div>
                    <TrendingUp size={14} className="opacity-60" />
                  </div>
                  <p className="text-4xl font-bold">{stats?.[key] ?? 0}</p>
                  <p className="text-sm mt-1 opacity-85 font-medium">{label}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>

          {/* ── Analytics Charts ── */}
          <motion.div variants={fadeUp(0.12)}>
            <div className="flex items-center gap-2 mb-5">
              <BarChart3 size={20} className="text-blue-600" />
              <h2 className="text-xl font-bold text-gray-800">Analytics Overview</h2>
              {chartsLoading && <Loader2 size={16} className="animate-spin text-gray-400 ml-2" />}
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* 1. Monthly Appointments — Line */}
              <ChartCard title="Monthly Appointments" subtitle="Bookings trend this year" icon={<LineChart size={16} />}>
                <Line
                  data={monthlyApptsData}
                  options={{ ...baseOptions, scales: lineScales }}
                />
              </ChartCard>
              {/* 2. Appointment Status Distribution — Pie */}
              <ChartCard title="Appointment Status Distribution" subtitle="Current status breakdown" icon={<PieChart size={16} />}>
                <Pie
                  data={statusData}
                  options={{ ...baseOptions, scales: {} }}
                />
              </ChartCard>
              {/* 3. Revenue by Month — Bar */}
              <ChartCard title="Revenue by Month" subtitle="Completed payments this year" icon={<BarChart3 size={16} />}>
                <Bar
                  data={monthlyRevData}
                  options={{
                    ...baseOptions,
                    scales: lineScales,
                    plugins: { ...baseOptions.plugins, legend: { display: false } }
                  }}
                />
              </ChartCard>
              {/* 4. Top Doctors by Appointments — Horizontal Bar */}
              <ChartCard title="Top Doctors by Appointments" subtitle="Top 10 highest booked doctors" icon={<BarChart3 size={16} />}>
                <Bar
                  data={topDocsData}
                  options={{
                    ...baseOptions,
                    indexAxis: "y",
                    scales: {
                      x: { grid: { color: "#f3f4f6" }, ticks: { color: "#9ca3af", font: { size: 11 } } },
                      y: { grid: { display: false }, ticks: { color: "#374151", font: { size: 11 } } },
                    },
                    plugins: { ...baseOptions.plugins, legend: { display: false } },
                  }}
                />
              </ChartCard>
              {/* 5. Department-wise Appointments — Doughnut */}
              <ChartCard title="Department-wise Appointments" subtitle="Bookings by specialization" icon={<PieChart size={16} />}>
                <Doughnut
                  data={deptData}
                  options={{
                    ...baseOptions,
                    scales: {},
                    cutout: "60%",
                  }}
                />
              </ChartCard>
              {/* 6. New Patient Registrations — Line */}
              <ChartCard title="New Patient Registrations" subtitle="Patient growth per month" icon={<LineChart size={16} />}>
                <Line
                  data={monthlyRegsData}
                  options={{ ...baseOptions, scales: lineScales }}
                />
              </ChartCard>
            </div>
          </motion.div>


          {/* Recent Appointments */}
<<<<<<< HEAD
          <motion.div variants={fadeUp(0.25)} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
=======
<<<<<<< Updated upstream
           <motion.div variants={fadeUp(0.25)} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
=======
          <motion.div variants={fadeUp(0.25)} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
>>>>>>> Stashed changes
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358
            <div className="flex items-center justify-between px-6 py-5 border-b border-gray-50">
              <div>
                <h2 className="text-lg font-bold text-gray-800">Recent Appointments</h2>
                <p className="text-xs text-gray-400 mt-0.5">Latest booking activity</p>
              </div>
              <Activity size={18} className="text-gray-400" />
            </div>

            {appointments.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-gray-300">
                <CalendarDays size={48} className="mb-3" />
                <p className="text-sm font-medium">No appointments yet</p>
                <p className="text-xs text-gray-400 mt-0.5">Total Appointments: {appointments.length}</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-50">
                {appointments.map((appt, idx) => {
                  const s = getStatus(appt.status);
                  const SI = s.Icon;
                  return (
                    <motion.div key={appt.id}
                      initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.05 * idx + 0.25 }}
                      className="flex items-center gap-4 px-6 py-4 hover:bg-gray-50 transition-colors">
                      {/* Avatar */}
                      <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-sm flex-shrink-0">
                        {(appt.patient?.full_name || "?")[0].toUpperCase()}
                      </div>
                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-800 truncate">
                          {appt.bookingNumber ? `${appt.bookingNumber} · ` : ""}
                          {appt.patient?.full_name || "Unknown Patient"}
                        </p>
                        <p className="text-xs text-gray-400 truncate">
                          {appt.doctor?.full_name || "—"}
                          {appt.doctor?.specialization ? ` · ${appt.doctor.specialization}` : ""}
                        </p>
                      </div>
                      {/* Date */}
                      <div className="text-right hidden sm:block flex-shrink-0">
                        <p className="text-xs font-medium text-gray-600">
                          {appt.appointment_date
                            ? new Date(appt.appointment_date).toLocaleDateString("en-US", { month: "short", day: "numeric" })
                            : "—"}
                        </p>
                        <p className="text-xs text-gray-400">{appt.appointment_time?.slice(0, 5) || ""}</p>
                      </div>
                      {/* Status */}
                      <span className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${s.color} flex-shrink-0`}>
                        <SI size={11} />
                        {s.label}
                      </span>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </Layout>
  );
}

/* ── Chart card wrapper component ── */
function ChartCard({ title, subtitle, icon, children }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
      <div className="flex items-center gap-2 mb-1">
        <span className="text-blue-600">{icon}</span>
        <h3 className="text-base font-bold text-gray-800">{title}</h3>
      </div>
      <p className="text-xs text-gray-400 mb-5">{subtitle}</p>
      <div style={{ height: 260 }}>
        {children}
      </div>
    </div>
  );
}


function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "morning";
  if (h < 17) return "afternoon";
  return "evening";
}

export default Dashboard;
