// src/components/admin/AddUser.jsx
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { UserPlus, CheckCircle, AlertCircle, Loader2, Eye, EyeOff, Shield, Stethoscope, Users } from "lucide-react";
import { supabase } from "../../lib/supabase";

const ROLES = [
  { value: "patient", label: "Patient",  Icon: Users,       desc: "Can book appointments and view records",     color: "border-emerald-400 bg-emerald-50 text-emerald-700" },
  { value: "doctor",  label: "Doctor",   Icon: Stethoscope, desc: "Can manage schedule and patient visits",     color: "border-blue-400    bg-blue-50    text-blue-700"    },
  { value: "admin",   label: "Admin",    Icon: Shield,      desc: "Full access to the admin panel",             color: "border-violet-400  bg-violet-50  text-violet-700"  },
];

const AddUser = () => {
  const [form, setForm] = useState({ full_name: "", email: "", password: "", role: "patient" });
  const [loading,  setLoading]  = useState(false);
  const [success,  setSuccess]  = useState(false);
  const [error,    setError]    = useState(null);
  const [showPass, setShowPass] = useState(false);

  const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.full_name.trim() || !form.email.trim() || form.password.length < 6) {
      setError("Please fill all fields and ensure password is at least 6 characters."); return;
    }
    try {
      setLoading(true); setError(null);

      const { error: signUpErr } = await supabase.auth.signUp({
        email: form.email,
        password: form.password,
        options: { data: { full_name: form.full_name, role: form.role } },
      });

      if (signUpErr) throw signUpErr;

      setSuccess(true);
      setForm({ full_name: "", email: "", password: "", role: "patient" });
      setTimeout(() => setSuccess(false), 4000);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center p-6">
      <div className="w-full max-w-lg">

        {/* Card */}
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl shadow-xl overflow-hidden">

          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-8 text-white">
            <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center mb-4">
              <UserPlus size={28} />
            </div>
            <h1 className="text-2xl font-bold">Create New User</h1>
            <p className="text-blue-100 mt-1 text-sm">Add a new user to the Priscripto system</p>
          </div>

          <div className="p-8">
            {/* Success */}
            <AnimatePresence>
              {success && (
                <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                  className="flex items-center gap-3 bg-emerald-50 border border-emerald-200 text-emerald-700 px-5 py-4 rounded-2xl mb-6">
                  <CheckCircle size={20} />
                  <div>
                    <p className="font-semibold text-sm">User created successfully!</p>
                    <p className="text-xs mt-0.5 opacity-80">They will receive a confirmation email.</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Error */}
            <AnimatePresence>
              {error && (
                <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                  className="flex items-center gap-3 bg-red-50 border border-red-100 text-red-600 px-5 py-4 rounded-2xl mb-6 text-sm">
                  <AlertCircle size={18} className="flex-shrink-0" /> {error}
                </motion.div>
              )}
            </AnimatePresence>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Name */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Full Name</label>
                <input name="full_name" type="text" value={form.full_name} onChange={handleChange}
                  placeholder="Enter full name" required
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all" />
              </div>

              {/* Email */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Email Address</label>
                <input name="email" type="email" value={form.email} onChange={handleChange}
                  placeholder="user@example.com" required
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all" />
              </div>

              {/* Password */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Password</label>
                <div className="relative">
                  <input name="password" type={showPass ? "text" : "password"} value={form.password} onChange={handleChange}
                    placeholder="Min. 6 characters" required
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 pr-12 text-sm outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all" />
                  <button type="button" onClick={() => setShowPass(s => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {/* Role selector */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">User Role</label>
                <div className="grid grid-cols-3 gap-2">
                  {ROLES.map(({ value, label, Icon, desc, color }) => (
                    <button type="button" key={value} onClick={() => setForm(f => ({ ...f, role: value }))}
                      className={`flex flex-col items-center gap-1 p-3 rounded-xl border-2 transition-all text-center ${
                        form.role === value ? color : "border-gray-200 text-gray-500 hover:border-gray-300 hover:bg-gray-50"
                      }`}>
                      <Icon size={18} />
                      <span className="text-xs font-semibold">{label}</span>
                    </button>
                  ))}
                </div>
                <p className="text-xs text-gray-400 mt-2">
                  {ROLES.find(r => r.value === form.role)?.desc}
                </p>
              </div>

              <button type="submit" disabled={loading}
                className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white py-3.5 rounded-xl font-semibold transition-all shadow-sm disabled:opacity-60 text-sm">
                {loading ? <Loader2 size={18} className="animate-spin" /> : <UserPlus size={18} />}
                {loading ? "Creating…" : "Create User"}
              </button>
            </form>
          </div>
        </motion.div>

        <p className="text-center text-xs text-gray-400 mt-4">
          Users created here will receive a confirmation email from Supabase Auth.
        </p>
      </div>
    </div>
  );
};

export default AddUser;