import React, { useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";

const doctors = [
  {
    id: 1,
    name: "Dr. Sithija Himantha",
    specialization: "Cardiologist",
    branch: "Colombo Branch",
    date: "2026-05-25",
    time: "9.00 AM - 1.00 PM",
    image:
      "src/assets/doc6.png",
  },

  {
    id: 2,
    name: "Dr. Nisha Talagala",
    specialization: "Neurologist",
    branch: "Negombo Branch",
    date: "2026-05-26",
    time: "2.00 PM - 6.00 PM",
    image:
      "src/assets/doc7.png",
  },

  {
    id: 3,
    name: "Dr. Amanda Perera",
    specialization: "Dermatologist",
    branch: "Kandy Branch",
    date: "2026-05-27",
    time: "10.00 AM - 4.00 PM",
    image:
      "src/assets/doc8.png",
  },

  {
    id: 4,
    name: "Dr. Kavindu Silva",
    specialization: "Cardiologist",
    branch: "Negombo Branch",
    date: "2026-05-28",
    time: "8.00 AM - 12.00 PM",
    image:
      "src/assets/doc9.png",
  },
];

function OurBranches() {
  const [selectedBranch, setSelectedBranch] = useState("All");
  const [selectedSpecialization, setSelectedSpecialization] =
    useState("All");

  // Filter Logic
  const filteredDoctors = doctors.filter((doctor) => {
    const branchMatch =
      selectedBranch === "All" ||
      doctor.branch === selectedBranch;

    const specializationMatch =
      selectedSpecialization === "All" ||
      doctor.specialization === selectedSpecialization;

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
              {[
                "All",
                "Colombo Branch",
                "Negombo Branch",
                "Kandy Branch",
              ].map((branch) => (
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
              {[
                "All",
                "Cardiologist",
                "Neurologist",
                "Dermatologist",
              ].map((specialization) => (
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

          {filteredDoctors.map((doctor) => (
            <motion.div
              key={doctor.id}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ scale: 1.03 }}
              className="bg-white rounded-3xl shadow-xl overflow-hidden"
            >

              {/* Doctor Image */}
              <img
                src={doctor.image}
                alt={doctor.name}
                className="w-full h-64 object-cover"
              />

              {/* Content */}
              <div className="p-6">

                <h2 className="text-2xl font-bold text-gray-800">
                  {doctor.name}
                </h2>

                <p className="text-blue-600 font-medium mt-2">
                  {doctor.specialization}
                </p>

                <div className="mt-5 space-y-2 text-gray-600">

                  <p>
                    <span className="font-semibold">
                      Branch:
                    </span>{" "}
                    {doctor.branch}
                  </p>

                  <p>
                    <span className="font-semibold">
                      Available Date:
                    </span>{" "}
                    {doctor.date}
                  </p>

                  <p>
                    <span className="font-semibold">
                      Time:
                    </span>{" "}
                    {doctor.time}
                  </p>
                </div>

                {/* Button */}
                <Link to="/BookAppointment">
                  <button className="mt-6 w-full bg-blue-600 text-white py-3 rounded-xl hover:bg-blue-700 transition">
                    Book Appointment
                  </button>
                </Link>

              </div>
            </motion.div>
          ))}

        </div>
      </div>
    </div>
  );
}

export default OurBranches;