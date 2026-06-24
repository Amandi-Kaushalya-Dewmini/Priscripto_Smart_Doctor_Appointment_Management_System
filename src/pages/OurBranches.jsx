import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { formatDoctorName } from "../lib/formatters";
import { Link } from "react-router-dom";
import { supabase } from "../lib/supabase";

function OurBranches() {
  const [doctors, setDoctors] = useState([]);
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedBranch, setSelectedBranch] = useState("All");
  const [selectedSpecialization, setSelectedSpecialization] =
    useState("All");

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const { data, error } = await supabase
          .from("doctors")
          .select("*")
          .order("join_date", { ascending: false });

        if (error) throw error;
        setDoctors(data || []);
      } catch (err) {
        console.error("Failed to load doctors:", err);
        setError(err?.message || "Unable to load doctors at the moment.");
      } finally {
        setLoading(false);
      }
    };

    fetchDoctors();
  }, []);

  useEffect(() => {
    const fetchBranches = async () => {
      try {
        const { data, error } = await supabase
          .from("branches")
          .select("id,branch_name")
          .order("branch_name", { ascending: true });

        if (error) throw error;
        setBranches(data || []);
      } catch (err) {
        console.warn("Failed to load branch list:", err);
      }
    };

    fetchBranches();
  }, []);

  const branchOptions = [
    "All",
    ...new Set(
      (branches.length > 0
        ? branches.map((branch) => branch.branch_name)
        : doctors.map((doctor) => doctor.branch || doctor.branch_name)
      ).filter(Boolean)
    ),
  ];

  const specializationOptions = [
    "All",
    ...Array.from(
      new Set(
        doctors
          .map((doctor) => doctor.specialization || doctor.specialization_name)
          .filter(Boolean)
      )
    ),
  ];

  const getDoctorName = (doctor) =>
    doctor.full_name || doctor.name || doctor.display_name || "Doctor";

  const getDoctorBranch = (doctor) =>
    doctor.branch || doctor.branch_name || "Branch";

  const getDoctorSpecialization = (doctor) =>
    doctor.specialization || doctor.specialization_name || "General";

  const getDoctorDate = (doctor) =>
    doctor.available_date || doctor.date || "Coming soon";

  const getDoctorTime = (doctor) =>
    doctor.available_time || doctor.time || "Check availability";

  const getDoctorImage = (doctor) =>
    doctor.profile_image || doctor.image || "/src/assets/doc5.png";

  const filteredDoctors = doctors.filter((doctor) => {
    const branchMatch =
      selectedBranch === "All" ||
      getDoctorBranch(doctor) === selectedBranch;

    const specializationMatch =
      selectedSpecialization === "All" ||
      getDoctorSpecialization(doctor) === selectedSpecialization;

    return branchMatch && specializationMatch;
  });

  return (
    <div className="min-h-screen bg-gray-100 py-10 px-4">

      {/* Heading */}
      <motion.div
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-10"
      >
        <h1 className="text-4xl font-bold text-blue-600">
          Our Branches
        </h1>

        <p className="text-gray-600 mt-3">
          Find doctors by branch & specialization
        </p>
      </motion.div>

      {/* Main Layout */}
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-4 gap-8">

        {/* Sidebar */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white p-6 rounded-3xl shadow-xl h-fit"
        >
          <h2 className="text-2xl font-bold text-blue-600 mb-6">
            Filters
          </h2>

          {/* Branch Filter */}
          <div className="mb-8">
            <h3 className="font-semibold mb-3">
              Select Branch
            </h3>

            <div className="space-y-3">
              {branchOptions.map((branch) => (
                <button
                  key={branch}
                  onClick={() => setSelectedBranch(branch)}
                  className={`w-full text-left px-4 py-2 rounded-xl transition ${
                    selectedBranch === branch
                      ? "bg-blue-600 text-white"
                      : "bg-gray-100 hover:bg-blue-100"
                  }`}
                >
                  {branch}
                </button>
              ))}
            </div>
          </div>

          {/* Specialization Filter */}
          <div>
            <h3 className="font-semibold mb-3">
              Specialization
            </h3>

            <div className="space-y-3">
              {specializationOptions.map((specialization) => (
                <button
                  key={specialization}
                  onClick={() =>
                    setSelectedSpecialization(
                      specialization
                    )
                  }
                  className={`w-full text-left px-4 py-2 rounded-xl transition ${
                    selectedSpecialization === specialization
                      ? "bg-blue-600 text-white"
                      : "bg-gray-100 hover:bg-blue-100"
                  }`}
                >
                  {specialization}
                </button>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Doctor Cards */}
        <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-2 gap-6">
          {loading ? (
            <div className="lg:col-span-3 col-span-1 text-center py-10 text-gray-600">
              Loading doctors...
            </div>
          ) : error ? (
            <div className="lg:col-span-3 col-span-1 text-center py-10 text-red-600">
              {error}
            </div>
          ) : filteredDoctors.length === 0 ? (
            <div className="lg:col-span-3 col-span-1 text-center py-10 text-gray-600">
              No doctors match the selected filters.
            </div>
          ) : (
            filteredDoctors.map((doctor) => (
              <motion.div
                key={doctor.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ scale: 1.03 }}
                className="bg-white rounded-3xl shadow-xl overflow-hidden"
              >

                {/* Doctor Image */}
                <img
                  src={getDoctorImage(doctor)}
                  alt={formatDoctorName(getDoctorName(doctor))}
                  className="w-full h-64 object-cover"
                />

                {/* Content */}
                <div className="p-6">

                  <h2 className="text-2xl font-bold text-gray-800">
                    {formatDoctorName(getDoctorName(doctor))}
                  </h2>

                  <p className="text-blue-600 font-medium mt-2">
                    {getDoctorSpecialization(doctor)}
                  </p>

                  <div className="mt-5 space-y-2 text-gray-600">

                    <p>
                      <span className="font-semibold">
                        Branch:
                      </span>{" "}
                      {getDoctorBranch(doctor)}
                    </p>

                    <p>
                      <span className="font-semibold">
                        Available Date:
                      </span>{" "}
                      {getDoctorDate(doctor)}
                    </p>

                    <p>
                      <span className="font-semibold">
                        Time:
                      </span>{" "}
                      {getDoctorTime(doctor)}
                    </p>
                  </div>

                  {/* Button */}
                  <Link to={`/appointment/${doctor.id}`}>
                    <button className="mt-6 w-full bg-blue-600 text-white py-3 rounded-xl hover:bg-blue-700 transition">
                      Book Appointment
                    </button>
                  </Link>

                </div>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default OurBranches;
