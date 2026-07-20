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
    const fetchData = async () => {
      try {
        setLoading(true);
        // Fetch active assignments with joined doctor & branch details
        const { data: assignments, error: assignErr } = await supabase
          .from("doctor_branches")
          .select(`
            id,
            available_day,
            start_time,
            end_time,
            room_number,
            status,
            doctors ( id, full_name, specialization, profile_image ),
            branches ( id, branch_name )
          `)
          .eq("status", "active");

        if (assignErr) throw assignErr;

        // Map each assignment row into a flat card-friendly object
        const mapped = (assignments || []).map((row) => ({
          id: row.id,
          doctor_id: row.doctors?.id,
          full_name: row.doctors?.full_name || "Doctor",
          specialization: row.doctors?.specialization || "General",
          profile_image: row.doctors?.profile_image || null,
          branch: row.branches?.branch_name || "Branch",
          branch_id: row.branches?.id,
          available_day: row.available_day || "Coming soon",
          start_time: row.start_time,
          end_time: row.end_time,
          room_number: row.room_number,
        }));

        setDoctors(mapped);

        // Extract unique branch names for the filter sidebar
        const uniqueBranches = [
          ...new Map(
            (assignments || [])
              .filter((r) => r.branches?.branch_name)
              .map((r) => [r.branches.id, { id: r.branches.id, branch_name: r.branches.branch_name }])
          ).values(),
        ].sort((a, b) => a.branch_name.localeCompare(b.branch_name));

        setBranches(uniqueBranches);
      } catch (err) {
        console.error("Failed to load branch assignments:", err);
        setError(err?.message || "Unable to load doctors at the moment.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const branchOptions = [
    "All",
    ...branches.map((b) => b.branch_name),
  ];

  const specializationOptions = [
    "All",
    ...Array.from(
      new Set(
        doctors
          .map((doctor) => doctor.specialization)
          .filter(Boolean)
      )
    ),
  ];

  const getDoctorName = (doctor) =>
    doctor.full_name || "Doctor";

  const getDoctorBranch = (doctor) =>
    doctor.branch || "Branch";

  const getDoctorSpecialization = (doctor) =>
    doctor.specialization || "General";

  const getDoctorDate = (doctor) =>
    doctor.available_day || "Coming soon";

  const fmtTime = (t) => {
    if (!t) return "";
    const [h, m] = t.split(":");
    const hour = parseInt(h, 10);
    const ampm = hour >= 12 ? "PM" : "AM";
    const h12 = hour % 12 || 12;
    return `${h12}:${m} ${ampm}`;
  };

  const getDoctorTime = (doctor) => {
    if (doctor.start_time && doctor.end_time) {
      return `${fmtTime(doctor.start_time)} - ${fmtTime(doctor.end_time)}`;
    }
    return "Check availability";
  };

  const getDoctorImage = (doctor) =>
    doctor.profile_image || "/src/assets/doc5.png";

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
              {selectedBranch !== "All"
                ? "No doctors available at this branch."
                : "No doctors match the selected filters."}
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
                        Available Day:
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
                  <Link to={`/appointment/${doctor.doctor_id}`}>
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
