import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Link, useParams } from "react-router-dom";
import { formatDoctorName } from "../lib/formatters";
import { supabase } from "../lib/supabase";
import BackButton from "../components/BackButton";

const Doctor = () => {
  const { speciality } = useParams();
  const [selectedSpecialty, setSelectedSpecialty] = useState(() =>
    speciality ? decodeURIComponent(speciality) : "All"
  );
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
     return doctor.profile_image || "src/assets/doc placeholder.png";
  };

  return (
  <div className="w-full min-h-screen flex bg-gray-100">
      {/* Sidebar */}
      <div className="w-56 bg-white shadow-lg p-4 hidden md:block">
        <h2 className="text-2xl font-bold text-blue-600 mb-6">
          Specialties
        </h2>
        <div className="flex flex-col gap-3">
          {specialties.map((item, index) => (
            <button
              key={index}
              onClick={() => setSelectedSpecialty(item)}
              className={`px-4 py-3 rounded-xl text-left transition duration-300 cursor-pointer
              ${
                selectedSpecialty === item
                  ? "bg-blue-600 text-white"
                  : "bg-gray-100 hover:bg-blue-100 text-gray-700"
              }`}
            >
              {item}
            </button>
          ))}
       

      </div>
    </div>

   {/* Main Content */}
      <div className="flex-1 px-6 py-8">
        <div className="mb-6 flex justify-start">
          <BackButton title="Home" fallbackRoute="/" />
        </div>
{/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-center text-4xl font-bold text-blue-600">
            Doctor Directory
          </h1>
          <p className="text-center mt-4 text-gray-600 max-w-2xl mx-auto">
            Find and consult our trusted specialist doctors.
          </p>
        </motion.div>

           {/* Mobile specialties horizontal scroll */}
        <div className="flex gap-2 overflow-x-auto pb-3 mt-6 md:hidden">
          {specialties.map((item, index) => (
            <button
              key={index}
              onClick={() => setSelectedSpecialty(item)}
              className={`px-4 py-2 rounded-full whitespace-nowrap text-sm cursor-pointer
              ${
                selectedSpecialty === item
                  ? "bg-blue-600 text-white"
                  : "bg-white border text-gray-600"
              }`}
            >
              {item}
            </button>
          ))}
        </div>

 {/* Doctor Cards */}
        {loading ? (
          <p className="text-center mt-16 text-gray-600 animate-pulse">Loading doctors...</p>
        ) : error ? (
          <p className="text-center mt-16 text-red-600">{error}</p>
        ) : filteredDoctors.length === 0 ? (
          <p className="text-center mt-16 text-gray-500">No doctors found for this specialty.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mt-10">
            {filteredDoctors.map((doctor, index) => (
              <motion.div
                key={doctor.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.4,
                  delay: index * 0.05,
                }}
                className="bg-white rounded-3xl shadow-md overflow-hidden hover:shadow-xl transition duration-300 flex flex-col h-full border border-gray-100"
              >
                <img
                  src={getDoctorImage(doctor)}
                  alt={formatDoctorName(doctor.full_name)}
                  className="w-full h-56 object-cover bg-gray-50"
                />

               <div className="p-5 flex flex-col flex-grow text-center items-center justify-between">
                  <div>
                    <h2 className="text-xl font-bold text-gray-800">
                      {formatDoctorName(doctor.full_name)}
                    </h2>
                    <p className="text-blue-600 mt-1 font-semibold text-sm">
                      {doctor.specialization}
                    </p>
                  </div>
                 <div className="mt-6 flex flex-col gap-2 w-full">
                    <Link to={`/appointment/${doctor.id}`} className="w-full">
                      <button className="w-full bg-blue-600 text-white py-2 rounded-xl hover:bg-blue-700 transition duration-300 font-semibold text-sm cursor-pointer">
                        Book Appointment
                      </button>
                    </Link>
                      <Link to={`/DoctorCalendarUI?doctorId=${doctor.id}&branchId=1`} className="w-full">
                      <button className="w-full bg-amber-500 text-white py-2 rounded-xl hover:bg-amber-600 transition duration-300 font-semibold text-sm cursor-pointer">
                        View Schedule
                      </button>
                    </Link>
                  </div>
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
