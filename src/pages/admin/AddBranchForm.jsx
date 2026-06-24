// src/pages/admin/AddBranchForm.jsx
// Lightweight modal form — used from within AdminBranchPage
// Standalone route also works via App.jsx
import React, { useState } from "react";
import { motion } from "framer-motion";
import { X, Building2, Check, Loader2, AlertCircle } from "lucide-react";
import { createBranch } from "../../lib/api";

const BLANK = {
  branch_name: "",
  city: "",
  address: "",
  contact_number: "",
  email: "",
  opening_time: "08:00",
  closing_time: "18:00",
};

const AddBranchForm = ({ onClose, onAdd }) => {
  const [form,  setForm]  = useState(BLANK);
  const [saving,setSaving]= useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async () => {
    if (!form.branch_name.trim() || !form.city.trim()) {
      setError("Branch name and city are required."); return;
    }
    try {
      setSaving(true); setError(null);
      const created = await createBranch(form);
      if (onAdd) onAdd(created);
      if (onClose) onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <motion.div initial={{ scale: 0.95, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden">

        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-5 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
              <Building2 size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold">Add New Branch</h2>
              <p className="text-xs opacity-75">Fill in the branch details below</p>
            </div>
          </div>
          {onClose && (
            <button onClick={onClose} className="w-8 h-8 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center transition-all">
              <X size={16} />
            </button>
          )}
        </div>

        {/* Form */}
        <div className="p-6 space-y-4">
          {error && (
            <div className="flex items-center gap-2 bg-red-50 border border-red-100 text-red-600 text-sm px-4 py-3 rounded-xl">
              <AlertCircle size={14} /> {error}
            </div>
          )}

          {[
            { label: "Branch Name *",    key: "branch_name",     type: "text",  placeholder: "e.g. Colombo Main Branch" },
            { label: "City *",           key: "city",            type: "text",  placeholder: "e.g. Colombo" },
            { label: "Address",          key: "address",         type: "text",  placeholder: "Street address" },
            { label: "Contact Number",   key: "contact_number",  type: "tel",   placeholder: "+94 11 000 0000" },
            { label: "Email",            key: "email",           type: "email", placeholder: "branch@clinic.lk" },
          ].map(({ label, key, type, placeholder }) => (
            <div key={key}>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">{label}</label>
              <input type={type} value={form[key]} placeholder={placeholder}
                onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all" />
            </div>
          ))}

          <div className="grid grid-cols-2 gap-3">
            {[["Opening Time", "opening_time"], ["Closing Time", "closing_time"]].map(([label, key]) => (
              <div key={key}>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">{label}</label>
                <input type="time" value={form[key]}
                  onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-400 transition-all" />
              </div>
            ))}
          </div>
        </div>

        {/* Buttons */}
        <div className="flex gap-3 px-6 pb-6">
          {onClose && (
            <button onClick={onClose}
              className="flex-1 py-3 rounded-xl border border-gray-200 text-gray-600 text-sm font-semibold hover:bg-gray-50 transition-all">
              Cancel
            </button>
          )}
          <button onClick={handleSubmit} disabled={saving}
            className="flex-1 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold disabled:opacity-60 flex items-center justify-center gap-2 transition-all shadow-sm">
            {saving ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
            Save Branch
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default AddBranchForm;