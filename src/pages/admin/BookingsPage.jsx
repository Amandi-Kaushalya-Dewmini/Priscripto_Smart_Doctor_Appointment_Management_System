import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
   AlertCircle,
  BadgeDollarSign,
  Calendar,
  CalendarPlus,
  CheckCircle2,
  ChevronDown,
  Clock,
  FileDown,
  Filter,
  Loader2,
  MoreHorizontal,
  Printer,
  RefreshCw,
  Search,
  ShieldCheck,
  Stethoscope,
  Trash2,
  User,
  UserPlus,
  X,
  XCircle,
} from "lucide-react";
import Sidebar from "../../components/admin/Sidebar";
import { supabase } from "../../lib/supabase";
import {
  getAppointmentsAdmin,
  updateAppointmentStatus,
  updatePaymentStatus,
  adminCreateAppointment,
  getDoctors,
  getBranches,
  getPatients,
} from "../../lib/api";
<<<<<<< HEAD
import { sendCancelledEmail, sendRescheduledEmail } from "../../lib/emailService";
=======
<<<<<<< Updated upstream
=======
import { sendCancelledEmail, sendRescheduledEmail } from "../../lib/emailService";
>>>>>>> Stashed changes
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358

// ─── Helpers ─────────────────────────────────────────────────────────────────
const fmt = (dateStr) => {
  if (!dateStr) return "—";
  const [y, m, d] = String(dateStr).split("T")[0].split("-");
  return new Date(Number(y), Number(m) - 1, Number(d)).toLocaleDateString("en-IN", {
    day: "2-digit", month: "short", year: "numeric",
  });
};
const fmtTime = (t) => {
  if (!t) return "—";
  const [h, m] = t.split(":");
  const hr = parseInt(h, 10);
  return `${hr % 12 || 12}:${m} ${hr >= 12 ? "PM" : "AM"}`;
};
const getPaymentStatus = (appt) =>
  appt.payments?.[0]?.payment_status ?? "pending";
const paymentAmount = (appt) =>
  appt.payments?.[0]?.amount ?? appt.doctor?.consultation_fee ?? 0;
// ─── Badge Components ─────────────────────────────────────────────────────────
const STATUS_STYLES = {
  confirmed:   "bg-emerald-100 text-emerald-700 border border-emerald-200",
  pending:     "bg-amber-100   text-amber-700   border border-amber-200",
  cancelled:   "bg-red-100     text-red-600     border border-red-200",
  completed:   "bg-blue-100    text-blue-700    border border-blue-200",
  rescheduled: "bg-violet-100  text-violet-700  border border-violet-200",
};
const PAYMENT_STYLES = {
  completed: "bg-emerald-100 text-emerald-700 border border-emerald-200",
  paid:      "bg-emerald-100 text-emerald-700 border border-emerald-200",
  pending:   "bg-amber-100   text-amber-700   border border-amber-200",
  failed:    "bg-red-100     text-red-600     border border-red-200",
  not_paid:  "bg-gray-100    text-gray-600    border border-gray-200",
};
const StatusBadge = ({ status }) => (
  <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${STATUS_STYLES[status] ?? "bg-gray-100 text-gray-500"}`}>
    {status || "pending"}
  </span>
);
const PayBadge = ({ status }) => {
  const normalized = status === "completed" ? "paid" : status;
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${PAYMENT_STYLES[status] ?? "bg-gray-100 text-gray-500"}`}>
      {normalized || "pending"}
    </span>
  );
};
// ─── Confirm Dialog ───────────────────────────────────────────────────────────
const ConfirmDialog = ({ open, title, message, confirmLabel, confirmClass, onConfirm, onCancel }) => (
  <AnimatePresence>
    {open && (
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
        onClick={onCancel}
      >
        <motion.div
          initial={{ scale: 0.92, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.92, opacity: 0 }}
          transition={{ type: "spring", duration: 0.35 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-7 border border-gray-100"
        >
          <h3 className="text-xl font-bold text-gray-800 mb-2">{title}</h3>
          <p className="text-gray-500 text-sm mb-6">{message}</p>
          <div className="flex gap-3 justify-end">
            <button
              onClick={onCancel}
              className="px-5 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold text-sm transition"
            >
              Go Back
            </button>
            <button
              onClick={onConfirm}
              className={`px-5 py-2.5 rounded-xl font-semibold text-sm transition text-white ${confirmClass}`}
            >
              {confirmLabel}
            </button>
          </div>
        </motion.div>
      </motion.div>
    )}
  </AnimatePresence>
);
// ─── Row action menu ──────────────────────────────────────────────────────────
const ActionMenu = ({ appt, onConfirm, onCancel, onComplete, onPayment, saving }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);
  const payStatus = getPaymentStatus(appt);
  const isCancelled = appt.status === "cancelled";
  const isCompleted = appt.status === "completed";
  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        disabled={saving}
        className="p-2 rounded-lg hover:bg-gray-100 transition text-gray-500 cursor-pointer"
      >
        <MoreHorizontal size={17} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}
            className="absolute right-0 top-9 w-52 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden z-30 py-1"
          >
            {!isCancelled && !isCompleted && (
              <>
                {appt.status !== "confirmed" && (
                  <button onClick={() => { setOpen(false); onConfirm(appt); }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-emerald-700 hover:bg-emerald-50 transition font-medium">
                    <CheckCircle2 size={15} /> Confirm Appointment
                  </button>
                )}
                <button onClick={() => { setOpen(false); onComplete(appt); }}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-blue-700 hover:bg-blue-50 transition font-medium">
                  <ShieldCheck size={15} /> Mark Completed
                </button>
                <button onClick={() => { setOpen(false); onCancel(appt); }}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition font-medium">
                  <XCircle size={15} /> Cancel Appointment
                </button>
                <div className="border-t border-gray-100 my-1" />
              </>
            )}
            {/* Payment actions */}
            {payStatus !== "completed" && payStatus !== "paid" && (
              <button onClick={() => { setOpen(false); onPayment(appt, "completed"); }}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-emerald-700 hover:bg-emerald-50 transition font-medium">
                <BadgeDollarSign size={15} /> Mark as Paid
              </button>
            )}
            {payStatus !== "pending" && (
              <button onClick={() => { setOpen(false); onPayment(appt, "pending"); }}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-amber-700 hover:bg-amber-50 transition font-medium">
                <Clock size={15} /> Mark as Pending
              </button>
            )}
            {payStatus !== "failed" && payStatus !== "not_paid" && (
              <button onClick={() => { setOpen(false); onPayment(appt, "not_paid"); }}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition font-medium">
                <XCircle size={15} /> Mark as Not Paid
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
// ─── Create Appointment Modal ─────────────────────────────────────────────────
const CreateModal = ({ open, onClose, onCreated, doctors, branches, patients }) => {
  const empty = {
    patient_id: "", doctor_id: "", branch_id: "",
    appointment_date: "", appointment_time: "",
    reason: "", payment_status: "pending",
  };
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [schedules, setSchedules] = useState([]);
  const [loadingSchedules, setLoadingSchedules] = useState(false);
  const set = (field, value) => setForm((p) => ({ ...p, [field]: value }));
  // Fetch available time slots when doctor + date changes
  useEffect(() => {
    if (!form.doctor_id || !form.appointment_date) { setSchedules([]); return; }
    setLoadingSchedules(true);
    const [y, m, d] = form.appointment_date.split("-").map(Number);
    const day = new Date(y, m - 1, d).getDay();
    const weekdays = ["sunday","monday","tuesday","wednesday","thursday","friday","saturday"];
    const dayStr = weekdays[day];
    supabase
      .from("schedule")
      .select("id, start_time, end_time, max_patient, branch_id")
      .eq("doctor_id", Number(form.doctor_id))
      .ilike("day_of_week", `%${dayStr.slice(0,3)}%`)
      .then(({ data }) => {
        setSchedules(data ?? []);
        setLoadingSchedules(false);
      });
  }, [form.doctor_id, form.appointment_date]);
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    if (!form.patient_id || !form.doctor_id || !form.branch_id || !form.appointment_date || !form.appointment_time) {
      setError("Please fill in all required fields."); return;
    }
    setSaving(true);
    try {
      await adminCreateAppointment({
        patient_id:       Number(form.patient_id),
        doctor_id:        Number(form.doctor_id),
        branch_id:        Number(form.branch_id),
        appointment_date: form.appointment_date,
        appointment_time: form.appointment_time,
        reason:           form.reason,
        payment_status:   form.payment_status,
      });
      setForm(empty);
      onCreated();
      onClose();
    } catch (err) {
      setError(err.message ?? "Failed to create appointment.");
    } finally {
      setSaving(false);
    }
  };
  if (!open) return null;
  const inputCls = "w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300 bg-gray-50 text-gray-700";
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.92, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.92, opacity: 0, y: 20 }}
            transition={{ type: "spring", duration: 0.4 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl shadow-2xl w-full max-w-lg my-6 overflow-hidden border border-gray-100"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-900 to-blue-700 text-white px-7 py-5 flex justify-between items-center">
              <div>
                <h3 className="text-lg font-bold">New Appointment</h3>
                <p className="text-blue-200 text-xs mt-0.5">Create a booking on behalf of a patient</p>
              </div>
              <button onClick={onClose} className="text-white/70 hover:text-white transition cursor-pointer"><X size={22} /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-7 space-y-4">
              {error && (
                <div className="flex items-start gap-2 bg-red-50 text-red-600 border border-red-100 rounded-xl px-4 py-3 text-sm">
                  <AlertCircle size={16} className="mt-0.5 shrink-0" />
                  <span>{error}</span>
                </div>
              )}
              {/* Patient */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">Patient *</label>
                <div className="relative">
                  <User size={15} className="absolute left-3 top-3 text-gray-400" />
                  <select value={form.patient_id} onChange={(e) => set("patient_id", e.target.value)}
                    className={`${inputCls} pl-9`} required>
                    <option value="">Select patient…</option>
                    {patients.map((p) => (
                      <option key={p.id} value={p.id}>{p.full_name}{p.phone ? ` — ${p.phone}` : ""}</option>
                    ))}
                  </select>
                </div>
              </div>
              {/* Doctor */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">Doctor *</label>
                <div className="relative">
                  <Stethoscope size={15} className="absolute left-3 top-3 text-gray-400" />
                  <select value={form.doctor_id} onChange={(e) => { set("doctor_id", e.target.value); set("appointment_time", ""); }}
                    className={`${inputCls} pl-9`} required>
                    <option value="">Select doctor…</option>
                    {doctors.map((d) => (
                      <option key={d.id} value={d.id}>{d.full_name}{d.specialization ? ` — ${d.specialization}` : ""}</option>
                    ))}
                  </select>
                </div>
              </div>
              {/* Branch */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">Branch *</label>
                <select value={form.branch_id} onChange={(e) => set("branch_id", e.target.value)} className={inputCls} required>
                  <option value="">Select branch…</option>
                  {branches.map((b) => (
                    <option key={b.id} value={b.id}>{b.branch_name}{b.city ? `, ${b.city}` : ""}</option>
                  ))}
                </select>
              </div>
              {/* Date + Time side by side */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">Date *</label>
                  <input type="date" value={form.appointment_date}
                    min={new Date().toISOString().split("T")[0]}
                    onChange={(e) => { set("appointment_date", e.target.value); set("appointment_time", ""); }}
                    className={inputCls} required />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">Time *</label>
                  {schedules.length > 0 ? (
                    <select value={form.appointment_time} onChange={(e) => set("appointment_time", e.target.value)} className={inputCls} required>
                      <option value="">Pick slot…</option>
                      {schedules.map((s) => (
                        <option key={s.id} value={s.start_time}>{fmtTime(s.start_time)} – {fmtTime(s.end_time)}</option>
                      ))}
                    </select>
                  ) : (
                    <input type="time" value={form.appointment_time} onChange={(e) => set("appointment_time", e.target.value)}
                      className={inputCls}
                      placeholder={loadingSchedules ? "Loading…" : "HH:MM"}
                      required />
                  )}
                </div>
              </div>
              {/* Reason */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">Reason (optional)</label>
                <textarea value={form.reason} onChange={(e) => set("reason", e.target.value)}
                  rows={2} placeholder="Brief reason for visit…"
                  className={`${inputCls} resize-none`} />
              </div>
              {/* Payment status */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">Payment Status</label>
                <select value={form.payment_status} onChange={(e) => set("payment_status", e.target.value)} className={inputCls}>
                  <option value="pending">Pending</option>
                  <option value="completed">Paid</option>
                  <option value="not_paid">Not Paid</option>
                </select>
              </div>
              {/* Actions */}
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={onClose}
                  className="flex-1 py-3 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold text-sm transition">
                  Cancel
                </button>
                <button type="submit" disabled={saving}
                  className="flex-1 py-3 rounded-xl bg-gradient-to-r from-blue-900 to-blue-600 hover:opacity-90 text-white font-semibold text-sm transition flex items-center justify-center gap-2 shadow-lg">
                  {saving ? <><Loader2 size={15} className="animate-spin" /> Creating…</> : <><CalendarPlus size={15} /> Create Booking</>}
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
// ─── Main Page ────────────────────────────────────────────────────────────────
const STATUS_FILTERS  = ["All", "pending", "confirmed", "completed", "cancelled", "rescheduled"];
const PAYMENT_FILTERS = ["All", "completed", "pending", "not_paid", "failed"];
const BookingsPage = () => {
  // ── Data ──────────────────────────────────────────────────────────────────

  const [appointments, setAppointments] = useState([]);
  const [doctors,      setDoctors]      = useState([]);
  const [branches,     setBranches]     = useState([]);
  const [patients,     setPatients]     = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState(null);
  const [saving,       setSaving]       = useState(false);

 // ── Filters ───────────────────────────────────────────────────────────────
  const [search,          setSearch]          = useState("");
  const [statusFilter,    setStatusFilter]    = useState("All");
  const [paymentFilter,   setPaymentFilter]   = useState("All");
  const [doctorFilter,    setDoctorFilter]    = useState("All");
  const [dateFrom,        setDateFrom]        = useState("");
  const [dateTo,          setDateTo]          = useState("");
  // ── Dialogs ───────────────────────────────────────────────────────────────
  const [createOpen,    setCreateOpen]    = useState(false);
  const [confirmDialog, setConfirmDialog] = useState({ open: false });
  // ── Load ──────────────────────────────────────────────────────────────────
  const load = useCallback(async () => {
    try {
      setLoading(true); setError(null);
      const [rows, docs, brs, pts] = await Promise.all([
        getAppointmentsAdmin(1000),
        getDoctors(),
        getBranches(),
        getPatients(),
      ]);
      setAppointments(rows ?? []);
      setDoctors(docs ?? []);
      setBranches(brs ?? []);
      setPatients(pts ?? []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

   useEffect(() => { load(); }, [load]);
  // Real-time subscription

  useEffect(() => {
     const channel = supabase
      .channel("admin-bookings-rt")
      .on("postgres_changes", { event: "*", schema: "public", table: "appointments" }, load)
      .on("postgres_changes", { event: "*", schema: "public", table: "payments" },     load)
      .subscribe();
    return () => supabase.removeChannel(channel);
  }, [load]);
  // ── Filtered rows ─────────────────────────────────────────────────────────


const filtered = useMemo(() => {
   const term = search.toLowerCase();
    return appointments.filter((a) => {
      const pName = (a.patient?.full_name ?? "").toLowerCase();
      const dName = (a.doctor?.full_name  ?? "").toLowerCase();
      const id    = String(a.id ?? "").toLowerCase();
      if (term && !pName.includes(term) && !dName.includes(term) && !id.includes(term)) return false;
      if (statusFilter  !== "All" && a.status !== statusFilter) return false;
      if (doctorFilter  !== "All" && String(a.doctor?.id) !== doctorFilter) return false;
      if (paymentFilter !== "All" && getPaymentStatus(a) !== paymentFilter) return false;
      const dateKey = (a.appointment_date ?? "").split("T")[0];
      if (dateFrom && dateKey < dateFrom) return false;
      if (dateTo   && dateKey > dateTo)   return false;
      return true;

    });
 }, [appointments, search, statusFilter, doctorFilter, paymentFilter, dateFrom, dateTo]);
  // ── Stats ─────────────────────────────────────────────────────────────────
  const stats = useMemo(() => {
    const s = { total: appointments.length, confirmed: 0, pending: 0, cancelled: 0, completed: 0, paid: 0 };
    appointments.forEach((a) => {
      if (a.status === "confirmed")  s.confirmed++;
      if (a.status === "pending")    s.pending++;
      if (a.status === "cancelled")  s.cancelled++;
      if (a.status === "completed")  s.completed++;
      const ps = getPaymentStatus(a);
      if (ps === "completed" || ps === "paid") s.paid++;
    });
    return s;
  }, [appointments]);
  // ── Actions ───────────────────────────────────────────────────────────────
  const doStatusUpdate = async (appt, newStatus) => {
    setSaving(true);
    try {
      await updateAppointmentStatus(appt.id, newStatus);
      setAppointments((prev) =>
        prev.map((a) => a.id === appt.id ? { ...a, status: newStatus } : a)
      );
<<<<<<< HEAD
=======
<<<<<<< Updated upstream
=======
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358

      // ── Fire email notification based on new status (fire-and-forget) ──
      const patientEmail = appt.patient?.email || "";
      const patientName  = appt.patient?.full_name || "Patient";
      const doctorName   = appt.doctor?.full_name || "Doctor";
      const department   = appt.doctor?.specialization || "";
      const branchName   = appt.branch?.branch_name || "";

      if (newStatus === "cancelled" && patientEmail) {
        sendCancelledEmail({
          appointmentId: appt.id,
          patientEmail,
          patientName,
          patientId: appt.patient?.id || null,
          doctorName,
          department,
          appointmentDate: appt.appointment_date,
          appointmentTime: appt.appointment_time,
          branchName,
        });
      }
<<<<<<< HEAD
=======
>>>>>>> Stashed changes
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358
    } catch (err) { alert(err.message); }
    finally { setSaving(false); }
  };
  const doPaymentUpdate = async (appt, newPayStatus) => {
    setSaving(true);
    try {
      await updatePaymentStatus(appt.id, newPayStatus, appt.patient?.id, paymentAmount(appt));
      setAppointments((prev) =>
        prev.map((a) => {
          if (a.id !== appt.id) return a;
          const existingPayments = a.payments ?? [];
          if (existingPayments.length > 0) {
            return { ...a, payments: [{ ...existingPayments[0], payment_status: newPayStatus }] };
          }
          return { ...a, payments: [{ payment_status: newPayStatus }] };
        })
      );
    } catch (err) { alert(err.message); }
    finally { setSaving(false); }
  };
  const handleConfirm = (appt) => {
    setConfirmDialog({
      open: true,
      title: "Confirm Appointment",
      message: `Confirm the appointment for ${appt.patient?.full_name ?? "this patient"} on ${fmt(appt.appointment_date)}?`,
      confirmLabel: "Yes, Confirm",
      confirmClass: "bg-emerald-600 hover:bg-emerald-700",
      onConfirm: async () => { setConfirmDialog({ open: false }); await doStatusUpdate(appt, "confirmed"); },
    });
  };
  const handleCancel = (appt) => {
    setConfirmDialog({
      open: true,
      title: "Cancel Appointment",
      message: `Are you sure you want to cancel the appointment for ${appt.patient?.full_name ?? "this patient"}? This action cannot be undone.`,
      confirmLabel: "Yes, Cancel It",
      confirmClass: "bg-red-600 hover:bg-red-700",
      onConfirm: async () => { setConfirmDialog({ open: false }); await doStatusUpdate(appt, "cancelled"); },
    });
  };
  const handleComplete = (appt) => {
    doStatusUpdate(appt, "completed");
  };
  // ── Print / Export ────────────────────────────────────────────────────────

  const printPage = () => window.print();

   const downloadReport = () => {
    const rows = filtered.map((a) => [
      a.id?.slice(-6)?.toUpperCase() ?? "",
      a.patient?.full_name ?? "",
      a.doctor?.full_name ?? "",
      a.branch?.branch_name ?? "",
      fmt(a.appointment_date),
      fmtTime(a.appointment_time),
      a.status ?? "",
      getPaymentStatus(a),
      `Rs. ${paymentAmount(a)}`,
    ]);
    const header = ["ID","Patient","Doctor","Branch","Date","Time","Status","Payment","Amount"];
    const csv = [header, ...rows].map((r) => r.map((c) => `"${c}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement("a");
    a.href = url; a.download = `bookings-${new Date().toISOString().split("T")[0]}.csv`; a.click();
    URL.revokeObjectURL(url);
  };
 // ─────────────────────────────────────────────────────────────────────────
  // RENDER
  // ─────────────────────────────────────────────────────────────────────────



  return (
    <div className="flex min-h-screen bg-gray-50">
      <div className="fixed top-0 left-0 h-screen w-64 z-50"><Sidebar /></div>

            <div className="ml-64 flex-1 p-6 lg:p-8 max-w-[1400px]">
        {/* ── Page header ── */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
             <h1 className="text-3xl font-extrabold text-gray-800 tracking-tight">Booking Management</h1>
            <p className="text-gray-400 mt-1 text-sm">
              {appointments.length} total appointments · last refreshed {new Date().toLocaleTimeString()}
            </p>
          </div>
          <div className="flex gap-2 flex-wrap">
            <button onClick={load} disabled={loading}
              className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-gray-600 hover:bg-gray-50 text-sm font-medium transition shadow-sm">
              <RefreshCw size={15} className={loading ? "animate-spin" : ""} /> Refresh
            </button>
            <button onClick={printPage}
              className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-gray-600 hover:bg-gray-50 text-sm font-medium transition shadow-sm">
              <Printer size={15} /> Print
            </button>
             <button onClick={downloadReport}
              className="flex items-center gap-2 px-4 py-2.5 bg-gray-800 text-white rounded-xl text-sm font-medium hover:bg-gray-900 transition shadow-sm">
              <FileDown size={15} /> Export CSV
            </button>
            <button onClick={() => setCreateOpen(true)}
              className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-800 to-blue-600 text-white rounded-xl text-sm font-semibold hover:opacity-90 transition shadow-lg">
              <CalendarPlus size={16} /> New Booking
            </button>
          </div>
        </div>

         {/* ── Stat cards ── */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-7">
          {[
              { label: "Total",     value: stats.total,     bg: "bg-gray-800  text-white" },
            { label: "Pending",   value: stats.pending,   bg: "bg-amber-500 text-white" },
            { label: "Confirmed", value: stats.confirmed, bg: "bg-emerald-500 text-white" },
            { label: "Completed", value: stats.completed, bg: "bg-blue-600  text-white" },
            { label: "Cancelled", value: stats.cancelled, bg: "bg-red-500   text-white" },
            { label: "Paid",      value: stats.paid,      bg: "bg-teal-500  text-white" },
          ].map(({ label, value, bg }) => (
             <div key={label}
              className={`${bg} rounded-2xl px-4 py-4 flex flex-col shadow-sm`}>
              <span className="text-2xl font-extrabold">{value}</span>
              <span className="text-xs font-semibold opacity-80 mt-0.5">{label}</span>
            </div>
          ))}
        </div>

        {/* ── Filters ── */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 mb-5">
          <div className="flex flex-col gap-4">
            {/* Row 1: Search + Doctor filter */}
            <div className="flex flex-col sm:flex-row gap-3">
              {/* Search */}
              <div className="flex items-center gap-2 flex-1 bg-gray-50 border border-gray-200 px-3 py-2.5 rounded-xl">
                <Search size={15} className="text-gray-400 shrink-0" />
                <input type="text" placeholder="Search patient, doctor, or ID…"
                  value={search} onChange={(e) => setSearch(e.target.value)}
                  className="flex-1 bg-transparent outline-none text-sm text-gray-700 min-w-0" />
                {search && <button onClick={() => setSearch("")}><X size={14} className="text-gray-400 hover:text-gray-600" /></button>}
              </div>
              {/* Doctor dropdown */}
              <div className="relative min-w-[180px]">
                <Stethoscope size={14} className="absolute left-3 top-3.5 text-gray-400 pointer-events-none" />
                <select value={doctorFilter} onChange={(e) => setDoctorFilter(e.target.value)}
                  className="w-full appearance-none border border-gray-200 rounded-xl bg-gray-50 pl-9 pr-8 py-2.5 text-sm font-medium text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-300 cursor-pointer">
                  <option value="All">All Doctors</option>
                  {doctors.map((d) => <option key={d.id} value={String(d.id)}>{d.full_name}</option>)}
                </select>
                <ChevronDown size={14} className="absolute right-3 top-3.5 text-gray-400 pointer-events-none" />
              </div>
              {/* Date range */}
              <div className="flex items-center gap-2">
                <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)}
                  className="border border-gray-200 rounded-xl bg-gray-50 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300 text-gray-600 w-36" />
                <span className="text-gray-400 text-xs font-medium">to</span>
                <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)}
                  className="border border-gray-200 rounded-xl bg-gray-50 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300 text-gray-600 w-36" />
                {(dateFrom || dateTo) && (
                  <button onClick={() => { setDateFrom(""); setDateTo(""); }}
                    className="text-gray-400 hover:text-gray-600 transition"><X size={14} /></button>
                )}
              </div>
            </div>
            {/* Row 2: Status + Payment chips */}
            <div className="flex flex-wrap gap-2 items-center">
              <div className="flex items-center gap-1.5 mr-1">
                <Filter size={13} className="text-gray-400" />
                <span className="text-xs text-gray-400 font-semibold uppercase tracking-wide">Status:</span>
              </div>
              {STATUS_FILTERS.map((s) => (
                <button key={s} onClick={() => setStatusFilter(s)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                    statusFilter === s
                      ? "bg-blue-600 text-white shadow-sm"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}>
                  {s}
                </button>
              ))}
              <div className="flex items-center gap-1.5 ml-3 mr-1">
                <BadgeDollarSign size={13} className="text-gray-400" />
                <span className="text-xs text-gray-400 font-semibold uppercase tracking-wide">Payment:</span>
              </div>
              {PAYMENT_FILTERS.map((p) => (
                <button key={p} onClick={() => setPaymentFilter(p)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                    paymentFilter === p
                      ? "bg-teal-600 text-white shadow-sm"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}>
                  {p === "completed" ? "Paid" : p === "not_paid" ? "Not Paid" : p}
                </button>
              ))}
              {(statusFilter !== "All" || paymentFilter !== "All" || doctorFilter !== "All" || search || dateFrom || dateTo) && (
                <button
                  onClick={() => { setStatusFilter("All"); setPaymentFilter("All"); setDoctorFilter("All"); setSearch(""); setDateFrom(""); setDateTo(""); }}
                  className="ml-auto text-xs text-red-500 hover:text-red-700 font-semibold transition flex items-center gap-1">
                  <XCircle size={13} /> Clear all
                </button>
              )}
            </div>
          </div>
         
        </div>
                {/* ── Table ── */}
        {loading ? (
          <div className="flex justify-center items-center py-32 text-gray-400 gap-3">
            <Loader2 className="animate-spin" size={30} />
            <span className="text-sm font-medium">Loading bookings…</span>
         </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-24 text-red-400 gap-3">
            <AlertCircle size={36} />
            <p className="text-sm font-medium">{error}</p>
            <button onClick={load} className="text-blue-600 text-sm underline font-medium">Retry</button>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full text-left min-w-[900px]">
                   <thead>
                  <tr className="bg-gray-50 border-b border-gray-100">
                    {["ID","Patient","Doctor","Branch","Date & Time","Appt. Status","Payment","Amount","Actions"].map((h) => (
                      <th key={h} className="px-5 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filtered.length === 0 ? (
                    <tr>
                        <td colSpan={9} className="text-center py-20 text-gray-300">
                        <Calendar size={52} className="mx-auto mb-3" />
                        <p className="text-sm font-medium">No appointments match your filters</p>
                      </td>
                    </tr>
                  
                ) : filtered.map((appt, idx) => {
                    const ps = getPaymentStatus(appt);
                    const isCancelled = appt.status === "cancelled";
                    return (
                      <motion.tr key={appt.id}
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                        transition={{ delay: Math.min(idx * 0.01, 0.3) }}
                        className={`hover:bg-gray-50 transition-colors ${isCancelled ? "opacity-60" : ""}`}
                      >
                        {/* ID */}
<<<<<<< HEAD
=======
<<<<<<< Updated upstream
                        <td className="px-5 py-4">
                          <span className="text-xs font-mono font-bold text-gray-500 bg-gray-100 px-2 py-1 rounded-lg">
                            {appt.id?.slice(-6)?.toUpperCase() ?? "—"}
                          </span>
                        </td>
=======
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358
<td className="px-5 py-4">
  <span className="text-xs font-mono font-bold text-gray-500 bg-gray-100 px-2 py-1 rounded-lg">
    {appt.id ? String(appt.id).slice(-6).toUpperCase() : "—"}
  </span>
</td>
<<<<<<< HEAD
=======
>>>>>>> Stashed changes
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358
                        {/* Patient */}
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 text-white flex items-center justify-center text-xs font-bold shrink-0">
                              {(appt.patient?.full_name?.[0] ?? "?").toUpperCase()}
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-gray-800 whitespace-nowrap">{appt.patient?.full_name ?? "Unknown"}</p>
                              <p className="text-xs text-gray-400">{appt.patient?.phone ?? appt.patient?.email ?? ""}</p>
                            </div>
                          </div>
                        </td>
                        {/* Doctor */}
                        <td className="px-5 py-4">
                          <p className="text-sm font-semibold text-gray-700 whitespace-nowrap">{appt.doctor?.full_name ?? "—"}</p>
                          <p className="text-xs text-gray-400">{appt.doctor?.specialization ?? ""}</p>
                        </td>
                        {/* Branch */}
                        <td className="px-5 py-4">
                          <p className="text-sm text-gray-600 whitespace-nowrap">{appt.branch?.branch_name ?? "—"}</p>
                          <p className="text-xs text-gray-400">{appt.branch?.city ?? ""}</p>
                        </td>
                        {/* Date & Time */}
                        <td className="px-5 py-4">
                          <p className="text-sm font-semibold text-gray-700 whitespace-nowrap">{fmt(appt.appointment_date)}</p>
                          <p className="text-xs text-gray-400 flex items-center gap-1">
                            <Clock size={10} /> {fmtTime(appt.appointment_time)}
                          </p>
                        </td>
                        {/* Status */}
                        <td className="px-5 py-4"><StatusBadge status={appt.status} /></td>
                        {/* Payment */}
                        <td className="px-5 py-4"><PayBadge status={ps} /></td>
                        {/* Amount */}
                        <td className="px-5 py-4">
                          <p className="text-sm font-semibold text-gray-700">Rs. {paymentAmount(appt)}</p>
                        </td>
                        {/* Actions */}
                        <td className="px-5 py-4">
                          <ActionMenu
                            appt={appt}
                            onConfirm={handleConfirm}
                            onCancel={handleCancel}
                            onComplete={handleComplete}
                            onPayment={doPaymentUpdate}
                            saving={saving}
                          />
                        </td>
                      </motion.tr>
                    );
                  })}

                </tbody>
              </table>
            </div>
            {filtered.length > 0 && (
               <div className="px-5 py-3 border-t border-gray-50 flex items-center justify-between">
                <span className="text-xs text-gray-400 font-medium">
                  Showing <strong className="text-gray-600">{filtered.length}</strong> of <strong className="text-gray-600">{appointments.length}</strong> bookings
                </span>
                {saving && (
                  <span className="text-xs text-blue-600 flex items-center gap-1.5">
                    <Loader2 size={12} className="animate-spin" /> Saving…
                  </span>
                )}
              </div>
            )}
          </div>
        )}
      </div>
      {/* ── Create modal ── */}
      <CreateModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={load}
        doctors={doctors}
        branches={branches}
        patients={patients}
      />
      {/* ── Confirm dialog ── */}
      <ConfirmDialog
        open={confirmDialog.open}
        title={confirmDialog.title}
        message={confirmDialog.message}
        confirmLabel={confirmDialog.confirmLabel}
        confirmClass={confirmDialog.confirmClass}
        onConfirm={confirmDialog.onConfirm}
        onCancel={() => setConfirmDialog({ open: false })}
      />
    </div>
  );
};
export default BookingsPage;

