// src/pages/admin/AttendancePage.jsx
import React, { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import {
  CalendarDays, UserCheck, Loader2, AlertCircle,
  RefreshCw, Stethoscope, MapPin, Clock, CheckCircle,
  XCircle, Activity, Users,
} from "lucide-react";
import Sidebar from "../../components/admin/Sidebar";
import { getAttendance } from "../../lib/api";

/* ── attendance status config ── */
const ATT_STATUS = {
  present:  { label: "Present",  bg: "bg-emerald-100 text-emerald-700", Icon: CheckCircle },
  absent:   { label: "Absent",   bg: "bg-red-100     text-red-600",     Icon: XCircle     },
  late:     { label: "Late",     bg: "bg-amber-100   text-amber-700",   Icon: Clock       },
  on_leave: { label: "On Leave", bg: "bg-blue-100    text-blue-700",    Icon: Activity    },
};
const getAtt = (s) => ATT_STATUS[s?.toLowerCase()?.replace(" ", "_")] ||
  { label: s || "Unknown", bg: "bg-gray-100 text-gray-600", Icon: Activity };

const fmtTime = (t) => {
  if (!t) return "—";
  const [h, m] = t.split(":");
  const hh = parseInt(h, 10);
  return `${hh % 12 || 12}:${m} ${hh < 12 ? "AM" : "PM"}`;
};

/* ══════════════════════════════════════════════════════════════════ */
const AttendancePage = () => {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);

  const load = useCallback(async () => {
    try { setLoading(true); setError(null); setRecords(await getAttendance(100)); }
    catch (err) { setError(err.message); }
    finally     { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  /* ── group by doctor ── */
  const grouped = records.reduce((acc, r) => {
    const dName = r.doctor?.full_name || "Unknown Doctor";
    const dSpec  = r.doctor?.specialization || "";
    if (!acc[dName]) acc[dName] = { specialty: dSpec, records: [] };
    acc[dName].records.push(r);
    return acc;
  }, {});

  const doctors = Object.entries(grouped);

  /* ── count stats ── */
  const totalPresent = records.filter(r => r.attendance_status?.toLowerCase() === "present").length;
  const totalAbsent  = records.filter(r => r.attendance_status?.toLowerCase() === "absent").length;

  return (
    <div className="flex min-h-screen bg-gray-50">
      <div className="fixed top-0 left-0 h-screen w-64 z-50"><Sidebar /></div>

      <div className="ml-64 flex-1 p-6 lg:p-8">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-2">
              <CalendarDays className="text-blue-600" size={28} />
              Attendance Records
            </h1>
            <p className="text-gray-500 mt-1 text-sm">
              {records.length} records — {doctors.length} staff members
            </p>
          </div>
          <button onClick={load} className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-gray-600 hover:bg-gray-50 text-sm font-medium transition-all self-start">
            <RefreshCw size={15} /> Refresh
          </button>
        </div>

        {/* Summary stat row */}
        {!loading && !error && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
            {[
              { label: "Total Records", value: records.length, color: "from-gray-700 to-gray-800",       Icon: Activity  },
              { label: "Present",       value: totalPresent,   color: "from-emerald-500 to-emerald-600", Icon: CheckCircle },
              { label: "Absent",        value: totalAbsent,    color: "from-red-500 to-red-600",         Icon: XCircle   },
              { label: "Staff Tracked", value: doctors.length, color: "from-blue-500 to-blue-600",       Icon: Users     },
            ].map(({ label, value, color, Icon }) => (
              <div key={label} className={`bg-gradient-to-br ${color} text-white rounded-2xl p-5 shadow-sm`}>
                <div className="flex items-center justify-between mb-2">
                  <Icon size={18} className="opacity-70" />
                </div>
                <p className="text-3xl font-bold">{value}</p>
                <p className="text-xs opacity-80 mt-1 font-medium">{label}</p>
              </div>
            ))}
          </div>
        )}

        {/* Content */}
        {loading ? (
          <div className="flex justify-center items-center py-24 text-gray-400 gap-3">
            <Loader2 className="animate-spin" size={28} /><span className="text-sm">Loading attendance…</span>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-24 text-red-400 gap-2">
            <AlertCircle size={36} /><p className="text-sm">{error}</p>
            <button onClick={load} className="text-blue-600 text-sm underline mt-1">Retry</button>
          </div>
        ) : records.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-gray-300">
            <CalendarDays size={56} className="mb-3" />
            <p className="text-sm font-medium">No attendance records found</p>
            <p className="text-xs mt-1">Records will appear here once attendance is logged</p>
          </div>
        ) : (
          <div className="space-y-5">
            {doctors.map(([docName, { specialty, records: docRecs }], dIdx) => {
              const presentCount = docRecs.filter(r => r.attendance_status?.toLowerCase() === "present").length;
              const pct = docRecs.length ? Math.round((presentCount / docRecs.length) * 100) : 0;

              return (
                <motion.div key={docName}
                  initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: dIdx * 0.06 }}
                  className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">

                  {/* Doctor header */}
                  <div className="flex items-center gap-4 p-5 border-b border-gray-50">
                    <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                      {docName[0].toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-gray-800 text-sm">{docName}</p>
                      {specialty && <p className="text-xs text-gray-400 mt-0.5">{specialty}</p>}
                    </div>
                    {/* Progress bar */}
                    <div className="hidden sm:flex flex-col items-end gap-1 flex-shrink-0">
                      <p className="text-xs font-semibold text-gray-600">{pct}% present</p>
                      <div className="w-28 h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-emerald-400 to-emerald-500 rounded-full transition-all"
                          style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                    <span className="text-xs bg-gray-100 text-gray-600 px-3 py-1 rounded-full font-medium flex-shrink-0">
                      {docRecs.length} record{docRecs.length !== 1 ? "s" : ""}
                    </span>
                  </div>

                  {/* Records */}
                  <div className="divide-y divide-gray-50">
                    {docRecs.slice(0, 5).map((rec) => {
                      const att = getAtt(rec.attendance_status);
                      const AI = att.Icon;
                      return (
                        <div key={rec.id} className="flex items-center gap-4 px-5 py-3">
                          {/* Date */}
                          <div className="w-24 flex-shrink-0">
                            <p className="text-xs font-semibold text-gray-700">
                              {rec.attendance_date
                                ? new Date(rec.attendance_date).toLocaleDateString("en-US", { month: "short", day: "numeric" })
                                : "—"}
                            </p>
                          </div>
                          {/* Patient */}
                          <div className="flex-1 min-w-0">
                            <p className="text-xs text-gray-600 truncate">{rec.patient?.full_name || "—"}</p>
                          </div>
                          {/* Times */}
                          <div className="hidden md:flex gap-3 flex-shrink-0">
                            <div className="flex items-center gap-1 text-xs text-gray-400">
                              <Clock size={11} />
                              <span>In: {fmtTime(rec.check_in_time)}</span>
                            </div>
                            {rec.check_out_time && (
                              <div className="flex items-center gap-1 text-xs text-gray-400">
                                <span>Out: {fmtTime(rec.check_out_time)}</span>
                              </div>
                            )}
                          </div>
                          {/* Branch */}
                          {rec.branch?.branch_name && (
                            <div className="hidden sm:flex items-center gap-1 text-xs text-gray-400 flex-shrink-0">
                              <MapPin size={10} />{rec.branch.branch_name}
                            </div>
                          )}
                          {/* Status */}
                          <span className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${att.bg} flex-shrink-0`}>
                            <AI size={10} />{att.label}
                          </span>
                        </div>
                      );
                    })}
                    {docRecs.length > 5 && (
                      <div className="px-5 py-3 text-xs text-gray-400 text-center">
                        +{docRecs.length - 5} more records
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default AttendancePage;