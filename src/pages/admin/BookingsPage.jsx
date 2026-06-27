import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Calendar, Search, X, Loader2, AlertCircle, RefreshCw,
  Printer, FileDown,
} from "lucide-react";
import Sidebar from "../../components/admin/Sidebar";
import { getAppointments } from "../../lib/api";

const FILTERS = ["All", "pending", "confirmed", "completed", "cancelled", "rescheduled"];

const BookingsPage = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const load = async () => {
    try {
      setLoading(true);
      setError(null);
      const rows = await getAppointments(500);
      setAppointments(rows || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    return appointments.filter((item) => {
      const term = search.toLowerCase();
      const patientName = item.patient?.full_name || "";
      const doctorName = item.doctor?.full_name || "";
      const matchSearch =
        !term ||
        patientName.toLowerCase().includes(term) ||
        doctorName.toLowerCase().includes(term) ||
        String(item.id || "").toLowerCase().includes(term);
      const matchStatus =
        filter === "All" || (item.status || "").toLowerCase() === filter.toLowerCase();
      return matchSearch && matchStatus;
    });
  }, [appointments, search, filter]);

  const printPage = () => window.print();

  const downloadPage = () => {
    const html = `
      <html>
        <head>
          <title>Bookings Report</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 32px; color: #111827; }
            h1 { color: #2563eb; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #e5e7eb; padding: 10px 12px; text-align: left; }
            th { background: #f9fafb; }
          </style>
        </head>
        <body>
          <h1>Priscripto</h1>
          <p>System booking report — Generated: ${new Date().toLocaleString()}</p>
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Patient</th>
                <th>Doctor</th>
                <th>Date</th>
                <th>Time</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${filtered.map((row) => `
                <tr>
                  <td>${row.id?.slice(-6)?.toUpperCase() || ""}</td>
                  <td>${row.patient?.full_name || ""}</td>
                  <td>${row.doctor?.full_name || ""}</td>
                  <td>${row.appointment_date ? new Date(row.appointment_date).toLocaleDateString() : ""}</td>
                  <td>${row.appointment_time || ""}</td>
                  <td>${row.status || ""}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </body>
      </html>`;
    const blob = new Blob([html], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "bookings-report.html";
    a.click();
    URL.revokeObjectURL(url);
  };

  const counts = appointments.reduce((acc, a) => {
    const s = (a.status || "unknown").toLowerCase();
    acc[s] = (acc[s] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="flex min-h-screen bg-gray-50">
      <div className="fixed top-0 left-0 h-screen w-64 z-50"><Sidebar /></div>

      <div className="ml-64 flex-1 p-6 lg:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Bookings Overview</h1>
            <p className="text-gray-500 mt-1 text-sm">{appointments.length} total appointments</p>
          </div>
          <div className="flex gap-2 flex-wrap">
            <button onClick={load} className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-gray-600 hover:bg-gray-50 text-sm font-medium transition-all">
              <RefreshCw size={15} /> Refresh
            </button>
            <button onClick={printPage} className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 transition-all">
              <Printer size={15} /> Print
            </button>
            <button onClick={downloadPage} className="flex items-center gap-2 px-4 py-2.5 bg-gray-800 text-white rounded-xl text-sm font-medium hover:bg-gray-900 transition-all">
              <FileDown size={15} /> Download
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 mb-6">
          {[
            { label: "Total", value: appointments.length, bg: "bg-gray-800 text-white" },
            { label: "Confirmed", value: counts.confirmed || 0, bg: "bg-emerald-500 text-white" },
            { label: "Pending", value: counts.pending || 0, bg: "bg-amber-500 text-white" },
            { label: "Cancelled", value: counts.cancelled || 0, bg: "bg-red-500 text-white" },
            { label: "Completed", value: counts.completed || 0, bg: "bg-blue-500 text-white" },
          ].map(({ label, value, bg }) => (
            <div key={label} className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold ${bg} shadow-sm`}>
              <span className="text-lg font-bold">{value}</span>
              <span className="opacity-80">{label}</span>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 mb-6 flex flex-col sm:flex-row gap-3">
          <div className="flex items-center gap-2 flex-1 bg-gray-50 px-4 py-2.5 rounded-xl">
            <Search size={16} className="text-gray-400" />
            <input
              type="text"
              placeholder="Search patient or doctor name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1 bg-transparent outline-none text-sm text-gray-700"
            />
            {search && (
              <button onClick={() => setSearch("")}><X size={14} className="text-gray-400" /></button>
            )}
          </div>
          <div className="flex gap-2 flex-wrap">
            {FILTERS.map((item) => (
              <button
                key={item}
                onClick={() => setFilter(item)}
                className={`px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                  filter === item ? "bg-blue-600 text-white" : "bg-gray-50 text-gray-600 hover:bg-gray-100"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-24 text-gray-400 gap-3">
            <Loader2 className="animate-spin" size={28} /><span className="text-sm">Loading bookings...</span>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-24 text-red-400 gap-2">
            <AlertCircle size={36} /><p className="text-sm">{error}</p>
            <button onClick={load} className="text-blue-600 text-sm underline">Retry</button>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left min-w-[760px]">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100">
                    {["ID", "Patient", "Doctor", "Branch", "Date", "Time", "Appointment Status"].map((h) => (
                      <th key={h} className="px-5 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="text-center py-16 text-gray-300">
                        <Calendar size={48} className="mx-auto mb-3" />
                        <p className="text-sm">No appointments found</p>
                      </td>
                    </tr>
                  ) : filtered.map((appt, idx) => (
                    <motion.tr
                      key={appt.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: idx * 0.015 }}
                      className="hover:bg-gray-50 transition-colors"
                    >
                      <td className="px-5 py-4">
                        <p className="text-sm font-semibold text-gray-800 font-mono">
                          {appt.id?.slice(-6)?.toUpperCase() || "—"}
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="text-sm font-medium text-gray-700">{appt.patient?.full_name || "Unknown"}</p>
                        <p className="text-xs text-gray-400">{appt.patient?.email || ""}</p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="text-sm font-medium text-gray-700">{appt.doctor?.full_name || "—"}</p>
                        <p className="text-xs text-gray-400">{appt.doctor?.specialization || ""}</p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="text-sm font-medium text-gray-700">{appt.branch?.branch_name || "—"}</p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="text-sm font-medium text-gray-700">
                          {appt.appointment_date
                            ? new Date(appt.appointment_date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
                            : "—"}
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="text-sm font-medium text-gray-700">{appt.appointment_time?.slice(0, 5) || "—"}</p>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${
                          appt.status === "confirmed" ? "bg-emerald-100 text-emerald-700" :
                          appt.status === "cancelled" ? "bg-red-100 text-red-600" :
                          appt.status === "completed" ? "bg-blue-100 text-blue-700" :
                          appt.status === "rescheduled" ? "bg-violet-100 text-violet-700" :
                          "bg-amber-100 text-amber-700"
                        }`}>
                          {appt.status || "pending"}
                        </span>
                      </td>
                    </motion.tr>
                  ))}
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
