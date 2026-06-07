// src/pages/AdminProfile.jsx
import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  getAdmins, updateAdmin,
  getDoctors, getPatients,
  getAuditLogs, getDashboardStats,
} from "../lib/api";

const loadDoctorProfile = async () => {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data, error } = await supabase
    .from("doctors")
    .select("*")
    .eq("auth_id", user.id)
    .single();

  if (!error) {
    setDoctorData({
      name: data.full_name,
      email: data.email,
      phone: data.phone,
      gender: data.gender,
      qualification: data.qualification,
      experience: data.experience,
      fee: data.consultation_fee,
      license: data.license_number,
      specialization: data.specialization,
      branch: data.branch,
      bio: data.bio,
    });
  }


const AdminProfile = () => {
  const [saving,   setSaving]   = useState(false);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState(null);
  const [success,  setSuccess]  = useState(false);

  const [admin,    setAdmin]    = useState({});
  const [stats,    setStats]    = useState({ doctors: 0, patients: 0, admins: 0, todayUpdates: 0 });
  const [doctors,  setDoctors]  = useState([]);
  const [patients, setPatients] = useState([]);
  const [logs,     setLogs]     = useState([]);

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        const [adminsData, statsData, doctorsData, patientsData, logsData] = await Promise.all([
          getAdmins(),
          getDashboardStats(),
          getDoctors(),
          getPatients(),
          getAuditLogs(15),
        ]);
        setAdmin(adminsData.find(a => a.id === ADMIN_ID) || adminsData[0] || {});
        setStats(statsData);
        setDoctors(doctorsData);
        setPatients(patientsData);
        setLogs(logsData);
      } catch (err) {
        setError("Failed to load admin data: " + err.message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const handleSave = async () => {
    try {
      setSaving(true);
      setError(null);
      const updated = await updateAdmin(admin.id, {
        name:       admin.name,
        email:      admin.email,
        phone:      admin.phone,
        role:       admin.role,
        department: admin.department,
      });
      setAdmin(updated);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError("Save failed: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">
      <p className="text-gray-500 animate-pulse">Loading admin dashboard...</p>
    </div>
  );

  const statCards = [
    { label: "Doctors",        value: stats.doctors,      color: "blue"   },
    { label: "Patients",       value: stats.patients,     color: "green"  },
    { label: "Admins",         value: stats.admins,       color: "purple" },
    { label: "Today's Updates",value: stats.todayUpdates, color: "amber"  },
  ];

  const colorMap = {
    blue:   "bg-blue-50   text-blue-700",
    green:  "bg-green-50  text-green-700",
    purple: "bg-purple-50 text-purple-700",
    amber:  "bg-amber-50  text-amber-700",
  };

  return (
    <div className="px-6 md:px-16 lg:px-24 py-16 bg-gray-100 min-h-screen">

      {success && (
        <div className="max-w-6xl mx-auto mb-4 bg-green-100 border border-green-300 text-green-800 px-4 py-3 rounded-xl">
          ✓ Admin profile saved.
        </div>
      )}
      {error && (
        <div className="max-w-6xl mx-auto mb-4 bg-red-100 border border-red-300 text-red-800 px-4 py-3 rounded-xl">
          ⚠ {error}
        </div>
      )}

      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
        className="max-w-6xl mx-auto">

        <h1 className="text-4xl font-bold text-blue-600 mb-10 text-center">Admin Dashboard</h1>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
          {statCards.map(({ label, value, color }) => (
            <div key={label} className={`rounded-2xl p-5 text-center ${colorMap[color]}`}>
              <p className="text-4xl font-bold">{value}</p>
              <p className="text-sm mt-1 font-medium">{label}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

          {/* Admin Profile Card */}
          <div className="bg-white rounded-3xl shadow-xl p-8">
            <h2 className="text-2xl font-bold text-blue-600 mb-6">Admin Profile</h2>

            <div className="space-y-4">
              {[
                { label: "Full Name",   key: "name",       type: "text"  },
                { label: "Email",       key: "email",      type: "email" },
                { label: "Phone",       key: "phone",      type: "text"  },
                { label: "Department",  key: "department", type: "text"  },
              ].map(({ label, key, type }) => (
                <div key={key} className="bg-gray-50 p-3 rounded-xl">
                  <p className="text-xs text-gray-500 mb-1">{label}</p>
                  <input type={type} value={admin[key] || ""}
                    onChange={(e) => setAdmin({ ...admin, [key]: e.target.value })}
                    className="w-full bg-transparent border-0 outline-none font-medium text-gray-800 text-sm" />
                </div>
              ))}

              <div className="bg-gray-50 p-3 rounded-xl">
                <p className="text-xs text-gray-500 mb-1">Role</p>
                <select value={admin.role || "admin"}
                  onChange={(e) => setAdmin({ ...admin, role: e.target.value })}
                  className="w-full bg-transparent border-0 outline-none font-medium text-gray-800 text-sm">
                  <option value="super_admin">Super Admin</option>
                  <option value="admin">Admin</option>
                  <option value="moderator">Moderator</option>
                </select>
              </div>

              <div className="bg-gray-50 p-3 rounded-xl">
                <p className="text-xs text-gray-500 mb-1">Employee ID</p>
                <p className="font-medium text-gray-400 text-sm">{admin.employee_id} (read-only)</p>
              </div>
            </div>

            <button onClick={handleSave} disabled={saving}
              className="mt-6 w-full bg-blue-600 text-white py-3 rounded-xl hover:bg-blue-700 transition duration-300 font-semibold disabled:opacity-60">
              {saving ? "Saving..." : "Save Admin Profile"}
            </button>
          </div>

          {/* Audit Log */}
          <div className="bg-white rounded-3xl shadow-xl p-8">
            <h2 className="text-2xl font-bold text-blue-600 mb-6">Audit Log</h2>
            <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
              {logs.length === 0 ? (
                <p className="text-gray-400 text-sm">No activity yet.</p>
              ) : logs.map((log) => (
                <div key={log.id} className="flex justify-between items-start text-sm border-b pb-2">
                  <span className="text-gray-700 font-medium">{log.action.replace(/_/g, ' ')}</span>
                  <span className="text-gray-400 text-xs ml-4 whitespace-nowrap">
                    {new Date(log.created_at).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Doctors Table */}
          <div className="bg-white rounded-3xl shadow-xl p-8">
            <h2 className="text-2xl font-bold text-blue-600 mb-6">Registered Doctors</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-gray-400 border-b">
                    <th className="pb-2 font-medium">Name</th>
                    <th className="pb-2 font-medium">Specialty</th>
                    <th className="pb-2 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {doctors.map((d) => (
                    <tr key={d.id} className="border-b last:border-0 hover:bg-gray-50">
                      <td className="py-2 font-medium text-gray-800">{d.name}</td>
                      <td className="py-2 text-gray-500">{d.specialty}</td>
                      <td className="py-2">
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          d.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'
                        }`}>{d.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Patients Table */}
          <div className="bg-white rounded-3xl shadow-xl p-8">
            <h2 className="text-2xl font-bold text-blue-600 mb-6">Registered Patients</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-gray-400 border-b">
                    <th className="pb-2 font-medium">Name</th>
                    <th className="pb-2 font-medium">Gender</th>
                    <th className="pb-2 font-medium">Blood</th>
                    <th className="pb-2 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {patients.map((p) => (
                    <tr key={p.id} className="border-b last:border-0 hover:bg-gray-50">
                      <td className="py-2 font-medium text-gray-800">{p.name}</td>
                      <td className="py-2 text-gray-500">{p.gender}</td>
                      <td className="py-2 text-gray-500">{p.blood_group}</td>
                      <td className="py-2">
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          p.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'
                        }`}>{p.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      </motion.div>
    </div>
  );
};
};

export default AdminProfile;
