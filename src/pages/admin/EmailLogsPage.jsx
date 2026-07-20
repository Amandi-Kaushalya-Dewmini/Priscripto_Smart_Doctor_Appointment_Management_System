import React, { useEffect, useState, useCallback } from "react";
import Layout from "../../components/admin/Layout";
import {
  Mail, CheckCircle2, XCircle, Clock, RefreshCw,
  Search, Filter, ChevronLeft, ChevronRight, Eye,
} from "lucide-react";
import { getEmailLogs, getEmailLogStats } from "../../lib/api";

// ── Helpers ──────────────────────────────────────────────────────────────────
const EMAIL_TYPES = [
  { value: "all",                  label: "All Types" },
  { value: "welcome",              label: "Welcome" },
  { value: "confirmation",         label: "Confirmation" },
  { value: "doctor_notification",  label: "Doctor Notification" },
  { value: "payment_receipt",      label: "Payment Receipt" },
  { value: "cancelled",            label: "Cancellation" },
  { value: "rescheduled",          label: "Reschedule" },
  { value: "reminder_24h",         label: "24h Reminder" },
  { value: "reminder_2h",          label: "2h Reminder" },
  { value: "admin_summary",        label: "Admin Summary" },
];

const STATUS_OPTIONS = [
  { value: "all",     label: "All Statuses" },
  { value: "sent",    label: "Sent" },
  { value: "failed",  label: "Failed" },
  { value: "pending", label: "Pending" },
];

function statusBadge(status) {
  const base = "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold";
  if (status === "sent")    return <span className={`${base} bg-emerald-100 text-emerald-700`}><CheckCircle2 size={11}/> Sent</span>;
  if (status === "failed")  return <span className={`${base} bg-red-100 text-red-700`}><XCircle size={11}/> Failed</span>;
  if (status === "pending") return <span className={`${base} bg-amber-100 text-amber-700`}><Clock size={11}/> Pending</span>;
  return <span className={`${base} bg-gray-100 text-gray-600`}>{status}</span>;
}

function typeBadge(type) {
  const colors = {
    welcome:             "bg-blue-100 text-blue-700",
    confirmation:        "bg-indigo-100 text-indigo-700",
    doctor_notification: "bg-purple-100 text-purple-700",
    payment_receipt:     "bg-green-100 text-green-700",
    cancelled:           "bg-red-100 text-red-700",
    rescheduled:         "bg-orange-100 text-orange-700",
    reminder_24h:        "bg-cyan-100 text-cyan-700",
    reminder_2h:         "bg-teal-100 text-teal-700",
    admin_summary:       "bg-gray-100 text-gray-700",
  };
  const label = EMAIL_TYPES.find(t => t.value === type)?.label || type;
  return (
    <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${colors[type] || "bg-gray-100 text-gray-600"}`}>
      {label}
    </span>
  );
}

function fmtDate(ts) {
  if (!ts) return "—";
  return new Date(ts).toLocaleString("en-IN", {
    day: "2-digit", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });
}

// ── Stat Card ─────────────────────────────────────────────────────────────────
function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex items-center gap-4">
      <div className={`p-3 rounded-xl ${color}`}>
        <Icon size={22} className="text-white" />
      </div>
      <div>
        <p className="text-sm text-gray-500">{label}</p>
        <p className="text-2xl font-bold text-gray-800">{value ?? "—"}</p>
      </div>
    </div>
  );
}

// ── Detail Modal ──────────────────────────────────────────────────────────────
function DetailModal({ log, onClose }) {
  if (!log) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6" onClick={e => e.stopPropagation()}>
        <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
          <Mail size={20} className="text-blue-600" /> Email Log Detail
        </h3>
        <div className="space-y-3 text-sm text-gray-700">
          <Row label="ID"             value={log.id} mono />
          <Row label="Type"           value={typeBadge(log.email_type)} raw />
          <Row label="Status"         value={statusBadge(log.status)} raw />
          <Row label="Recipient"      value={log.recipient_email} />
          <Row label="Appointment ID" value={log.appointment_id || "—"} mono />
          <Row label="Patient ID"     value={log.patient_id || "—"} />
          <Row label="Message ID"     value={log.message_id || "—"} mono />
          <Row label="Provider"       value={log.provider || "resend"} />
          <Row label="Retry Count"    value={log.retry_count ?? 0} />
          {log.error_message && <Row label="Error" value={log.error_message} className="text-red-600" />}
          <Row label="Sent At"        value={fmtDate(log.sent_at)} />
          <Row label="Created At"     value={fmtDate(log.created_at)} />
        </div>
        <button
          onClick={onClose}
          className="mt-6 w-full py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition"
        >
          Close
        </button>
      </div>
    </div>
  );
}

function Row({ label, value, mono = false, raw = false, className = "" }) {
  return (
    <div className="flex gap-2">
      <span className="w-32 shrink-0 font-medium text-gray-500">{label}</span>
      {raw
        ? <span>{value}</span>
        : <span className={`break-all ${mono ? "font-mono text-xs bg-gray-50 px-1 rounded" : ""} ${className}`}>{value}</span>
      }
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────
const PAGE_SIZE = 20;

export default function EmailLogsPage() {
  const [logs, setLogs]       = useState([]);
  const [stats, setStats]     = useState(null);
  const [total, setTotal]     = useState(0);
  const [page, setPage]       = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  const [search,    setSearch]    = useState("");
  const [status,    setStatus]    = useState("all");
  const [emailType, setEmailType] = useState("all");
  const [selected,  setSelected]  = useState(null);

  const fetchLogs = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const [{ data, count }, statsData] = await Promise.all([
        getEmailLogs({ status, emailType, search: search.trim() || undefined, limit: PAGE_SIZE, offset: page * PAGE_SIZE }),
        getEmailLogStats(),
      ]);
      setLogs(data || []);
      setTotal(count || 0);
      setStats(statsData);
    } catch (err) {
      console.error("EmailLogsPage error:", err);
      setError(err.message || "Failed to load email logs.");
    } finally {
      setLoading(false);
    }
  }, [status, emailType, search, page]);

  useEffect(() => { fetchLogs(); }, [fetchLogs]);

  const totalPages = Math.ceil(total / PAGE_SIZE);

  return (
<<<<<<< HEAD
    <Layout>
=======
<<<<<<< Updated upstream
    <AdminLayout>
=======
    <Layout>
>>>>>>> Stashed changes
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358
      <div className="p-6 max-w-7xl mx-auto space-y-6">

        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
              <Mail size={24} className="text-blue-600" /> Email Logs
            </h1>
            <p className="text-gray-500 text-sm mt-0.5">Track all email notifications sent by the system</p>
          </div>
          <button
            onClick={() => { setPage(0); fetchLogs(); }}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-blue-700 border border-blue-200 bg-blue-50 rounded-xl hover:bg-blue-100 transition"
          >
            <RefreshCw size={14} /> Refresh
          </button>
        </div>

        {/* Stat Cards */}
        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard icon={Mail}         label="Total Emails"  value={stats.total}   color="bg-blue-500" />
            <StatCard icon={CheckCircle2} label="Sent"          value={stats.sent}    color="bg-emerald-500" />
            <StatCard icon={XCircle}      label="Failed"        value={stats.failed}  color="bg-red-500" />
            <StatCard icon={Clock}        label="Pending"       value={stats.pending} color="bg-amber-500" />
          </div>
        )}

        {/* Filters */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex flex-wrap gap-3 items-center">
          {/* Search */}
          <div className="relative flex-1 min-w-[200px]">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search by recipient email…"
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(0); }}
              className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-300"
            />
          </div>

          {/* Status filter */}
          <div className="flex items-center gap-2">
            <Filter size={14} className="text-gray-400" />
            <select
              value={status}
              onChange={e => { setStatus(e.target.value); setPage(0); }}
              className="text-sm border border-gray-200 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-300"
            >
              {STATUS_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>

          {/* Type filter */}
          <select
            value={emailType}
            onChange={e => { setEmailType(e.target.value); setPage(0); }}
            className="text-sm border border-gray-200 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-300"
          >
            {EMAIL_TYPES.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>

        {/* Table */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          {loading ? (
            <div className="p-8 space-y-3">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-10 bg-gray-100 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : error ? (
            <div className="p-10 text-center text-red-500">
              <XCircle size={32} className="mx-auto mb-2" />
              <p>{error}</p>
            </div>
          ) : logs.length === 0 ? (
            <div className="p-12 text-center text-gray-400">
              <Mail size={40} className="mx-auto mb-3 opacity-30" />
              <p className="font-medium">No email logs found</p>
              <p className="text-sm mt-1">Try adjusting your filters or wait for emails to be sent.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    {["Type", "Recipient", "Status", "Provider", "Sent At", "Created At", ""].map(h => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {logs.map(log => (
                    <tr key={log.id} className="hover:bg-gray-50/60 transition-colors">
                      <td className="px-4 py-3">{typeBadge(log.email_type)}</td>
                      <td className="px-4 py-3 text-gray-700 max-w-[220px] truncate">{log.recipient_email}</td>
                      <td className="px-4 py-3">{statusBadge(log.status)}</td>
                      <td className="px-4 py-3 text-gray-500 capitalize">{log.provider || "resend"}</td>
                      <td className="px-4 py-3 text-gray-500 whitespace-nowrap">{fmtDate(log.sent_at)}</td>
                      <td className="px-4 py-3 text-gray-500 whitespace-nowrap">{fmtDate(log.created_at)}</td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => setSelected(log)}
                          className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-600 transition"
                          title="View details"
                        >
                          <Eye size={15} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {!loading && !error && total > PAGE_SIZE && (
            <div className="px-4 py-3 border-t border-gray-100 flex items-center justify-between text-sm text-gray-500">
<<<<<<< HEAD
=======
<<<<<<< Updated upstream
              <span>{offset + 1}–{Math.min(page * PAGE_SIZE + PAGE_SIZE, total)} of {total}</span>
=======
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358
              <span>
  {page * PAGE_SIZE + 1}–
  {Math.min(page * PAGE_SIZE + PAGE_SIZE, total)} of {total}
</span>
<<<<<<< HEAD
=======
>>>>>>> Stashed changes
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358
              <div className="flex gap-2">
                <button
                  disabled={page === 0}
                  onClick={() => setPage(p => p - 1)}
                  className="p-1.5 rounded-lg hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition"
                >
                  <ChevronLeft size={16} />
                </button>
                <span className="px-3 py-1 rounded-lg bg-blue-50 text-blue-700 font-semibold">{page + 1} / {totalPages}</span>
                <button
                  disabled={page + 1 >= totalPages}
                  onClick={() => setPage(p => p + 1)}
                  className="p-1.5 rounded-lg hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Detail Modal */}
      <DetailModal log={selected} onClose={() => setSelected(null)} />
<<<<<<< HEAD
    </Layout>
=======
<<<<<<< Updated upstream
    </AdminLayout>
=======
    </Layout>
>>>>>>> Stashed changes
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358
  );
}
