// src/pages/DoctorProfile.jsx
import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { getDoctorById, updateDoctor } from "../lib/api";

// ── Change this to the actual doctor's UUID from your DB ──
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
};

function DoctorProfile() {
  const [isEditing, setIsEditing]   = useState(false);
  const [loading,   setLoading]     = useState(true);
  const [saving,    setSaving]      = useState(false);
  const [error,     setError]       = useState(null);
  const [success,   setSuccess]     = useState(false);

  const [doctor, setDoctor] = useState({
    name:       "",
    specialty:  "",
    experience: "",
    education:  "",
    email:      "",
    phone:      "",
    location:   "",
    license:    "",
    bio:        "",
    avatar_url: "",
  });

  // ── Fetch from Supabase on mount ──────────────────────────────
  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        const data = await getDoctorById(DOCTOR_ID);
        setDoctor(data);
      } catch (err) {
        setError("Failed to load doctor profile: " + err.message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const handleChange = (e) => {
    setDoctor({ ...doctor, [e.target.name]: e.target.value });
  };

  // ── Save to Supabase ──────────────────────────────────────────
  const handleSave = async () => {
    try {
      setSaving(true);
      setError(null);
      const updated = await updateDoctor(DOCTOR_ID, {
        name:       doctor.name,
        specialty:  doctor.specialty,
        experience: doctor.experience,
        education:  doctor.education,
        email:      doctor.email,
        phone:      doctor.phone,
        location:   doctor.location,
        license:    doctor.license,
        bio:        doctor.bio,
      });
      setDoctor(updated);
      setIsEditing(false);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError("Save failed: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  // ── Loading / Error states ────────────────────────────────────
  if (loading) return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">
      <div className="text-gray-500 text-lg animate-pulse">Loading doctor profile...</div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-100 py-10 px-4">

      {/* Success banner */}
      {success && (
        <div className="max-w-5xl mx-auto mb-4 bg-green-100 border border-green-300 text-green-800 px-4 py-3 rounded-xl">
          ✓ Profile saved successfully.
        </div>
      )}

      {/* Error banner */}
      {error && (
        <div className="max-w-5xl mx-auto mb-4 bg-red-100 border border-red-300 text-red-800 px-4 py-3 rounded-xl">
          ⚠ {error}
        </div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-5xl mx-auto bg-white rounded-3xl shadow-xl overflow-hidden"
      >
        {/* Header */}
        <div className="bg-blue-600 py-10 px-6 text-center text-white">
          <img
            src={doctor.avatar_url || "/src/assets/doc10.png"}
            alt="Doctor"
            className="w-40 h-40 rounded-full object-cover border-4 border-white mx-auto"
          />

          {isEditing ? (
            <input
              type="text"
              name="name"
              value={doctor.name}
              onChange={handleChange}
              className="mt-5 text-center text-3xl font-bold bg-white text-black rounded-lg px-3 py-2 w-full max-w-md"
            />
          ) : (
            <h1 className="text-4xl font-bold mt-5">{doctor.name}</h1>
          )}

          {isEditing ? (
            <input
              type="text"
              name="specialty"
              value={doctor.specialty}
              onChange={handleChange}
              className="mt-3 text-center bg-white text-black rounded-lg px-3 py-2"
            />
          ) : (
            <p className="text-lg mt-2">{doctor.specialty}</p>
          )}
        </div>

        {/* Content */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-8">

          {/* Left */}
          <div>
            <h2 className="text-2xl font-bold text-blue-600 mb-4">About Doctor</h2>

            {isEditing ? (
              <textarea name="bio" value={doctor.bio} onChange={handleChange} rows="5"
                className="w-full border rounded-xl p-4" />
            ) : (
              <p className="text-gray-600 leading-7">{doctor.bio}</p>
            )}

            <div className="mt-8 space-y-4">
              <div className="bg-gray-100 p-4 rounded-xl">
                <h3 className="font-semibold">Experience</h3>
                {isEditing ? (
                  <input type="text" name="experience" value={doctor.experience}
                    onChange={handleChange} className="w-full mt-2 p-2 rounded-lg border" />
                ) : <p>{doctor.experience}</p>}
              </div>

              <div className="bg-gray-100 p-4 rounded-xl">
                <h3 className="font-semibold">Education</h3>
                {isEditing ? (
                  <input type="text" name="education" value={doctor.education}
                    onChange={handleChange} className="w-full mt-2 p-2 rounded-lg border" />
                ) : <p>{doctor.education}</p>}
              </div>
            </div>
          </div>

          {/* Right */}
          <div>
            <h2 className="text-2xl font-bold text-blue-600 mb-4">Contact Information</h2>

            <div className="space-y-4">
              {[
                { label: "Email",    name: "email",    type: "email" },
                { label: "Phone",    name: "phone",    type: "text"  },
                { label: "Location", name: "location", type: "text"  },
                { label: "License",  name: "license",  type: "text"  },
              ].map(({ label, name, type }) => (
                <div key={name} className="bg-gray-100 p-4 rounded-xl">
                  <h3 className="font-semibold">{label}</h3>
                  {isEditing ? (
                    <input type={type} name={name} value={doctor[name] || ""}
                      onChange={handleChange} className="w-full mt-2 p-2 rounded-lg border" />
                  ) : <p>{doctor[name]}</p>}
                </div>
              ))}
            </div>

            {/* Buttons */}
            <div className="flex gap-4 mt-8">
              {!isEditing ? (
                <button onClick={() => setIsEditing(true)}
                  className="bg-green-600 text-white px-6 py-3 rounded-xl hover:bg-green-700 transition duration-300">
                  Edit Profile
                </button>
              ) : (
                <>
                  <button onClick={handleSave} disabled={saving}
                    className="bg-blue-600 text-white px-6 py-3 rounded-xl hover:bg-blue-700 transition duration-300 disabled:opacity-60">
                    {saving ? "Saving..." : "Save Changes"}
                  </button>
                  <button onClick={() => setIsEditing(false)}
                    className="bg-gray-300 text-gray-800 px-6 py-3 rounded-xl hover:bg-gray-400 transition duration-300">
                    Cancel
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export default DoctorProfile;
