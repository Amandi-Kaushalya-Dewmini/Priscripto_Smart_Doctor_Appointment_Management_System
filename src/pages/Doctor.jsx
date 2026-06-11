import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Link, useParams } from "react-router-dom";
import { formatDoctorName } from "../lib/formatters";
import { supabase } from "../lib/supabase";

const Doctor = () => {
  const { speciality } = useParams();
  const [selectedSpecialty, setSelectedSpecialty] = useState("All");
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const { data, error } = await supabase
          .from("doctors")
          .select("id, full_name, specialization, profile_image")
          .order("join_date", { ascending: false });

        if (error) throw error;
        setDoctors(data || []);
      } catch (err) {
        console.error("Failed to load doctors:", err);
        setError(err?.message || "Unable to load doctors.");
      } finally {
        setLoading(false);
      }
    };

    fetchDoctors();
  }, []);

  useEffect(() => {
    if (speciality) {
      setSelectedSpecialty(decodeURIComponent(speciality));
    } else {
      setSelectedSpecialty("All");
    }
  }, [speciality]);

  const specialties = [
    "All",
    ...Array.from(new Set(doctors.map((doctor) => doctor.specialization || "Other"))),
  ];

  const filteredDoctors =
    selectedSpecialty === "All"
      ? doctors
      : doctors.filter(
          (doctor) => doctor.specialization === selectedSpecialty
        );

  const getDoctorImage = (doctor) => {
    return doctor.profile_image || "/src/assets/doc10.png";
  };

  return (
  <div className="w-full min-h-screen flex bg-gray-100">

    {/* Sidebar */}
    <div className="w-56 bg-white shadow-lg p-4">

      <h2 className="text-2xl font-bold text-blue-600 mb-6">
        Specialties
      </h2>

      <div className="flex flex-col gap-3">

        {specialties.map((item, index) => (
          <button
            key={index}
            onClick={() => setSelectedSpecialty(item)}
            className={`px-4 py-3 rounded-xl text-left transition duration-300
            ${
              selectedSpecialty === item
                ? "bg-blue-600 text-white"
                : "bg-gray-100 hover:bg-blue-100"
            }`}
          >
            {item}
          </button>
        ))}

      </div>
    </div>

    {/* Main Content */}
    <div className="flex-1 px-4 py-6">

      {/* Heading */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="text-center text-4xl font-bold text-blue-600">
          Doctor Page
        </h1>

        <p className="text-center mt-4 text-gray-600 max-w-2xl mx-auto">
          Find the best doctors based on specialization.
        </p>
      </motion.div>

      {/* Doctor Cards */}
      {loading ? (
        <p className="text-center mt-10 text-gray-600">Loading doctors...</p>
      ) : error ? (
        <p className="text-center mt-10 text-red-600">{error}</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-10">

          {filteredDoctors.map((doctor, index) => (
            <motion.div
              key={doctor.id}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.5,
                delay: index * 0.1,
              }}
              className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition duration-300"
            >

            <img
              src={getDoctorImage(doctor)}
              alt={formatDoctorName(doctor.full_name)}
              className="w-full h-64 object-cover"
            />

            <div className="p-5 text-center">

              <h2 className="text-xl font-bold text-gray-800">
                {formatDoctorName(doctor.full_name)}
              </h2>

              <p className="text-blue-600 mt-2 font-medium">
                {doctor.specialization}
              </p>

              <Link to={`/MyAppointment/${doctor.id}`}>
                <button className="mt-5 bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700 transition duration-300">
                  Book Appointment
                </button>
              </Link>
              <Link to={'/DoctorCalendarUI'}>
                <button className="mt-5 bg-yellow-600 text-white px-5 py-2 rounded-lg hover:bg-yellow-700 transition duration-300">
                  View Calendar
                </button>
              </Link>

            </div>
          </motion.div>
        ))}

        </div>
      )}
    </div>
  </div>
);
};

export default Doctor;