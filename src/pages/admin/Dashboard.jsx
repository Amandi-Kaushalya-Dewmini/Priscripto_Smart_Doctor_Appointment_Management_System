// src/pages/admin/Dashboard.jsx
import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Stethoscope, Users, Building2, CalendarDays,
  Shield, TrendingUp, Clock, CheckCircle,
  XCircle, AlertCircle, Loader2, RefreshCw,
  ChevronRight, Activity,
} from "lucide-react";
import { getDashboardStats } from "../../lib/api";
import { getAppointmentReports } from "../../lib/backendApi";
import { supabase } from "../../lib/supabase";
import Layout from "../../components/admin/Layout";

/* ── animation variant ── */
const fadeUp = (delay = 0) => ({
  hidden: { opacity: 0, y: 24 },
  show:   { opacity: 1, y: 0, transition: { delay, duration: 0.4, ease: "easeOut" } },
});

/* ── stat card config ── */
const STATS = [
  { key: "doctors",           label: "Total Doctors",      Icon: Stethoscope, gradient: "from-blue-500 to-blue-600",     badge: "bg-blue-100 text-blue-600"   },
  { key: "patients",          label: "Patients",           Icon: Users,       gradient: "from-emerald-500 to-emerald-600",badge: "bg-emerald-100 text-emerald-600" },
  { key: "branches",          label: "Branches",           Icon: Building2,   gradient: "from-violet-500 to-violet-600",  badge: "bg-violet-100 text-violet-600"  },
  { key: "todayAppointments", label: "Today's Bookings",   Icon: CalendarDays,gradient: "from-amber-500 to-amber-600",   badge: "bg-amber-100 text-amber-600"    },
];

/* ── appointment status helpers ── */
const statusMap = {
  confirmed:   { label: "Confirmed",   color: "bg-emerald-100 text-emerald-700", Icon: CheckCircle  },
  pending:     { label: "Pending",     color: "bg-amber-100 text-amber-700",    Icon: Clock        },
  cancelled:   { label: "Cancelled",   color: "bg-red-100 text-red-700",        Icon: XCircle      },
  rescheduled: { label: "Rescheduled", color: "bg-blue-100 text-blue-700",      Icon: RefreshCw    },
};
const getStatus = (s) => statusMap[s?.toLowerCase()] || { label: s, color: "bg-gray-100 text-gray-600", Icon: Activity };

/* ══════════════════════════════════════════════════════════════════ */
function Dashboard() {
  const [stats,        setStats]        = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [adminName,    setAdminName]    = useState("");
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState(null);

  useEffect(() => { load(); }, []);

  const load = async () => {
    try {
      setLoading(true);
      setError(null);

      const [userRes, statsRes, apptsRes] = await Promise.allSettled([
        supabase.auth.getUser(),
        getDashboardStats(),
        getAppointmentReports(),
      ]);

      if (userRes.status === "fulfilled") {
        const user = userRes.value.data?.user;
        if (user) {
          // Try fetching admin name from admin table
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
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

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
        <motion.div initial="hidden" animate="show">

          {/* Welcome */}
          <motion.div variants={fadeUp(0)} className="mb-8">
            <h1 className="text-3xl font-bold text-gray-800">
              Good {getGreeting()}, <span className="text-blue-600">{adminName}</span> 👋
            </h1>
            <p className="text-gray-500 mt-1 text-sm">
              Here's what's happening in your clinic today —{" "}
              {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
            </p>
          </motion.div>

          {/* Stat Cards */}
          <motion.div variants={fadeUp(0.05)} className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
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

          {/* Recent Appointments */}
          <motion.div variants={fadeUp(0.2)} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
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

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "morning";
  if (h < 17) return "afternoon";
  return "evening";
}

export default Dashboard;
