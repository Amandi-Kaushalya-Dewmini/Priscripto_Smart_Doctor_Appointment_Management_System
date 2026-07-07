import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Link, useNavigate, useParams } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { getCurrentUser } from "../lib/auth";
import { formatDoctorName } from "../lib/formatters";
import BackButton from "../components/BackButton";

const BookAppointment = () => {
  const navigate = useNavigate();
  const { doctorId } = useParams();

  const [doctors, setDoctors] = useState([]);
  const [branches, setBranches] = useState([]);
  const [selectedDoctorId, setSelectedDoctorId] = useState(() => doctorId || "");
  const [selectedBranchId, setSelectedBranchId] = useState("");
  const [appointmentDate, setAppointmentDate] = useState("");
  const [appointmentTime, setAppointmentTime] = useState("");
  const [notes, setNotes] = useState("");

  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDropdownData = async () => {
      try {
        setLoading(true);
        setError(null);

        // Fetch doctors
        const { data: doctorsData, error: doctorsError } = await supabase
          .from("doctors")
          .select("id, full_name, specialization, consultation_fee, profile_image");

        if (doctorsError) throw doctorsError;
        setDoctors(doctorsData || []);

        // Fetch branches
        const { data: branchesData, error: branchesError } = await supabase
          .from("branches")
          .select("id, branch_name");

        if (branchesError) throw branchesError;
        setBranches(branchesData || []);
      } catch (err) {
        console.error("Failed to load doctors or branches:", err);
        setError("Failed to load options from backend. Please refresh the page.");
      } finally {
        setLoading(false);
      }
    };

    fetchDropdownData();
  }, []);

  const getDoctorId = (doctor) => doctor?._id ?? doctor?.id;

  const activeDoctorId = selectedDoctorId || doctorId || "";

  const selectedDoctor = doctors.find(
    (doctor) => String(getDoctorId(doctor)) === String(activeDoctorId)
  );

  const relatedDoctors = selectedDoctor
    ? doctors.filter(
        (doctor) =>
          doctor.specialization === selectedDoctor.specialization &&
          String(getDoctorId(doctor)) !== String(getDoctorId(selectedDoctor))
      )
    : [];

  const getDoctorImage = (doctor) => {
    return doctor?.profile_image || "/src/assets/doc10.png";
  };

  const handleBookAppointment = async (e) => {
    e.preventDefault();

    if (!activeDoctorId || !selectedBranchId || !appointmentDate || !appointmentTime) {
      alert("Please fill in all fields.");
      return;
    }

    setBooking(true);

    try {
      // 1. Get authenticated user & role & profile
      const { user, role, profile } = await getCurrentUser();
      if (!user) {
        alert("Please log in to book an appointment.");
        navigate("/login");
        return;
      }

      if (role !== "patient" || !profile) {
        throw new Error("Only patients can book appointments. Please sign in with a patient account.");
      }

      const doc = doctors.find((d) => String(d.id) === String(activeDoctorId));
      const branch = branches.find((b) => String(b.id) === String(selectedBranchId));
      const amount = doc ? Number(doc.consultation_fee || 0) : 2500;

      const bookingDraft = {
        patientId: profile.id,
        patientName: profile.full_name || user.user_metadata?.full_name || "Patient",
        patientEmail: profile.email || user.email || "",
        patientPhone: profile.phone || "",
        doctorId: activeDoctorId,
        doctorName: doc ? doc.full_name : "Doctor",
        doctorEmail: doc?.email || "",
        specialization: doc?.specialization || "",
        branchId: selectedBranchId,
        branchName: branch ? branch.branch_name : "Branch",
        date: appointmentDate,
        time: appointmentTime,
        amount,
        notes,
      };

      sessionStorage.setItem("priscripto_pending_booking", JSON.stringify(bookingDraft));

      navigate("/Payment", {
        state: bookingDraft,
      });
    } catch (err) {
      console.error("Failed to book appointment:", err);
      alert(err.message || "An error occurred while booking. Please try again.");
     } finally {
      setBooking(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 px-4 py-10">
      <div className="max-w-4xl mx-auto mb-6 flex justify-start">
        <BackButton />
      </div>

      {/* Heading */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center mb-10"
      >
        <h1 className="text-4xl font-bold text-blue-600">
          Book an Appointment
        </h1>
        <p className="text-gray-600 mt-3">
          Schedule your appointment with our professional doctors.
        </p>
      </motion.div>

      {selectedDoctor && (
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-md mx-auto bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition duration-300 mb-10"
        >
          <img
            src={getDoctorImage(selectedDoctor)}
            alt={formatDoctorName(selectedDoctor.full_name)}
            className="w-full h-64 object-cover"
          />

          <div className="p-5 text-center">
            <h2 className="text-xl font-bold text-gray-800">
              {formatDoctorName(selectedDoctor.full_name)}
            </h2>

            <p className="text-blue-600 mt-2 font-medium">
              {selectedDoctor.specialization}
            </p>
          </div>
        </motion.div>
      )}

      {/* Form Card */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="max-w-md mx-auto bg-white p-8 rounded-2xl shadow-xl"
      >

        <h2 className="text-2xl font-bold mb-6 text-gray-800 text-center">
          Appointment Form
        </h2>

        {error && (
          <div className="mb-5 text-center text-red-500 font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleBookAppointment} className="space-y-5">

          {/* Doctor Selection */}
          <div>
            <label className="block text-gray-700 font-medium mb-2">
              Select Doctor
            </label>

            <select
              required
              value={activeDoctorId}
              onChange={(e) => setSelectedDoctorId(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select Doctor</option>
              {doctors.map((doc) => (
                <option key={doc.id} value={doc.id}>
                  {doc.full_name} - {doc.specialization}
                </option>
              ))}
            </select>
          </div>

          {/* branches selection */}
          <div>
            <label className="block text-gray-700 font-medium mb-2">
              Select Branch
            </label>
            <select
              required
              value={selectedBranchId}
              onChange={(e) => setSelectedBranchId(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select Branch</option>
              {branches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.branch_name}
                </option>
              ))}
            </select>
          </div>


          {/* Date */}
          <div>
            <label className="block text-gray-700 font-medium mb-2">
              Appointment Date
            </label>

            <input
              required
              type="date"
              value={appointmentDate}
              onChange={(e) => setAppointmentDate(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Time */}
          <div>
            <label className="block text-gray-700 font-medium mb-2">
              Appointment Time
            </label>

            <input
              required
              type="time"
              value={appointmentTime}
              onChange={(e) => setAppointmentTime(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Notes */}
          <div>
            <label className="block text-gray-700 font-medium mb-2">
              Notes
            </label>

            <textarea
              rows="4"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Describe your symptoms or reason..."
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            ></textarea>
          </div>

          {/* Button */}
          <button
            type="submit"
            disabled={loading || booking}
            className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition duration-300 disabled:bg-gray-400"
          >
            {loading ? "Loading..." : booking ? "Booking..." : "Book Appointment"}
          </button>

        </form>
      </motion.div>

      {selectedDoctor && relatedDoctors.length > 0 && (
        <div className="max-w-6xl mx-auto mt-10">
          <h2 className="text-2xl font-bold mb-6 text-gray-800 text-center">
            Related Doctors
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {relatedDoctors.map((doctor, index) => (
              <motion.div
                key={getDoctorId(doctor)}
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

                  <Link
                    to={`/appointment/${getDoctorId(doctor)}`}
                    onClick={() => setSelectedDoctorId(String(getDoctorId(doctor)))}
                  >
                    <button className="mt-5 bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700 transition duration-300">
                      Book Appointment
                    </button>
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default BookAppointment;
