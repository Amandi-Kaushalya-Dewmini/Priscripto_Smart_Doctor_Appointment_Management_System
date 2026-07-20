// src/pages/admin/DoctorSchedulesPage.jsx
// Full Doctor Schedule Management — Admin Panel
import React, { useState, useEffect, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CalendarDays, Clock, Plus, Trash2, Pencil, X, Loader2,
  AlertCircle, RefreshCw, Check, Filter, ToggleLeft, ToggleRight,
  CheckCircle2, XCircle, Hash, Users, Layers,
} from "lucide-react";
import Sidebar from "../../components/admin/Sidebar";
import {
  getDoctors, getBranches,
  createDoctorSchedule, updateDoctorSchedule, deleteDoctorSchedule,
  toggleDoctorScheduleStatus, fetchAppointments,
  validateSchedulePayload, checkScheduleConflicts,
} from "../../lib/api";
import {
  generateTimeSlots, getScheduleSlotStats,
  validateScheduleForm, fmtTime,
} from "../../lib/scheduleHelpers";
import { supabase } from "../../lib/supabase";

// ─── Constants ────────────────────────────────────────────────────────────────
const DAYS = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];

const BLANK_FORM = {
  doctor_id: "",
  branch_id: "",
  available_date: "",
  start_time: "09:00",
  end_time: "17:00",
  slot_duration: 30,
  max_patients: 10,
  is_active: true,
};

// ─── Component ────────────────────────────────────────────────────────────────
const DoctorSchedulesPage = () => {
  // ── Data states ──────────────────────────────────────────────────────────────
  const [schedules,    setSchedules]    = useState([]);
  const [doctors,      setDoctors]      = useState([]);
  const [branches,     setBranches]     = useState([]);
  const [appointments, setAppointments] = useState([]); // all appts for currently-filtered doctor+branch
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState(null);

  // ── Filters ──────────────────────────────────────────────────────────────────
  const [doctorFilter, setDoctorFilter] = useState("all");
  const [branchFilter, setBranchFilter] = useState("all");

  // ── Form / Modal ──────────────────────────────────────────────────────────────
  const [showModal,  setShowModal]  = useState(false);
  const [editTarget, setEditTarget] = useState(null); // schedule row being edited
  const [form,       setForm]       = useState(BLANK_FORM);
  const [saving,     setSaving]     = useState(false);
  const [formError,  setFormError]  = useState(null);

  // ── Delete confirm ────────────────────────────────────────────────────────────
  const [deleteId, setDeleteId] = useState(null);

  // ── Toggling status ───────────────────────────────────────────────────────────
  const [togglingId, setTogglingId] = useState(null);

  // ─── Load all data ──────────────────────────────────────────────────────────
  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const [docsData, branchesData] = await Promise.all([
        getDoctors(),
        getBranches(),
      ]);
      setDoctors(docsData || []);
      setBranches(branchesData || []);

      const { data: scheds, error: schedsError } = await supabase
        .from("doctor_schedules")
        .select(`
          *,
          doctor:doctor_id ( id, full_name, specialization ),
          branch:branch_id ( id, branch_name )
        `)
        .order("available_date", { ascending: true });

      if (schedsError) throw schedsError;
      setSchedules(scheds || []);
    } catch (err) {
      console.error("loadData error:", err);
      setError(err.message || "Failed to load data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  // ─── Realtime subscription on doctor_schedules ────────────────────────────
  useEffect(() => {
    const ch = supabase
      .channel("admin-schedules-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "doctor_schedules" }, () => {
        // Re-fetch schedules (not full loadData — doctors/branches don't change often)
        supabase
          .from("doctor_schedules")
          .select(`*, doctor:doctor_id(id,full_name,specialization), branch:branch_id(id,branch_name)`)
          .order("available_date", { ascending: true })
          .then(({ data }) => { if (data) setSchedules(data); });
      })
      .subscribe();
    return () => supabase.removeChannel(ch);
  }, []);

  // ─── Load appointments when filter changes ────────────────────────────────
  useEffect(() => {
    if (doctorFilter === "all" || branchFilter === "all") {
      setAppointments([]);
      return;
    }
    fetchAppointments(doctorFilter, branchFilter)
      .then(data => setAppointments(data || []))
      .catch(err => console.error("fetchAppointments error:", err));
  }, [doctorFilter, branchFilter]);

  // ─── Filtered schedule list ───────────────────────────────────────────────
  const filteredSchedules = useMemo(() =>
    schedules.filter(s => {
      const matchDoc    = doctorFilter === "all" || String(s.doctor_id) === String(doctorFilter);
      const matchBranch = branchFilter === "all" || String(s.branch_id) === String(branchFilter);
      return matchDoc && matchBranch;
    }),
    [schedules, doctorFilter, branchFilter]
  );

  // ─── Modal: open add ──────────────────────────────────────────────────────
  const openAdd = () => {
    setEditTarget(null);
    setForm({
      ...BLANK_FORM,
      doctor_id: doctors[0]?.id ?? "",
      branch_id: branches[0]?.id ?? "",
    });
    setFormError(null);
    setShowModal(true);
  };

  // ─── Modal: open edit ─────────────────────────────────────────────────────
  const openEdit = (sched) => {
    setEditTarget(sched);
    setForm({
      doctor_id:      sched.doctor_id      ?? "",
      branch_id:      sched.branch_id      ?? "",
      available_date: sched.available_date ?? "",
      start_time:     (sched.start_time    ?? "09:00").slice(0, 5),
      end_time:       (sched.end_time      ?? "17:00").slice(0, 5),
      slot_duration:  sched.slot_duration  ?? 30,
      max_patients:   sched.max_patients   ?? 10,
      is_active:      sched.is_active      ?? true,
    });
    setFormError(null);
    setShowModal(true);
  };

  // ─── Save (create or update) ──────────────────────────────────────────────
  const handleSave = async (e) => {
    e.preventDefault();

    // 1. Pure field validation
    const fieldErr = validateScheduleForm(form);
    if (fieldErr) { setFormError(fieldErr); return; }

    // Also run api-level validation (same checks, belt-and-suspenders)
    const apiFieldErr = validateSchedulePayload(form);
    if (apiFieldErr) { setFormError(apiFieldErr); return; }

    try {
      setSaving(true);
      setFormError(null);

      // 2. Overlap / duplicate check (async, hits Supabase)
      const conflictMsg = await checkScheduleConflicts(form, editTarget?.id ?? null);
      if (conflictMsg) { setFormError(conflictMsg); return; }

      // 3. Build payload
      const payload = {
        doctor_id:      parseInt(form.doctor_id,     10),
        branch_id:      parseInt(form.branch_id,     10),
        available_date: form.available_date,
        day_of_week:    new Date(form.available_date).getDay(),
        start_time:     form.start_time,
        end_time:       form.end_time,
        slot_duration:  parseInt(form.slot_duration, 10),
        max_patients:   parseInt(form.max_patients,  10),
        is_active:      form.is_active,
        updated_at:     new Date().toISOString(),
      };

      if (editTarget) {
        await updateDoctorSchedule(editTarget.id, payload);
      } else {
        payload.created_at = new Date().toISOString();
        await createDoctorSchedule(payload);
      }

      setShowModal(false);
      loadData();
    } catch (err) {
      console.error("handleSave error:", err);
      setFormError(err.message || "Failed to save schedule.");
    } finally {
      setSaving(false);
    }
  };

  // ─── Toggle active/inactive ───────────────────────────────────────────────
  const handleToggle = async (sched) => {
    try {
      setTogglingId(sched.id);
      await toggleDoctorScheduleStatus(sched.id, !sched.is_active);
      setSchedules(prev =>
        prev.map(s =>
          s.id === sched.id
            ? { ...s, is_active: !s.is_active }
            : s
        )
      );
    } catch (err) {
      alert("Failed to toggle schedule: " + err.message);
    } finally {
      setTogglingId(null);
    }
  };

  // ─── Delete ───────────────────────────────────────────────────────────────
  const handleDelete = async (id) => {
    try {
      await deleteDoctorSchedule(id);
      setDeleteId(null);
      setSchedules(prev => prev.filter(s => s.id !== id));
    } catch (err) {
      alert("Failed to delete: " + err.message);
    }
  };

  // ─── Preview slots in form ────────────────────────────────────────────────
  const previewSlots = useMemo(() =>
    generateTimeSlots(form.start_time, form.end_time, form.slot_duration),
    [form.start_time, form.end_time, form.slot_duration]
  );

  // ─── Render ───────────────────────────────────────────────────────────────
  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar */}
      <div className="fixed top-0 left-0 h-screen w-64 z-50">
        <Sidebar />
      </div>

      {/* Main */}
      <div className="ml-64 flex-1 p-6 lg:p-8 overflow-x-hidden">

        {/* ── Header ── */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
              <CalendarDays className="text-blue-600" size={28} />
              Doctor Schedules
            </h1>
            <p className="text-gray-500 mt-1 text-sm">
              Manage available dates, working hours, and slot configuration for each doctor.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={loadData}
              className="p-2.5 rounded-xl bg-white border border-gray-200 hover:bg-gray-50 text-gray-500 transition-all cursor-pointer"
              title="Refresh"
            >
              <RefreshCw size={16} />
            </button>
            <button
              onClick={openAdd}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl shadow-sm transition-all text-sm font-semibold cursor-pointer"
            >
              <Plus size={16} /> Add Schedule
            </button>
          </div>
        </div>

        {/* ── Stats bar ── */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          {[
            { label: "Total Schedules",  value: schedules.length,                               color: "text-blue-600   bg-blue-50",   Icon: Layers },
            { label: "Active",           value: schedules.filter(s => s.is_active).length,      color: "text-emerald-600 bg-emerald-50", Icon: CheckCircle2 },
            { label: "Inactive",         value: schedules.filter(s => !s.is_active).length,     color: "text-red-500    bg-red-50",    Icon: XCircle },
            { label: "Showing",          value: filteredSchedules.length,                       color: "text-violet-600 bg-violet-50", Icon: Filter },
          ].map(({ label, value, color, Icon }) => (
            <div key={label} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
                <Icon size={18} />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-800">{value}</p>
                <p className="text-xs text-gray-400">{label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* ── Filter bar ── */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 mb-6 flex flex-col sm:flex-row gap-4 items-center">
          <div className="flex items-center gap-2 text-gray-400">
            <Filter size={16} />
            <span className="text-sm font-semibold">Filter:</span>
          </div>
          <div className="flex flex-1 flex-wrap gap-3">
            <select
              value={doctorFilter}
              onChange={e => setDoctorFilter(e.target.value)}
              className="text-sm border border-gray-200 rounded-xl px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-blue-300 font-medium text-gray-700 cursor-pointer min-w-[180px]"
            >
              <option value="all">All Doctors</option>
              {doctors.map(d => <option key={d.id} value={d.id}>{d.full_name}</option>)}
            </select>
            <select
              value={branchFilter}
              onChange={e => setBranchFilter(e.target.value)}
              className="text-sm border border-gray-200 rounded-xl px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-blue-300 font-medium text-gray-700 cursor-pointer min-w-[180px]"
            >
              <option value="all">All Branches</option>
              {branches.map(b => <option key={b.id} value={b.id}>{b.branch_name}</option>)}
            </select>
          </div>
        </div>

        {/* ── Table / States ── */}
        {loading ? (
          <div className="flex justify-center items-center py-24 gap-3 text-gray-400 bg-white rounded-2xl border border-gray-100 shadow-sm">
            <Loader2 className="animate-spin" size={28} />
            <span className="text-sm">Loading schedules…</span>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center py-24 gap-2 text-red-400 bg-white rounded-2xl border border-gray-100 shadow-sm">
            <AlertCircle size={36} />
            <p className="text-sm">{error}</p>
            <button onClick={loadData} className="text-blue-600 text-sm underline">Retry</button>
          </div>
        ) : filteredSchedules.length === 0 ? (
          <div className="flex flex-col items-center py-24 gap-3 text-gray-300 bg-white rounded-2xl border border-gray-100 shadow-sm">
            <CalendarDays size={56} className="opacity-40" />
            <p className="text-sm font-medium text-gray-400">No schedules found</p>
            <button onClick={openAdd} className="text-blue-600 text-sm font-semibold hover:underline cursor-pointer">
              Add first schedule →
            </button>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    <th className="px-5 py-4">Doctor</th>
                    <th className="px-5 py-4">Branch</th>
                    <th className="px-5 py-4">Date</th>
                    <th className="px-5 py-4">Day</th>
                    <th className="px-5 py-4">Working Hours</th>
                    <th className="px-5 py-4 text-center">
                      <div className="flex items-center justify-center gap-1"><Hash size={12}/>Slots</div>
                    </th>
                    <th className="px-5 py-4 text-center">
                      <div className="flex items-center justify-center gap-1"><Users size={12}/>Booked</div>
                    </th>
                    <th className="px-5 py-4 text-center">Remaining</th>
                    <th className="px-5 py-4 text-center">Status</th>
                    <th className="px-5 py-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filteredSchedules.map(sched => {
                    // Compute slot stats using appointments already loaded (or empty array)
                    const appts = (doctorFilter === "all" || branchFilter === "all") ? [] : appointments;
                    const stats = getScheduleSlotStats(sched, appts);

                    return (
                      <tr key={sched.id} className="hover:bg-gray-50 transition-colors">
                        {/* Doctor */}
                        <td className="px-5 py-4">
                          <p className="text-sm font-semibold text-gray-800">{sched.doctor?.full_name ?? "—"}</p>
                          <p className="text-xs text-gray-400">{sched.doctor?.specialization ?? ""}</p>
                        </td>
                        {/* Branch */}
                        <td className="px-5 py-4 text-sm text-gray-600">{sched.branch?.branch_name ?? "—"}</td>
                        {/* Date */}
                        <td className="px-5 py-4">
                          <span className="text-sm font-semibold text-gray-700">
                            {sched.available_date
                              ? new Date(sched.available_date + "T00:00").toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })
                              : "—"}
                          </span>
                        </td>
                        {/* Day of week */}
                        <td className="px-5 py-4 text-sm text-gray-500">
                          {sched.available_date ? DAYS[new Date(sched.available_date + "T00:00").getDay()] : "—"}
                        </td>
                        {/* Working hours */}
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-1.5 text-sm text-gray-600">
                            <Clock size={13} className="text-gray-400 shrink-0" />
                            {fmtTime(sched.start_time)} – {fmtTime(sched.end_time)}
                            <span className="ml-1 text-xs text-gray-400">({sched.slot_duration} min)</span>
                          </div>
                        </td>
                        {/* Total slots */}
                        <td className="px-5 py-4 text-center">
                          <span className="text-sm font-bold text-gray-700">{stats.totalSlots}</span>
                        </td>
                        {/* Booked */}
                        <td className="px-5 py-4 text-center">
                          <span className={`text-sm font-bold ${stats.bookedSlots > 0 ? "text-amber-600" : "text-gray-400"}`}>
                            {doctorFilter === "all" || branchFilter === "all" ? "—" : stats.bookedSlots}
                          </span>
                        </td>
                        {/* Remaining */}
                        <td className="px-5 py-4 text-center">
                          {doctorFilter === "all" || branchFilter === "all" ? (
                            <span className="text-gray-400 text-sm">—</span>
                          ) : (
                            <span className={`inline-flex items-center justify-center px-2.5 py-1 rounded-full text-xs font-bold
                              ${stats.remainingSlots === 0 ? "bg-red-100 text-red-600" : "bg-emerald-100 text-emerald-700"}`}>
                              {stats.remainingSlots}
                            </span>
                          )}
                        </td>
                        {/* Status badge */}
                        <td className="px-5 py-4 text-center">
                          <button
                            onClick={() => handleToggle(sched)}
                            disabled={togglingId === sched.id}
                            title={sched.is_active ? "Click to disable" : "Click to enable"}
                            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer
                              ${sched.is_active
                                ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
                                : "bg-gray-100 text-gray-500 hover:bg-gray-200"}`}
                          >
                            {togglingId === sched.id
                              ? <Loader2 size={12} className="animate-spin" />
                              : sched.is_active
                                ? <ToggleRight size={14} />
                                : <ToggleLeft size={14} />}
                            {sched.is_active ? "Active" : "Inactive"}
                          </button>
                        </td>
                        {/* Actions */}
                        <td className="px-5 py-4 text-center">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() => openEdit(sched)}
                              className="p-2 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-600 transition-colors cursor-pointer"
                              title="Edit"
                            >
                              <Pencil size={14} />
                            </button>
                            <button
                              onClick={() => setDeleteId(sched.id)}
                              className="p-2 rounded-lg bg-red-50 hover:bg-red-100 text-red-500 transition-colors cursor-pointer"
                              title="Delete"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="border-t border-gray-50 px-5 py-3 text-xs text-gray-400">
              Showing {filteredSchedules.length} schedule{filteredSchedules.length !== 1 ? "s" : ""}.
              {(doctorFilter === "all" || branchFilter === "all") && " Select a specific Doctor & Branch to see booked/remaining counts."}
            </div>
          </div>
        )}
      </div>

      {/* ══════════════════════════════════════════════════════════════════
          ADD / EDIT MODAL
      ══════════════════════════════════════════════════════════════════ */}
      <AnimatePresence>
        {showModal && (
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 16 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 16 }}
              className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden"
              onClick={e => e.stopPropagation()}
            >
              {/* Modal header */}
              <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                    <CalendarDays size={20} />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold">{editTarget ? "Edit Schedule" : "New Schedule"}</h2>
                    <p className="text-xs opacity-75">
                      {editTarget ? "Modify existing schedule settings" : "Configure a new availability slot"}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowModal(false)}
                  className="w-8 h-8 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center transition-all cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Modal body */}
              <form onSubmit={handleSave} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">

                {/* Form error */}
                {formError && (
                  <div className="flex items-start gap-2 bg-red-50 border border-red-100 text-red-600 text-sm px-4 py-3 rounded-xl">
                    <AlertCircle size={16} className="mt-0.5 shrink-0" />
                    <span>{formError}</span>
                  </div>
                )}

                {/* Doctor */}
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
                    Doctor *
                  </label>
                  <select
                    value={form.doctor_id}
                    onChange={e => setForm(f => ({ ...f, doctor_id: e.target.value }))}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-400 bg-white"
                    required
                  >
                    <option value="">Select a doctor</option>
                    {doctors.map(d => (
                      <option key={d.id} value={d.id}>{d.full_name}</option>
                    ))}
                  </select>
                </div>

                {/* Branch */}
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
                    Branch *
                  </label>
                  <select
                    value={form.branch_id}
                    onChange={e => setForm(f => ({ ...f, branch_id: e.target.value }))}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-400 bg-white"
                    required
                  >
                    <option value="">Select a branch</option>
                    {branches.map(b => (
                      <option key={b.id} value={b.id}>{b.branch_name}</option>
                    ))}
                  </select>
                </div>

                {/* Available Date */}
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
                    Available Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={form.available_date}
                    min={new Date().toISOString().split("T")[0]}
                    onChange={e => setForm(f => ({ ...f, available_date: e.target.value }))}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-400 bg-white"
                  />
                </div>

                {/* Start / End times */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
                      Start Time *
                    </label>
                    <input
                      type="time"
                      required
                      value={form.start_time}
                      onChange={e => setForm(f => ({ ...f, start_time: e.target.value }))}
                      className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-400 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
                      End Time *
                    </label>
                    <input
                      type="time"
                      required
                      value={form.end_time}
                      onChange={e => setForm(f => ({ ...f, end_time: e.target.value }))}
                      className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-400 bg-white"
                    />
                  </div>
                </div>

                {/* Slot duration / Max patients */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
                      Slot Duration (min) *
                    </label>
                    <input
                      type="number"
                      required
                      min="5"
                      max="240"
                      value={form.slot_duration}
                      onChange={e => setForm(f => ({ ...f, slot_duration: e.target.value }))}
                      className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-400 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
                      Max Patients *
                    </label>
                    <input
                      type="number"
                      required
                      min="1"
                      value={form.max_patients}
                      onChange={e => setForm(f => ({ ...f, max_patients: e.target.value }))}
                      className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-400 bg-white"
                    />
                  </div>
                </div>

                {/* Slot preview */}
                {previewSlots.length > 0 && (
                  <div className="bg-blue-50 rounded-2xl p-4 border border-blue-100">
                    <p className="text-xs font-semibold text-blue-600 mb-2">
                      Preview — {previewSlots.length} slot{previewSlots.length !== 1 ? "s" : ""} will be generated
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {previewSlots.map(slot => (
                        <span key={slot} className="bg-white text-blue-700 text-xs font-medium px-2.5 py-1 rounded-lg border border-blue-200">
                          {fmtTime(slot)}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Active toggle */}
                <div className="flex items-center gap-3 pt-1">
                  <input
                    type="checkbox"
                    id="is_active_chk"
                    checked={form.is_active}
                    onChange={e => setForm(f => ({ ...f, is_active: e.target.checked }))}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded cursor-pointer"
                  />
                  <label htmlFor="is_active_chk" className="text-sm font-semibold text-gray-700 cursor-pointer select-none">
                    Schedule is active — patients can book this date
                  </label>
                </div>

                {/* Footer buttons */}
                <div className="flex gap-3 pt-4 border-t border-gray-50">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="flex-1 py-3 rounded-xl border border-gray-200 text-gray-600 text-sm font-semibold hover:bg-gray-50 transition-all cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex-1 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-60 transition-all cursor-pointer"
                  >
                    {saving ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
                    {saving ? "Saving…" : editTarget ? "Update Schedule" : "Create Schedule"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ══════════════════════════════════════════════════════════════════
          DELETE CONFIRMATION MODAL
      ══════════════════════════════════════════════════════════════════ */}
      <AnimatePresence>
        {deleteId && (
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setDeleteId(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl shadow-2xl w-full max-w-sm p-7 text-center"
              onClick={e => e.stopPropagation()}
            >
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Trash2 className="text-red-500" size={28} />
              </div>
              <h3 className="text-lg font-bold text-gray-800 mb-2">Delete This Schedule?</h3>
              <p className="text-sm text-gray-500 mb-6">
                This date will be permanently removed and patients will no longer be able to book it.
                Existing appointments linked to this schedule are not deleted.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setDeleteId(null)}
                  className="flex-1 py-3 rounded-xl border border-gray-200 text-gray-600 text-sm font-semibold hover:bg-gray-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleDelete(deleteId)}
                  className="flex-1 py-3 rounded-xl bg-red-500 hover:bg-red-600 text-white text-sm font-semibold transition-all cursor-pointer"
                >
                  Yes, Delete
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default DoctorSchedulesPage;
