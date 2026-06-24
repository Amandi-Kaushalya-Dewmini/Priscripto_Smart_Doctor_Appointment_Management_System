// src/pages/admin/AdminProfile.jsx
// NOTE: To enable profile updates, add this RLS policy in Supabase SQL Editor:
//   CREATE POLICY "admin_update_own" ON admin FOR UPDATE USING (auth.uid()::text = auth_id::text);
//   CREATE POLICY "admin_select_own" ON admin FOR SELECT USING (auth.uid()::text = auth_id::text);

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  User, Mail, Phone, Shield, Save, Edit3,
  CheckCircle, AlertCircle, Loader2, X,
  Building2, Users, UserCheck, CalendarDays,
  Stethoscope, Activity, Clock, TrendingUp,
} from "lucide-react";
import { supabase } from "../../lib/supabase";
import { updateAdmin, getDashboardStats } from "../../lib/api";
import Sidebar from "../../components/admin/Sidebar";

/* ── tiny animation variants ── */
const fadeUp = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } };

/* ── stat card colours ── */
const statConfig = [
  { key: "doctors",           label: "Doctors",            Icon: Stethoscope, from: "from-blue-500",   to: "to-blue-600"   },
  { key: "patients",          label: "Patients",           Icon: Users,       from: "from-emerald-500",to: "to-emerald-600" },
  { key: "branches",          label: "Branches",           Icon: Building2,   from: "from-violet-500", to: "to-violet-600"  },
  { key: "todayAppointments", label: "Today's Bookings",   Icon: CalendarDays,from: "from-amber-500",  to: "to-amber-600"   },
];

/* ══════════════════════════════════════════════════════════════════ */
const AdminProfile = () => {
  const [loading,  setLoading]  = useState(true);
  const [saving,   setSaving]   = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [error,    setError]    = useState(null);
  const [success,  setSuccess]  = useState(false);
  const [admin,    setAdmin]    = useState(null);
  const [stats,    setStats]    = useState({ doctors: 0, patients: 0, admins: 0, branches: 0, todayAppointments: 0 });
  const [form,     setForm]     = useState({ full_name: "", phone: "" });

  /* ── load ── */
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);

      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) throw new Error("Not authenticated");

      const [profileRes, statsRes] = await Promise.allSettled([
        supabase.from("admin").select("*").eq("auth_id", user.id).single(),
        getDashboardStats(),
      ]);

      if (profileRes.status === "fulfilled" && !profileRes.value.error) {
        const p = profileRes.value.data;
        setAdmin(p);
        setForm({ full_name: p.full_name || "", phone: p.phone || "" });
      } else {
        // fall back to auth metadata
        const fallback = {
          auth_id: user.id,
          full_name: user.user_metadata?.full_name || "Admin",
          email: user.email,
          role: user.user_metadata?.role || "admin",
          register_date: null,
          profile_image: null,
        };
        setAdmin(fallback);
        setForm({ full_name: fallback.full_name, phone: "" });
      }

      if (statsRes.status === "fulfilled") setStats(statsRes.value);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  /* ── save ── */
  const handleSave = async () => {
    if (!admin?.id) {
      setError("Cannot save — admin profile ID not found. Check Supabase RLS policies.");
      return;
    }
    try {
      setSaving(true);
      setError(null);
      const updated = await updateAdmin(admin.id, {
        full_name: form.full_name,
        phone: form.phone,
      });
      setAdmin(updated);
      setEditMode(false);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError("Save failed: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  /* ── loading screen ── */
  if (loading) return (
    <div className="flex min-h-screen bg-gray-50">
      <div className="fixed top-0 left-0 h-screen w-64 z-50"><Sidebar /></div>
      <div className="ml-64 flex-1 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-gray-400">
          <Loader2 className="animate-spin" size={40} />
          <p className="text-sm font-medium">Loading your profile…</p>
        </div>
      </div>
    </div>
  );

  const initials = (admin?.full_name || "A")
    .split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2);

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar */}
      <div className="fixed top-0 left-0 h-screen w-64 z-50"><Sidebar /></div>

      {/* Main */}
      <div className="ml-64 flex-1 p-6 lg:p-8">

        {/* Toasts */}
        <AnimatePresence>
          {success && (
            <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              className="fixed top-6 right-6 z-50 flex items-center gap-2 bg-emerald-500 text-white px-5 py-3 rounded-2xl shadow-lg text-sm font-medium">
              <CheckCircle size={16} /> Profile saved successfully!
            </motion.div>
          )}
          {error && (
            <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              className="fixed top-6 right-6 z-50 flex items-center gap-2 bg-red-500 text-white px-5 py-3 rounded-2xl shadow-lg text-sm font-medium max-w-sm">
              <AlertCircle size={16} /> {error}
              <button onClick={() => setError(null)} className="ml-2"><X size={14} /></button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Page Header */}
        <motion.div variants={fadeUp} initial="hidden" animate="show"
          className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Admin Profile</h1>
            <p className="text-gray-500 mt-1 text-sm">Manage your personal information and system overview</p>
          </div>
          <span className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 rounded-full text-sm font-semibold capitalize">
            <Shield size={14} />
            {admin?.role || "admin"}
          </span>
        </motion.div>

        {/* Stats Grid */}
        <motion.div variants={fadeUp} initial="hidden" animate="show" transition={{ delay: 0.05 }}
          className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {statConfig.map(({ key, label, Icon, from, to }) => (
            <div key={key}
              className={`bg-gradient-to-br ${from} ${to} rounded-2xl p-5 text-white shadow-sm`}>
              <div className="flex items-center justify-between mb-3">
                <Icon size={20} className="opacity-80" />
                <TrendingUp size={14} className="opacity-60" />
              </div>
              <p className="text-3xl font-bold">{stats[key] ?? 0}</p>
              <p className="text-xs mt-1 opacity-80 font-medium">{label}</p>
            </div>
          ))}
        </motion.div>

        {/* Profile Card */}
        <motion.div variants={fadeUp} initial="hidden" animate="show" transition={{ delay: 0.1 }}
          className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">

          {/* Card Header Gradient */}
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 h-28 relative">
            <div className="absolute -bottom-10 left-8">
              <div className="w-20 h-20 rounded-2xl bg-white shadow-md flex items-center justify-center text-blue-600 text-2xl font-bold border-4 border-white">
                {admin?.profile_image
                  ? <img src={admin.profile_image} alt={admin.full_name} className="w-full h-full object-cover rounded-xl" />
                  : initials
                }
              </div>
            </div>
            <div className="absolute top-4 right-4">
              {!editMode ? (
                <button onClick={() => setEditMode(true)}
                  className="flex items-center gap-2 bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-xl text-sm font-medium transition-all backdrop-blur-sm">
                  <Edit3 size={14} /> Edit Profile
                </button>
              ) : (
                <div className="flex gap-2">
                  <button onClick={() => { setEditMode(false); setForm({ full_name: admin?.full_name || "", phone: admin?.phone || "" }); }}
                    className="flex items-center gap-2 bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-xl text-sm font-medium transition-all backdrop-blur-sm">
                    <X size={14} /> Cancel
                  </button>
                  <button onClick={handleSave} disabled={saving}
                    className="flex items-center gap-2 bg-white text-blue-600 hover:bg-blue-50 px-4 py-2 rounded-xl text-sm font-semibold transition-all disabled:opacity-60">
                    {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                    Save
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Profile Fields */}
          <div className="pt-14 pb-8 px-8">
            <div className="mb-6">
              {editMode ? (
                <input value={form.full_name} onChange={e => setForm(f => ({ ...f, full_name: e.target.value }))}
                  className="text-2xl font-bold text-gray-800 border-b-2 border-blue-400 outline-none bg-transparent w-full pb-1"
                  placeholder="Full Name" />
              ) : (
                <h2 className="text-2xl font-bold text-gray-800">{admin?.full_name || "—"}</h2>
              )}
              <p className="text-gray-400 text-sm mt-1">
                Member since{" "}
                {admin?.register_date
                  ? new Date(admin.register_date).toLocaleDateString("en-US", { year: "numeric", month: "long" })
                  : "—"}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Email — read-only */}
              <div className="flex items-center gap-4 bg-gray-50 rounded-2xl p-4">
                <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Mail size={18} className="text-blue-600" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-gray-400 font-medium uppercase tracking-wide">Email</p>
                  <p className="text-sm font-semibold text-gray-700 truncate mt-0.5">{admin?.email || "—"}</p>
                </div>
              </div>

              {/* Phone — editable */}
              <div className="flex items-center gap-4 bg-gray-50 rounded-2xl p-4">
                <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Phone size={18} className="text-emerald-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-gray-400 font-medium uppercase tracking-wide">Phone</p>
                  {editMode ? (
                    <input value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                      className="text-sm font-semibold text-gray-700 bg-transparent outline-none border-b border-emerald-400 w-full mt-0.5"
                      placeholder="+94 77 000 0000" />
                  ) : (
                    <p className="text-sm font-semibold text-gray-700 mt-0.5">{admin?.phone || "Not set"}</p>
                  )}
                </div>
              </div>

              {/* Role — read-only */}
              <div className="flex items-center gap-4 bg-gray-50 rounded-2xl p-4">
                <div className="w-10 h-10 bg-violet-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Shield size={18} className="text-violet-600" />
                </div>
                <div>
                  <p className="text-xs text-gray-400 font-medium uppercase tracking-wide">Role</p>
                  <p className="text-sm font-semibold text-gray-700 capitalize mt-0.5">{admin?.role || "admin"}</p>
                </div>
              </div>

              {/* Auth ID — read-only */}
              <div className="flex items-center gap-4 bg-gray-50 rounded-2xl p-4">
                <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Activity size={18} className="text-amber-600" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-gray-400 font-medium uppercase tracking-wide">User ID</p>
                  <p className="text-sm font-semibold text-gray-700 font-mono truncate mt-0.5 text-xs">{admin?.auth_id || "—"}</p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Footer note */}
        <motion.p variants={fadeUp} initial="hidden" animate="show" transition={{ delay: 0.2 }}
          className="mt-6 text-center text-xs text-gray-400">
          To enable profile editing, add an RLS UPDATE policy on the <code className="bg-gray-100 px-1 rounded">admin</code> table in your Supabase project.
        </motion.p>
      </div>
    </div>
  );
};

export default AdminProfile;
