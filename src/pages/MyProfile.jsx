// src/pages/MyProfile.jsx
import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import profilePic from "../assets/profile_pic.png";
import { supabase } from "../lib/supabase";
import { getCurrentUser } from "../lib/auth";
import { getPatientById, updatePatient } from "../lib/api";

// ── Change to the logged-in patient's UUID ──
const loadPatientProfile = async () => {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data, error } = await supabase
    .from("patient")
    .select("*")
    .eq("auth_id", user.id)
    .single();

  if (!error) {
    setUserData({
      name: data.full_name,
      email: data.email,
      phone: data.phone,
      dob: data.dob,
      gender: data.gender,
      blood: data.blood_group,
      address1: data.address,
      emergency: data.emergency_contact,
      height: data.height,
      weight: data.weight,
      allergies: data.allergies,
      diseases: data.diseases,
      medications: data.medications,
      history: data.medical_history,
    });
  }
};

const EMPTY = {
  name: "", email: "", phone: "",
  address1: "", address2: "",
  dob: "", gender: "Male", blood_group: "",
  height: "", weight: "",
  allergies: "", diseases: "", medications: "",
  emergency: "", history: "",
};

const MyProfile = () => {
  const [image, setImage] = useState(profilePic);
  const [isEdit,   setIsEdit]   = useState(false);
  const [loading,  setLoading]  = useState(true);
  const [saving,   setSaving]   = useState(false);
  const [error,    setError]    = useState(null);
  const [success,  setSuccess]  = useState(false);
  const [userData, setUserData] = useState(EMPTY);
  const [original, setOriginal] = useState(EMPTY); // for cancel/reset

  useEffect(() => {
  async function load() {
    try {
      setLoading(true);

      const {
        data: { user },
      } = await supabase.auth.getUser();

      const { data, error } = await supabase
        .from("patient")
        .select("*")
        .eq("auth_id", user.id)
        .single();

      if (error) throw error;

      const mapped = {
        name: data.full_name || "",
        email: data.email || "",
        phone: data.phone || "",
        address1: data.address || "",
        address2: data.address_line_2 || "",
        dob: data.dob || "",
        gender: data.gender || "Male",
        blood_group: data.blood_group || "",
        height: data.height || "",
        weight: data.weight || "",
        allergies: data.allergies || "",
        diseases: data.diseases || "",
        medications: data.medications || "",
        emergency: data.emergency_contact || "",
        history: data.medical_history || "",
      };

      setUserData(mapped);
      setOriginal(mapped);
    } catch (err) {
      setError("Failed to load profile: " + err.message);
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

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      throw new Error("User not found");
    }

    const { error } = await supabase
      .from("patient")
      .update({
        full_name: userData.name,
        email: userData.email,
        phone: userData.phone,
        address: userData.address1,
        address_line_2: userData.address2,
        dob: userData.dob || null,
        gender: userData.gender,
        blood_group: userData.blood_group,
        height: userData.height,
        weight: userData.weight,
        allergies: userData.allergies,
        diseases: userData.diseases,
        medications: userData.medications,
        emergency_contact: userData.emergency,
        medical_history: userData.history,
      })
      .eq("auth_id", user.id);

    if (error) throw error;

    setOriginal(userData);
    setIsEdit(false);

    setSuccess(true);
    setTimeout(() => {
      setSuccess(false);
    }, 3000);

  } catch (err) {
    setError("Save failed: " + err.message);
  } finally {
    setSaving(false);
  }
};

const handleCancel = () => {
  setUserData(original);
  setIsEdit(false);
};

const handleImageChange = (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  setImage(URL.createObjectURL(file));
};

if (loading) {
  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">
      <p className="text-gray-500 animate-pulse">
        Loading your profile...
      </p>
    </div>
  );
}

  return (
    <div className="px-6 md:px-16 lg:px-24 xl:px-32 py-16 bg-gray-100 min-h-screen">

      {success && (
        <div className="max-w-5xl mx-auto mb-4 bg-green-100 border border-green-300 text-green-800 px-4 py-3 rounded-xl">
          ✓ Profile saved successfully.
        </div>
      )}
      {error && (
        <div className="max-w-5xl mx-auto mb-4 bg-red-100 border border-red-300 text-red-800 px-4 py-3 rounded-xl">
          ⚠ {error}
        </div>
      )}

      <motion.div initial={{ opacity: 0, y: -30 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}
        className="text-center mb-14">
        <h1 className="text-4xl md:text-5xl font-bold text-blue-600">My Profile</h1>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 120, damping: 12 }}
        className="max-w-5xl mx-auto bg-white shadow-xl rounded-3xl p-8"
      >
        <div className="flex flex-col lg:flex-row items-center gap-8">
          <div className="relative">
            <img
              src={image}
              alt="Profile"
              className="w-48 h-48 rounded-full object-cover shadow-lg border-4 border-blue-100"
            />
            <label className="absolute bottom-2 right-2 bg-blue-600 text-white p-2 rounded-full cursor-pointer hover:bg-blue-700">
              ✎
              <input type="file" accept="image/*" hidden onChange={handleImageChange} />
            </label>
          </div>

          <div className="flex-1 w-full">
            {isEdit ? (
              <input
                type="text"
                value={userData.name}
                onChange={(e) => setUserData({ ...userData, name: e.target.value })}
                className="border border-gray-300 rounded-lg px-4 py-2 w-full text-3xl font-bold outline-none focus:border-blue-500"
              />
            ) : (
              <h2 className="text-3xl font-bold text-gray-800">{userData.name}</h2>
            )}
            <p className="text-gray-500 mt-2">Manage your personal information and healthcare details.</p>

            <div className="mt-6 flex gap-4 flex-wrap">
              {isEdit ? (
                <>
                  <button
                    onClick={handleSave}
                    disabled={saving}
                    className="bg-green-600 text-white px-6 py-2 rounded-xl hover:bg-green-700 duration-300 disabled:opacity-60"
                  >
                    {saving ? "Saving..." : "Save"}
                  </button>
                  <button
                    onClick={handleCancel}
                    className="bg-gray-200 text-gray-700 px-6 py-2 rounded-xl hover:bg-gray-300 duration-300"
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <button
                  onClick={() => setIsEdit(true)}
                  className="bg-blue-600 text-white px-6 py-2 rounded-xl hover:bg-blue-700 duration-300"
                >
                  Edit Profile
                </button>
              )}
            </div>
          </div>
        </div>

        <Section title="Personal Information">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              { label: "Email Address", key: "email", type: "email" },
              { label: "Phone Number", key: "phone", type: "text" },
              { label: "Address Line 1", key: "address1", type: "text" },
              { label: "Address Line 2", key: "address2", type: "text" },
            ].map(({ label, key, type }) => (
              <Field
                key={key}
                label={label}
                value={userData[key]}
                isEdit={isEdit}
                type={type}
                onChange={(value) => setUserData({ ...userData, [key]: value })}
              />
            ))}
          </div>
        </Section>

        <Section title="Basic Information">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Field
              label="Date of Birth"
              value={userData.dob}
              isEdit={isEdit}
              type="date"
              onChange={(value) => setUserData({ ...userData, dob: value })}
            />

            <div>
              <p className="text-gray-500 mb-1">Gender</p>
              {isEdit ? (
                <select
                  value={userData.gender}
                  onChange={(e) => setUserData({ ...userData, gender: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 outline-none focus:border-blue-500"
                >
                  <option>Male</option>
                  <option>Female</option>
                  <option>Other</option>
                </select>
              ) : (
                <p className="font-medium text-gray-800">{userData.gender}</p>
              )}
            </div>

            {[
              { label: "Blood Group", key: "blood_group" },
              { label: "Height", key: "height" },
              { label: "Weight", key: "weight" },
            ].map(({ label, key }) => (
              <Field
                key={key}
                label={label}
                value={userData[key]}
                isEdit={isEdit}
                onChange={(value) => setUserData({ ...userData, [key]: value })}
              />
            ))}
          </div>
        </Section>

        <Section title="Clinical Details">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              { label: "Allergies", key: "allergies", placeholder: "No allergies" },
              { label: "Chronic Diseases", key: "diseases", placeholder: "Diabetes, Asthma..." },
              { label: "Current Medications", key: "medications", placeholder: "Enter medications" },
              { label: "Emergency Contact", key: "emergency", placeholder: "+94 77 123 4567" },
            ].map(({ label, key, placeholder }) => (
              <Field
                key={key}
                label={label}
                value={userData[key]}
                isEdit={isEdit}
                placeholder={placeholder}
                onChange={(value) => setUserData({ ...userData, [key]: value })}
              />
            ))}

            <div className="md:col-span-2">
              <p className="text-gray-500 mb-1">Medical History</p>
              {isEdit ? (
                <textarea
                  rows="4"
                  value={userData.history}
                  placeholder="Enter medical history"
                  onChange={(e) => setUserData({ ...userData, history: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 outline-none focus:border-blue-500 resize-none"
                />
              ) : (
                <p className="font-medium text-gray-800">{userData.history || "No medical history available"}</p>
              )}
            </div>
          </div>
        </Section>
      </motion.div>
    </div>
  );
};

const Section = ({ title, children }) => (
  <div className="mt-12">
    <h2 className="text-2xl font-semibold text-gray-800 mb-6 border-b pb-3">{title}</h2>
    {children}
  </div>
);

const Field = ({ label, value, isEdit, type = "text", placeholder, onChange }) => (
  <div>
    <p className="text-gray-500 mb-1">{label}</p>
    {isEdit ? (
      <input
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full border border-gray-300 rounded-lg px-4 py-2 outline-none focus:border-blue-500"
      />
    ) : (
      <p className="font-medium text-gray-800">{value || placeholder || "—"}</p>
    )}
  </div>
);

export default MyProfile;
