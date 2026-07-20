import { useNavigate } from "react-router-dom";
import { supabase } from "../../lib/supabase";
import { getDashboardStats, getCurrentAdminProfile } from "../../lib/api";
import { uploadFile, deleteFile, pathFromPublicUrl } from "../../lib/storage";
import Sidebar from "../../components/admin/Sidebar";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect, useRef } from "react";
import {
  User,
  Users,
  Building2,
  CalendarDays,
  Mail,
  Phone,
  Edit,
  Save,
  X,
  Stethoscope,
  Loader2,
  CheckCircle,
  AlertCircle,
  Shield,
  TrendingUp,
  Edit3,
  Activity,
  Upload,
} from "lucide-react";
<<<<<<< HEAD
const STORAGE_BUCKET = "profile-pictures";
=======
<<<<<<< Updated upstream
import { supabase } from "../../lib/supabase";
import { getDashboardStats, getAdminProfile, updateAdminProfile } from "../../lib/api";
import Sidebar from "../../components/admin/Sidebar";
=======
const STORAGE_BUCKET = "profile-pictures";
>>>>>>> Stashed changes
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358

const fadeUp = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } };

const statConfig = [
  { key: "doctors", label: "Doctors", Icon: Stethoscope, from: "from-blue-500", to: "to-blue-600" },
  { key: "patients", label: "Patients", Icon: Users, from: "from-emerald-500", to: "to-emerald-600" },
  { key: "branches", label: "Branches", Icon: Building2, from: "from-violet-500", to: "to-violet-600" },
  { key: "todayAppointments", label: "Today's Bookings", Icon: CalendarDays, from: "from-amber-500", to: "to-amber-600" },
];

const AdminProfile = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [admin, setAdmin] = useState(null);
  const [stats, setStats] = useState({ doctors: 0, patients: 0, admins: 0, branches: 0, todayAppointments: 0 });
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [previewImage, setPreviewImage] = useState("");
  const fileInputRef = useRef(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [profileRes, statsRes] = await Promise.allSettled([
        getCurrentAdminProfile(),
        getDashboardStats(),
      ]);

      if (profileRes.status === "fulfilled") {
        const p = profileRes.value;
        const mappedAdmin = {
          id: p.id,
          authId: p.auth_id,
          name: p.full_name || p.name || "",
          email: p.email || "",
          phone: p.phone || "",
          image: p.profile_image || "",
          role: p.role || "admin",
          createdAt: p.register_date || p.created_at || "",
        };
        setAdmin(mappedAdmin);
        setForm({
          name: mappedAdmin.name,
          email: mappedAdmin.email,
          phone: mappedAdmin.phone,
          password: "",
        });
        setPreviewImage(mappedAdmin.image || "");
      } else if (profileRes.status === "rejected") {
        if (profileRes.reason?.message === "Not authenticated") {
          navigate("/Login");
          return;
        }
        throw profileRes.reason;
      }

      if (statsRes.status === "fulfilled") setStats(statsRes.value);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setError(null);

      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) throw new Error("Not authenticated");

      let imageUrl = previewImage;
      const file = fileInputRef.current?.files?.[0];
      if (file) {
        const fileExt = file.name.split(".").pop();
        const fileName = `${user.id}-${Date.now()}.${fileExt}`;
        const filePath = `admins/${fileName}`;
        
        if (admin?.image) {
          const oldPath = pathFromPublicUrl(admin.image, STORAGE_BUCKET);
          if (oldPath) {
            await deleteFile(STORAGE_BUCKET, oldPath).catch((err) =>
              console.warn("Failed to delete old profile image:", err)
            );
          }
        }

        imageUrl = await uploadFile(STORAGE_BUCKET, filePath, file, { upsert: true });
      }

      if (form.password) {
        const { error: pwError } = await supabase.auth.updateUser({
          password: form.password,
        });
        if (pwError) throw pwError;
      }

      const { data: updatedData, error: updateError } = await supabase
        .from("admin")
        .update({
          full_name: form.name,
          email: form.email,
          phone: form.phone,
          profile_image: imageUrl,
        })
        .eq("auth_id", user.id)
        .select()
        .single();

      if (updateError) throw updateError;

      const mappedUpdated = {
        id: updatedData.id,
        authId: updatedData.auth_id,
        name: updatedData.full_name || "",
        email: updatedData.email || "",
        phone: updatedData.phone || "",
        image: updatedData.profile_image || "",
        role: updatedData.role || "admin",
        createdAt: updatedData.register_date || updatedData.created_at || "",
      };

      setAdmin(mappedUpdated);
      setPreviewImage(mappedUpdated.image || "");
      setForm((prev) => ({ ...prev, password: "" }));
      setEditMode(false);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError("Save failed: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen bg-gray-50">
        <div className="fixed top-0 left-0 h-screen w-64 z-50"><Sidebar /></div>
        <div className="ml-64 flex-1 flex items-center justify-center">
          <div className="flex flex-col items-center gap-3 text-gray-400">
            <Loader2 className="animate-spin" size={40} />
            <p className="text-sm font-medium">Loading your profile...</p>
          </div>
        </div>
      </div>
    );
  }

  const initials = (admin?.name || "A")
    .split(" ")
    .filter(Boolean)
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2) || "A";

  return (
    <div className="flex min-h-screen bg-gray-50">
      <div className="fixed top-0 left-0 h-screen w-64 z-50"><Sidebar /></div>

      <div className="ml-64 flex-1 p-6 lg:p-8">
        <AnimatePresence>
          {success && (
            <motion.div
              initial={{ opacity: 0, y: -16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              className="fixed top-6 right-6 z-50 flex items-center gap-2 bg-emerald-500 text-white px-5 py-3 rounded-2xl shadow-lg text-sm font-medium"
            >
              <CheckCircle size={16} /> Profile saved successfully!
            </motion.div>
          )}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              className="fixed top-6 right-6 z-50 flex items-center gap-2 bg-red-500 text-white px-5 py-3 rounded-2xl shadow-lg text-sm font-medium max-w-sm"
            >
              <AlertCircle size={16} /> {error}
              <button onClick={() => setError(null)} className="ml-2"><X size={14} /></button>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="show"
          className="mb-8 flex items-center justify-between"
        >
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Admin Profile</h1>
            <p className="text-gray-500 mt-1 text-sm">Manage your personal information and system overview</p>
          </div>
          <span className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 rounded-full text-sm font-semibold capitalize">
            <Shield size={14} />
            {admin?.role || "admin"}
          </span>
        </motion.div>

        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="show"
          transition={{ delay: 0.05 }}
          className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8"
        >
          {statConfig.map(({ key, label, Icon, from, to }) => (
            <div key={key} className={`bg-gradient-to-br ${from} ${to} rounded-2xl p-5 text-white shadow-sm`}>
              <div className="flex items-center justify-between mb-3">
                <Icon size={20} className="opacity-80" />
                <TrendingUp size={14} className="opacity-60" />
              </div>
              <p className="text-3xl font-bold">{stats[key] ?? 0}</p>
              <p className="text-xs mt-1 opacity-80 font-medium">{label}</p>
            </div>
          ))}
        </motion.div>

        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="show"
          transition={{ delay: 0.1 }}
          className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden"
        >
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 h-28 relative">
            <div className="absolute -bottom-10 left-8">
              <div className="w-20 h-20 rounded-2xl bg-white shadow-md flex items-center justify-center text-blue-600 text-2xl font-bold border-4 border-white overflow-hidden">
                {previewImage ? (
                  <img src={previewImage} alt={admin?.name || "Admin"} className="w-full h-full object-cover rounded-xl" />
                ) : (
                  initials
                )}
              </div>
            </div>
            <div className="absolute top-4 right-4 flex gap-2">
              {!editMode ? (
                <button
                  onClick={() => setEditMode(true)}
                  className="flex items-center gap-2 bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-xl text-sm font-medium transition-all backdrop-blur-sm"
                >
                  <Edit3 size={14} /> Edit Profile
                </button>
              ) : (
                <>
                  <button
                    onClick={() => { setEditMode(false); setForm({ name: admin?.name || "", email: admin?.email || "", phone: admin?.phone || "", password: "" }); }}
                    className="flex items-center gap-2 bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-xl text-sm font-medium transition-all backdrop-blur-sm"
                  >
                    <X size={14} /> Cancel
                  </button>
                  <button
                    onClick={handleSave}
                    disabled={saving}
                    className="flex items-center gap-2 bg-white text-blue-600 hover:bg-blue-50 px-4 py-2 rounded-xl text-sm font-semibold transition-all disabled:opacity-60"
                  >
                    {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                    Save
                  </button>
                </>
              )}
            </div>
          </div>

          <div className="pt-14 pb-8 px-8">
            <div className="mb-6">
              {editMode ? (
                <input
                  value={form.name}
                  onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                  className="text-2xl font-bold text-gray-800 border-b-2 border-blue-400 outline-none bg-transparent w-full pb-1"
                  placeholder="Full Name"
                />
              ) : (
                <h2 className="text-2xl font-bold text-gray-800">{admin?.name || "—"}</h2>
              )}
              <p className="text-gray-400 text-sm mt-1">Member since {admin?.createdAt ? new Date(admin.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "long" }) : "—"}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center gap-4 bg-gray-50 rounded-2xl p-4">
                <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Mail size={18} className="text-blue-600" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-gray-400 font-medium uppercase tracking-wide">Email</p>
                  {editMode ? (
                    <input
                      value={form.email}
                      onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
                      className="text-sm font-semibold text-gray-700 bg-transparent outline-none border-b border-blue-400 w-full mt-0.5"
                    />
                  ) : (
                    <p className="text-sm font-semibold text-gray-700 truncate mt-0.5">{admin?.email || "—"}</p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-4 bg-gray-50 rounded-2xl p-4">
                <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Phone size={18} className="text-emerald-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-gray-400 font-medium uppercase tracking-wide">Phone</p>
                  {editMode ? (
                    <input
                      value={form.phone}
                      onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))}
                      className="text-sm font-semibold text-gray-700 bg-transparent outline-none border-b border-emerald-400 w-full mt-0.5"
                      placeholder="+94 77 000 0000"
                    />
                  ) : (
                    <p className="text-sm font-semibold text-gray-700 mt-0.5">{admin?.phone || "Not set"}</p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-4 bg-gray-50 rounded-2xl p-4">
                <div className="w-10 h-10 bg-violet-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Shield size={18} className="text-violet-600" />
                </div>
                <div>
                  <p className="text-xs text-gray-400 font-medium uppercase tracking-wide">Role</p>
                  <p className="text-sm font-semibold text-gray-700 capitalize mt-0.5">{admin?.role || "admin"}</p>
                </div>
              </div>

              <div className="flex items-center gap-4 bg-gray-50 rounded-2xl p-4">
                <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Activity size={18} className="text-amber-600" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-gray-400 font-medium uppercase tracking-wide">User ID</p>
                  <p className="text-sm font-semibold text-gray-700 font-mono truncate mt-0.5 text-xs">{admin?.authId || "—"}</p>
                </div>
              </div>
            </div>

            {editMode && (
              <div className="mt-4 bg-gray-50 rounded-2xl p-4">
                <div className="flex items-center gap-3">
                  <Upload size={16} className="text-blue-600" />
                  <p className="text-sm font-semibold text-gray-700">Profile Photo</p>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/jpg"
                  className="mt-3 block w-full text-sm text-gray-600"
                />
                <p className="mt-2 text-xs text-gray-400">PNG, JPG, and WEBP images only.</p>
              </div>
            )}

            {editMode && (
              <div className="mt-4">
                <label className="block text-xs font-semibold uppercase tracking-widest text-gray-400 mb-2">
                  Password
                </label>
                <input
                  type="password"
                  value={form.password}
                  onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))}
                  placeholder="Leave blank to keep current password"
                  className="w-full rounded-2xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-blue-400"
                />
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default AdminProfile;


