// src/pages/admin/ManageUsers.jsx
import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search, UserPlus, Trash2, Pencil, Loader2,
  AlertCircle, X, Check, Users, Stethoscope,
  Shield, RefreshCw, ChevronDown,
} from "lucide-react";
import { Link } from "react-router-dom";
import Sidebar from "../../components/admin/Sidebar";
import {
  getDoctors, getPatients, getAdmins,
  updateDoctor, updatePatient, updateAdmin,
  deleteDoctor, deletePatient, deleteAdmin
} from "../../lib/api";

/* ── role badge config ── */
const ROLE_STYLES = {
  admin:   { label: "Admin",   bg: "bg-violet-100 text-violet-700",  Icon: Shield      },
  doctor:  { label: "Doctor",  bg: "bg-blue-100   text-blue-700",    Icon: Stethoscope },
  patient: { label: "Patient", bg: "bg-emerald-100 text-emerald-700",Icon: Users       },
};
const roleStyle = (r) => ROLE_STYLES[r?.toLowerCase()] || { label: r, bg: "bg-gray-100 text-gray-600", Icon: Users };

const STATUS_STYLES = {
  active:   "bg-emerald-100 text-emerald-700",
  inactive: "bg-red-100 text-red-600",
};

/* ══════════════════════════════════════════════════════════════════ */
const ManageUsers = () => {
  const [all,        setAll]        = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState(null);
  const [filter,     setFilter]     = useState("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [editUser,   setEditUser]   = useState(null);  // user being edited
  const [editForm,   setEditForm]   = useState({ full_name: "", email: "", phone: "" });
  const [deleteId,   setDeleteId]   = useState(null);  // id pending delete confirm

  const load = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const [admins, doctors, patients] = await Promise.all([
        getAdmins(),
        getDoctors(),
        getPatients(),
      ]);

      const combined = [
        ...(admins   || []).map(u => ({ ...u, _role: "admin",   _status: "active",   _displayId: `A-${u.id}` })),
        ...(doctors  || []).map(u => ({ ...u, _role: "doctor",  _status: u.status || "active", _displayId: `D-${u.id}` })),
        ...(patients || []).map(u => ({ ...u, _role: "patient", _status: u.status || "active", _displayId: `P-${u.id}` })),
      ];
      setAll(combined);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  /* ── filter + search ── */
  const filtered = all.filter(u => {
    const matchRole   = filter === "All" || u._role === filter.toLowerCase();
    const term        = searchTerm.toLowerCase();
    const matchSearch = !term ||
      (u.full_name || "").toLowerCase().includes(term) ||
      (u.email     || "").toLowerCase().includes(term);
    return matchRole && matchSearch;
  });

  /* ── helpers ── */
  const openEdit = (u) => {
    setEditUser(u);
    setEditForm({ full_name: u.full_name || "", email: u.email || "", phone: u.phone || "" });
  };

  const handleSaveEdit = async () => {
    if (!editUser) return;
    try {
      setLoading(true);
      setError(null);
      if (editUser._role === "doctor") {
        await updateDoctor(editUser.id, { full_name: editForm.full_name, phone: editForm.phone });
      } else if (editUser._role === "patient") {
        await updatePatient(editUser.id, { full_name: editForm.full_name, phone: editForm.phone });
      } else if (editUser._role === "admin") {
        await updateAdmin(editUser.id, { full_name: editForm.full_name, phone: editForm.phone });
      }
      setEditUser(null);
      await load();
    } catch (err) {
      alert("Update failed: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (uId) => {
    const userToDelete = all.find(u => u._displayId === uId);
    if (!userToDelete) return;
    try {
      setLoading(true);
      setError(null);
      if (userToDelete._role === "doctor") {
        await deleteDoctor(userToDelete.id);
      } else if (userToDelete._role === "patient") {
        await deletePatient(userToDelete.id);
      } else if (userToDelete._role === "admin") {
        await deleteAdmin(userToDelete.id);
      }
      setDeleteId(null);
      await load();
    } catch (err) {
      alert("Delete failed: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const getInitials = (name) =>
    (name || "?").split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2);

  const FILTERS = ["All", "Admin", "Doctor", "Patient"];

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar */}
      <div className="fixed top-0 left-0 h-screen w-64 z-50"><Sidebar /></div>

      {/* Main */}
      <div className="ml-64 flex-1 p-6 lg:p-8">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Manage Users</h1>
            <p className="text-gray-500 mt-1 text-sm">
              {all.length} total users across {all.filter(u => u._role === "admin").length} admins,{" "}
              {all.filter(u => u._role === "doctor").length} doctors,{" "}
              {all.filter(u => u._role === "patient").length} patients
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={load} className="p-2.5 rounded-xl bg-white border border-gray-200 hover:bg-gray-50 text-gray-500 transition-all">
              <RefreshCw size={16} />
            </button>
            <Link to="/AddUser">
              <button className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl shadow-sm transition-all text-sm font-semibold">
                <UserPlus size={16} /> Add User
              </button>
            </Link>
          </div>
        </div>

        {/* Search + Filter */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 mb-6 flex flex-col sm:flex-row gap-3">
          <div className="flex items-center gap-2 flex-1 bg-gray-50 px-4 py-2.5 rounded-xl">
            <Search size={16} className="text-gray-400 flex-shrink-0" />
            <input type="text" placeholder="Search by name or email…"
              value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
              className="flex-1 bg-transparent outline-none text-sm text-gray-700" />
            {searchTerm && (
              <button onClick={() => setSearchTerm("")}><X size={14} className="text-gray-400" /></button>
            )}
          </div>
          <div className="flex gap-2 flex-wrap">
            {FILTERS.map(f => (
              <button key={f} onClick={() => setFilter(f)}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                  filter === f
                    ? "bg-blue-600 text-white shadow-sm"
                    : "bg-gray-50 text-gray-600 hover:bg-gray-100"
                }`}>{f}</button>
            ))}
          </div>
        </div>

        {/* Table */}
        {loading ? (
          <div className="flex justify-center items-center py-24 text-gray-400 gap-3">
            <Loader2 className="animate-spin" size={28} />
            <span className="text-sm">Loading users…</span>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-24 text-red-400 gap-2">
            <AlertCircle size={36} />
            <p className="text-sm">{error}</p>
            <button onClick={load} className="text-blue-600 text-sm underline mt-1">Retry</button>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100">
                    <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">User</th>
                    <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider hidden sm:table-cell">Email</th>
                    <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">Role</th>
                    <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider hidden md:table-cell">Status</th>
                    <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  <AnimatePresence>
                    {filtered.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="text-center py-16 text-gray-300">
                          <Users size={48} className="mx-auto mb-3" />
                          <p className="text-sm">No users found</p>
                        </td>
                      </tr>
                    ) : filtered.map((user, idx) => {
                      const rs = roleStyle(user._role);
                      const RoleIcon = rs.Icon;
                      return (
                        <motion.tr key={user._displayId}
                          initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: idx * 0.02 }}
                          className="hover:bg-gray-50 transition-colors">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                                {getInitials(user.full_name)}
                              </div>
                              <div className="min-w-0">
                                <p className="text-sm font-semibold text-gray-800 truncate">{user.full_name || "—"}</p>
                                <p className="text-xs text-gray-400 sm:hidden truncate">{user.email || "—"}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 hidden sm:table-cell">
                            <span className="text-sm text-gray-600 truncate">{user.email || "—"}</span>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold ${rs.bg}`}>
                              <RoleIcon size={11} /> {rs.label}
                            </span>
                          </td>
                          <td className="px-6 py-4 hidden md:table-cell">
                            <span className={`px-2.5 py-1 rounded-lg text-xs font-semibold capitalize ${STATUS_STYLES[user._status?.toLowerCase()] || "bg-gray-100 text-gray-600"}`}>
                              {user._status || "active"}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center justify-center gap-2">
                              <button onClick={() => openEdit(user)}
                                className="p-2 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-600 transition-colors">
                                <Pencil size={14} />
                              </button>
                              <button onClick={() => setDeleteId(user._displayId)}
                                className="p-2 rounded-lg bg-red-50 hover:bg-red-100 text-red-500 transition-colors">
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </td>
                        </motion.tr>
                      );
                    })}
                  </AnimatePresence>
                </tbody>
              </table>
            </div>
            {filtered.length > 0 && (
              <div className="px-6 py-3 border-t border-gray-50 text-xs text-gray-400">
                Showing {filtered.length} of {all.length} users
              </div>
            )}
          </div>
        )}
      </div>

      {/* Edit Modal */}
      <AnimatePresence>
        {editUser && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div initial={{ scale: 0.95, y: 16 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 16 }}
              className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-gray-800">Edit User</h3>
                <button onClick={() => setEditUser(null)}
                  className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200">
                  <X size={16} />
                </button>
              </div>
              <div className="space-y-4">
                {[
                  { label: "Full Name", key: "full_name", type: "text" },
                  { label: "Phone",     key: "phone",     type: "tel"  },
                ].map(({ label, key, type }) => (
                  <div key={key}>
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">{label}</label>
                    <input type={type} value={editForm[key]}
                      onChange={e => setEditForm(f => ({ ...f, [key]: e.target.value }))}
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent" />
                  </div>
                ))}
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Email (read-only)</label>
                  <input type="email" value={editForm.email} readOnly
                    className="w-full border border-gray-100 bg-gray-50 rounded-xl px-4 py-3 text-sm text-gray-400 cursor-not-allowed" />
                </div>
              </div>
              <p className="text-xs text-gray-400 mt-4">Note: Editing requires appropriate RLS policies in Supabase.</p>
              <div className="flex gap-3 mt-6">
                <button onClick={() => setEditUser(null)}
                  className="flex-1 py-3 rounded-xl border border-gray-200 text-gray-600 text-sm font-semibold hover:bg-gray-50 transition-all">
                  Cancel
                </button>
                <button onClick={handleSaveEdit}
                  className="flex-1 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-all flex items-center justify-center gap-2">
                  <Check size={16} /> Save Changes
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Confirm Modal */}
      <AnimatePresence>
        {deleteId && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div initial={{ scale: 0.95, y: 16 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 16 }}
              className="bg-white rounded-3xl shadow-2xl w-full max-w-sm p-6 text-center">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Trash2 className="text-red-500" size={28} />
              </div>
              <h3 className="text-lg font-bold text-gray-800 mb-2">Delete User?</h3>
              <p className="text-sm text-gray-500 mb-6">This action cannot be undone. The user's profile data will be removed.</p>
              <div className="flex gap-3">
                <button onClick={() => setDeleteId(null)}
                  className="flex-1 py-3 rounded-xl border border-gray-200 text-gray-600 text-sm font-semibold hover:bg-gray-50">
                  Cancel
                </button>
                <button onClick={() => handleDeleteUser(deleteId)}
                  className="flex-1 py-3 rounded-xl bg-red-500 hover:bg-red-600 text-white text-sm font-semibold transition-all">
                  Delete
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ManageUsers;