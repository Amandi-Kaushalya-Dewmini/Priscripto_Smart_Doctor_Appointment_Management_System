// src/pages/admin/AdminBranchPage.jsx
import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Building2, MapPin, Phone, Mail, Clock, Search,
  Plus, Trash2, Pencil, X, Loader2, AlertCircle,
  RefreshCw, ChevronRight, Users, CalendarDays, Check,
} from "lucide-react";
import Sidebar from "../../components/admin/Sidebar";
import { getBranches, createBranch, updateBranch, deleteBranch } from "../../lib/api";

/* ── compact time formatter ── */
const fmtTime = (t) => {
  if (!t) return "—";
  const [h, m] = t.split(":");
  const hh = parseInt(h, 10);
  return `${hh % 12 || 12}:${m} ${hh < 12 ? "AM" : "PM"}`;
};

/* ── branch card gradient pool ── */
const GRADIENTS = [
  "from-blue-500   to-indigo-600",
  "from-emerald-500 to-teal-600",
  "from-violet-500  to-purple-600",
  "from-amber-500   to-orange-600",
  "from-rose-500    to-pink-600",
  "from-cyan-500    to-sky-600",
];
const pickGradient = (id) => GRADIENTS[id % GRADIENTS.length];

/* ── blank form ── */
const BLANK = { branch_name: "", city: "", address: "", contact_number: "", email: "", opening_time: "08:00", closing_time: "18:00" };

/* ══════════════════════════════════════════════════════════════════ */
const AdminBranchPage = () => {
  const [branches,  setBranches]  = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [error,     setError]     = useState(null);
  const [search,    setSearch]    = useState("");
  const [showForm,  setShowForm]  = useState(false);
  const [editTarget,setEditTarget]= useState(null);   // branch being edited
  const [form,      setForm]      = useState(BLANK);
  const [saving,    setSaving]    = useState(false);
  const [formError, setFormError] = useState(null);
  const [deleteId,  setDeleteId]  = useState(null);
  const [selected,  setSelected]  = useState(null);  // detail view

  const load = useCallback(async () => {
    try { setLoading(true); setError(null); setBranches(await getBranches()); }
    catch (err) { setError(err.message); }
    finally     { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  /* ── filter ── */
  const filtered = branches.filter(b =>
    (b.branch_name || "").toLowerCase().includes(search.toLowerCase()) ||
    (b.city        || "").toLowerCase().includes(search.toLowerCase())
  );

  /* ── open add / edit ── */
  const openAdd = () => { setEditTarget(null); setForm(BLANK); setFormError(null); setShowForm(true); };
  const openEdit = (b) => { setEditTarget(b); setForm({ branch_name: b.branch_name || "", city: b.city || "", address: b.address || "", contact_number: b.contact_number || "", email: b.email || "", opening_time: b.opening_time?.slice(0,5) || "08:00", closing_time: b.closing_time?.slice(0,5) || "18:00" }); setFormError(null); setShowForm(true); };

  /* ── save ── */
  const handleSave = async () => {
    if (!form.branch_name.trim() || !form.city.trim()) {
      setFormError("Branch name and city are required."); return;
    }
    try {
      setSaving(true); setFormError(null);
      if (editTarget) {
        const updated = await updateBranch(editTarget.id, form);
        setBranches(prev => prev.map(b => b.id === editTarget.id ? updated : b));
      } else {
        const created = await createBranch(form);
        setBranches(prev => [created, ...prev]);
      }
      setShowForm(false);
    } catch (err) { setFormError(err.message); }
    finally       { setSaving(false); }
  };

  /* ── delete ── */
  const handleDelete = async (id) => {
    try {
      await deleteBranch(id);
      setBranches(prev => prev.filter(b => b.id !== id));
      if (selected?.id === id) setSelected(null);
    } catch (err) { alert("Delete failed: " + err.message); }
    finally { setDeleteId(null); }
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar */}
      <div className="fixed top-0 left-0 h-screen w-64 z-50"><Sidebar /></div>

      <div className="ml-64 flex-1 p-6 lg:p-8">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Branch Management</h1>
            <p className="text-gray-500 mt-1 text-sm">{branches.length} branch{branches.length !== 1 ? "es" : ""} registered</p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={load} className="p-2.5 rounded-xl bg-white border border-gray-200 hover:bg-gray-50 text-gray-500 transition-all">
              <RefreshCw size={16} />
            </button>
            <button onClick={openAdd}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl shadow-sm transition-all text-sm font-semibold">
              <Plus size={16} /> Add Branch
            </button>
          </div>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          {[
            { label: "Total Branches", value: branches.length, Icon: Building2, color: "text-blue-600 bg-blue-50" },
            { label: "Cities Covered", value: new Set(branches.map(b => b.city).filter(Boolean)).size, Icon: MapPin, color: "text-emerald-600 bg-emerald-50" },
            { label: "Active Today",   value: branches.length, Icon: CalendarDays, color: "text-violet-600 bg-violet-50" },
          ].map(({ label, value, Icon, color }) => (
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

        {/* Search */}
        <div className="flex items-center gap-2 bg-white border border-gray-100 rounded-2xl px-4 py-3 mb-6 shadow-sm max-w-md">
          <Search size={16} className="text-gray-400" />
          <input type="text" placeholder="Search branches or cities…"
            value={search} onChange={e => setSearch(e.target.value)}
            className="flex-1 bg-transparent outline-none text-sm text-gray-700" />
          {search && <button onClick={() => setSearch("")}><X size={14} className="text-gray-400" /></button>}
        </div>

        {/* Branch Cards */}
        {loading ? (
          <div className="flex justify-center items-center py-24 text-gray-400 gap-3">
            <Loader2 className="animate-spin" size={28} /><span className="text-sm">Loading branches…</span>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-24 text-red-400 gap-2">
            <AlertCircle size={36} /><p className="text-sm">{error}</p>
            <button onClick={load} className="text-blue-600 text-sm underline">Retry</button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-gray-300">
            <Building2 size={56} className="mb-3" />
            <p className="text-sm font-medium">No branches found</p>
            <button onClick={openAdd} className="mt-4 text-blue-600 text-sm font-semibold hover:underline">Add your first branch →</button>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
            <AnimatePresence>
              {filtered.map((branch, idx) => (
                <motion.div key={branch.id}
                  initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }} transition={{ delay: idx * 0.04 }}
                  className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-md transition-shadow">
                  {/* Gradient header */}
                  <div className={`bg-gradient-to-br ${pickGradient(branch.id)} p-5 text-white`}>
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-bold text-lg leading-tight">{branch.branch_name}</h3>
                        <div className="flex items-center gap-1 mt-1 opacity-90">
                          <MapPin size={12} /><span className="text-sm">{branch.city || "—"}</span>
                        </div>
                      </div>
                      <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                        <Building2 size={18} />
                      </div>
                    </div>
                  </div>

                  {/* Details */}
                  <div className="p-5 space-y-2">
                    {branch.address && (
                      <div className="flex items-start gap-2 text-sm text-gray-500">
                        <MapPin size={13} className="mt-0.5 flex-shrink-0 text-gray-300" />
                        <span className="line-clamp-2">{branch.address}</span>
                      </div>
                    )}
                    {branch.contact_number && (
                      <div className="flex items-center gap-2 text-sm text-gray-500">
                        <Phone size={13} className="flex-shrink-0 text-gray-300" />
                        <span>{branch.contact_number}</span>
                      </div>
                    )}
                    {branch.email && (
                      <div className="flex items-center gap-2 text-sm text-gray-500">
                        <Mail size={13} className="flex-shrink-0 text-gray-300" />
                        <span className="truncate">{branch.email}</span>
                      </div>
                    )}
                    {(branch.opening_time || branch.closing_time) && (
                      <div className="flex items-center gap-2 text-sm text-gray-500">
                        <Clock size={13} className="flex-shrink-0 text-gray-300" />
                        <span>{fmtTime(branch.opening_time)} – {fmtTime(branch.closing_time)}</span>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="px-5 pb-5 flex gap-2">
                    <button onClick={() => setSelected(branch)}
                      className="flex-1 flex items-center justify-center gap-1 py-2.5 bg-gray-50 hover:bg-gray-100 rounded-xl text-sm font-medium text-gray-700 transition-colors">
                      View <ChevronRight size={14} />
                    </button>
                    <button onClick={() => openEdit(branch)}
                      className="p-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-600 transition-colors">
                      <Pencil size={15} />
                    </button>
                    <button onClick={() => setDeleteId(branch.id)}
                      className="p-2.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-500 transition-colors">
                      <Trash2 size={15} />
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Add / Edit Form Modal */}
      <AnimatePresence>
        {showForm && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
            <motion.div initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 20 }}
              className="bg-white rounded-3xl shadow-2xl w-full max-w-md my-4">
              <div className="flex items-center justify-between p-6 border-b border-gray-100">
                <h3 className="text-xl font-bold text-gray-800">{editTarget ? "Edit Branch" : "Add New Branch"}</h3>
                <button onClick={() => setShowForm(false)}
                  className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200">
                  <X size={16} />
                </button>
              </div>
              <div className="p-6 space-y-4">
                {formError && (
                  <div className="flex items-center gap-2 bg-red-50 text-red-600 text-sm px-4 py-3 rounded-xl">
                    <AlertCircle size={14} />{formError}
                  </div>
                )}
                {[
                  { label: "Branch Name *", key: "branch_name", type: "text",  placeholder: "e.g. Colombo Main Branch" },
                  { label: "City *",        key: "city",        type: "text",  placeholder: "e.g. Colombo" },
                  { label: "Address",       key: "address",     type: "text",  placeholder: "Street address" },
                  { label: "Contact No.",   key: "contact_number", type: "tel", placeholder: "+94 11 000 0000" },
                  { label: "Email",         key: "email",       type: "email", placeholder: "branch@example.com" },
                ].map(({ label, key, type, placeholder }) => (
                  <div key={key}>
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">{label}</label>
                    <input type={type} value={form[key]} placeholder={placeholder}
                      onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                      className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent" />
                  </div>
                ))}
                <div className="grid grid-cols-2 gap-3">
                  {[["Opening Time", "opening_time"], ["Closing Time", "closing_time"]].map(([label, key]) => (
                    <div key={key}>
                      <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">{label}</label>
                      <input type="time" value={form[key]}
                        onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                        className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-400" />
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex gap-3 px-6 pb-6">
                <button onClick={() => setShowForm(false)}
                  className="flex-1 py-3 rounded-xl border border-gray-200 text-gray-600 text-sm font-semibold hover:bg-gray-50">Cancel</button>
                <button onClick={handleSave} disabled={saving}
                  className="flex-1 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold disabled:opacity-60 flex items-center justify-center gap-2 transition-all">
                  {saving ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
                  {editTarget ? "Save Changes" : "Add Branch"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Confirm */}
      <AnimatePresence>
        {deleteId && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }}
              className="bg-white rounded-3xl shadow-2xl w-full max-w-sm p-6 text-center">
              <div className="w-14 h-14 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Trash2 className="text-red-500" size={24} />
              </div>
              <h3 className="text-lg font-bold text-gray-800 mb-2">Delete Branch?</h3>
              <p className="text-sm text-gray-500 mb-6">All associated schedules and appointments may be affected.</p>
              <div className="flex gap-3">
                <button onClick={() => setDeleteId(null)}
                  className="flex-1 py-3 rounded-xl border border-gray-200 text-gray-600 text-sm font-semibold hover:bg-gray-50">Cancel</button>
                <button onClick={() => handleDelete(deleteId)}
                  className="flex-1 py-3 rounded-xl bg-red-500 hover:bg-red-600 text-white text-sm font-semibold transition-all">Delete</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Branch Detail Modal */}
      <AnimatePresence>
        {selected && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 20 }}
              className="bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden">
              <div className={`bg-gradient-to-br ${pickGradient(selected.id)} p-6 text-white relative`}>
                <button onClick={() => setSelected(null)} className="absolute top-4 right-4 w-8 h-8 bg-white/20 rounded-full flex items-center justify-center hover:bg-white/30">
                  <X size={14} />
                </button>
                <Building2 size={32} className="mb-3 opacity-80" />
                <h2 className="text-2xl font-bold">{selected.branch_name}</h2>
                <p className="opacity-80 text-sm mt-1">{selected.city}</p>
              </div>
              <div className="p-6 space-y-3">
                {[
                  { Icon: MapPin,  label: "Address",  val: selected.address },
                  { Icon: Phone,   label: "Phone",    val: selected.contact_number },
                  { Icon: Mail,    label: "Email",    val: selected.email },
                  { Icon: Clock,   label: "Hours",    val: selected.opening_time && selected.closing_time ? `${fmtTime(selected.opening_time)} – ${fmtTime(selected.closing_time)}` : null },
                ].filter(r => r.val).map(({ Icon, label, val }) => (
                  <div key={label} className="flex items-start gap-3">
                    <div className="w-8 h-8 bg-gray-50 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Icon size={14} className="text-gray-400" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 font-medium">{label}</p>
                      <p className="text-sm font-semibold text-gray-700">{val}</p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminBranchPage;