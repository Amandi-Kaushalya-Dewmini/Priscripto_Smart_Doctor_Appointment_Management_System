// src/pages/admin/BookingsPage.jsx
import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Calendar, User, Stethoscope, Clock, MapPin,
  Search, X, Loader2, AlertCircle, RefreshCw,
  CheckCircle, XCircle, Activity, ChevronDown,
} from "lucide-react";
import Sidebar from "../../components/admin/Sidebar";
import { getAppointments } from "../../lib/api";

/* ── status config ── */
const STATUS = {
  confirmed:   { label: "Confirmed",   bg: "bg-emerald-100 text-emerald-700", dot: "bg-emerald-500" },
  pending:     { label: "Pending",     bg: "bg-amber-100   text-amber-700",   dot: "bg-amber-500"   },
  cancelled:   { label: "Cancelled",   bg: "bg-red-100     text-red-600",     dot: "bg-red-500"     },
  rescheduled: { label: "Rescheduled", bg: "bg-blue-100    text-blue-700",    dot: "bg-blue-500"    },
};
const getStatus = (s) => STATUS[s?.toLowerCase()] || { label: s || "Unknown", bg: "bg-gray-100 text-gray-600", dot: "bg-gray-400" };

const FILTERS = ["All", "Confirmed", "Pending", "Cancelled", "Rescheduled"];

/* ══════════════════════════════════════════════════════════════════ */
const BookingsPage = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState(null);
  const [search,       setSearch]       = useState("");
  const [filter,       setFilter]       = useState("All");

  const load = useCallback(async () => {
    try { setLoading(true); setError(null); setAppointments(await getAppointments(100)); }
    catch (err) { setError(err.message); }
    finally     { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  /* ── filter + search ── */
  const filtered = appointments.filter(a => {
    const matchStatus = filter === "All" || a.status?.toLowerCase() === filter.toLowerCase();
    const term = search.toLowerCase();
    const matchSearch = !term ||
      (a.patient?.full_name || "").toLowerCase().includes(term) ||
      (a.doctor?.full_name  || "").toLowerCase().includes(term) ||
      (a.branch?.branch_name|| "").toLowerCase().includes(term);
    return matchStatus && matchSearch;
  });

  /* ── counts per status ── */
  const counts = appointments.reduce((acc, a) => {
    const s = a.status?.toLowerCase() || "unknown";
    acc[s] = (acc[s] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="flex min-h-screen bg-gray-50">
      <div className="fixed top-0 left-0 h-screen w-64 z-50"><Sidebar /></div>

      <div className="ml-64 flex-1 p-6 lg:p-8">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Bookings Overview</h1>
            <p className="text-gray-500 mt-1 text-sm">{appointments.length} total appointments</p>
          </div>
          <button onClick={load} className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-gray-600 hover:bg-gray-50 text-sm font-medium transition-all self-start">
            <RefreshCw size={15} /> Refresh
          </button>
        </div>

        {/* Mini stat pills */}
        <div className="flex flex-wrap gap-3 mb-6">
          {[
            { label: "Total",       value: appointments.length, bg: "bg-gray-800 text-white" },
            { label: "Confirmed",   value: counts.confirmed   || 0, bg: "bg-emerald-500 text-white" },
            { label: "Pending",     value: counts.pending     || 0, bg: "bg-amber-500 text-white"   },
            { label: "Cancelled",   value: counts.cancelled   || 0, bg: "bg-red-500 text-white"     },
            { label: "Rescheduled", value: counts.rescheduled || 0, bg: "bg-blue-500 text-white"    },
          ].map(({ label, value, bg }) => (
            <div key={label} className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold ${bg} shadow-sm`}>
              <span className="text-lg font-bold">{value}</span>
              <span className="opacity-80">{label}</span>
            </div>
          ))}
        </div>

        {/* Search + Filter */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 mb-6 flex flex-col sm:flex-row gap-3">
          <div className="flex items-center gap-2 flex-1 bg-gray-50 px-4 py-2.5 rounded-xl">
            <Search size={16} className="text-gray-400" />
            <input type="text" placeholder="Search patient, doctor, or branch…"
              value={search} onChange={e => setSearch(e.target.value)}
              className="flex-1 bg-transparent outline-none text-sm text-gray-700" />
            {search && <button onClick={() => setSearch("")}><X size={14} className="text-gray-400" /></button>}
          </div>
          <div className="flex gap-2 flex-wrap">
            {FILTERS.map(f => (
              <button key={f} onClick={() => setFilter(f)}
                className={`px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                  filter === f ? "bg-blue-600 text-white" : "bg-gray-50 text-gray-600 hover:bg-gray-100"
                }`}>{f}</button>
            ))}
          </div>
        </div>

        {/* Table */}
        {loading ? (
          <div className="flex justify-center items-center py-24 text-gray-400 gap-3">
            <Loader2 className="animate-spin" size={28} /><span className="text-sm">Loading bookings…</span>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-24 text-red-400 gap-2">
            <AlertCircle size={36} /><p className="text-sm">{error}</p>
            <button onClick={load} className="text-blue-600 text-sm underline">Retry</button>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left min-w-[640px]">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100">
                    {["Patient", "Doctor", "Branch", "Date & Time", "Status"].map(h => (
                      <th key={h} className="px-5 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filtered.length === 0 ? (
                    <tr><td colSpan={5} className="text-center py-16 text-gray-300">
                      <Calendar size={48} className="mx-auto mb-3" />
                      <p className="text-sm">No appointments found</p>
                    </td></tr>
                  ) : filtered.map((appt, idx) => {
                    const s = getStatus(appt.status);
                    return (
                      <motion.tr key={appt.id}
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                        transition={{ delay: idx * 0.015 }}
                        className="hover:bg-gray-50 transition-colors">
                        {/* Patient */}
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                              {(appt.patient?.full_name || "?")[0].toUpperCase()}
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-gray-800">{appt.patient?.full_name || "Unknown"}</p>
                              <p className="text-xs text-gray-400">{appt.patient?.phone || ""}</p>
                            </div>
                          </div>
                        </td>
                        {/* Doctor */}
                        <td className="px-5 py-4">
                          <p className="text-sm font-medium text-gray-700">{appt.doctor?.full_name || "—"}</p>
                          <p className="text-xs text-gray-400">{appt.doctor?.specialization || ""}</p>
                        </td>
                        {/* Branch */}
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-1 text-sm text-gray-600">
                            <MapPin size={12} className="text-gray-300" />
                            {appt.branch?.branch_name || "—"}
                          </div>
                          <p className="text-xs text-gray-400 ml-4">{appt.branch?.city || ""}</p>
                        </td>
                        {/* Date & Time */}
                        <td className="px-5 py-4">
                          <p className="text-sm font-medium text-gray-700">
                            {appt.appointment_date
                              ? new Date(appt.appointment_date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
                              : "—"}
                          </p>
                          <p className="text-xs text-gray-400">{appt.appointment_time?.slice(0, 5) || ""}</p>
                        </td>
                        {/* Status */}
                        <td className="px-5 py-4">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${s.bg}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
                            {s.label}
                          </span>
                        </td>
                      </motion.tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {filtered.length > 0 && (
              <div className="px-5 py-3 border-t border-gray-50 text-xs text-gray-400">
                Showing {filtered.length} of {appointments.length} bookings
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default BookingsPage;