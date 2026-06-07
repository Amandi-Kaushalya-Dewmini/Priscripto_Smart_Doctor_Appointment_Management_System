import React from "react";
import { motion } from "framer-motion";

const doctors = [
  {
    id: 1,
    name: "Dr. Bethmi Amaya",
    specialization: "Cardiologist",
    available: true,
    image:
      "src/assets/doc5.png",
  },

  {
    id: 2,
    name: "Dr. Ishani Sewwandi",
    specialization: "Dentist",
    available: true,
    image:
      "src/assets/doc2.png",
  },

  {
    id: 3,
    name: "Dr. Kavindu Perera",
    specialization: "Neurologist",
    available: false,
    image:
      "src/assets/doc3.png",
  },

  {
    id: 4,
    name: "Dr. Nadeesha Fernando",
    specialization: "Pediatrician",
    available: true,
    image:
      "src/assets/doc4.png",
  },
];

const TopDoctors = () => {
  return (
    <div className="w-full mx-auto mt-28">

      {/* Heading */}
      <div className="text-center">
        <h2 className="text-4xl font-bold text-gray-800">
          Top Doctors to Book
        </h2>

        <p className="text-gray-600 mt-4">
          Simply browse through our extensive list of trusted doctors.
        </p>
      </div>

      {/* Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 mt-14">

        {doctors.map((doctor, index) => (

          <motion.div
            key={doctor.id}
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.2 }}
            whileHover={{ scale: 1.05 }}
            className="bg-white border border-gray-200 rounded-3xl overflow-hidden shadow-md cursor-pointer"
          >

            {/* Doctor Image */}
            <img
              src={doctor.image}
              alt={doctor.name}
              className="w-full h-72 object-cover"
            />

            {/* Content */}
            <div className="p-5">


              {/* Name */}
              <h3 className="text-xl font-semibold mt-3">
                {doctor.name}
              </h3>

              {/* Specialization */}
              <p className="text-gray-600 mt-1">
                {doctor.specialization}
              </p>

            </div>

             {/* Availability */}
              <div className="flex items-center gap-2 px-5 py-3 border-t border-gray-200">

                <span
                  className={`w-2 h-2 rounded-full ${
                    doctor.available
                      ? "bg-green-500"
                      : "bg-red-500"
                  }`}
                ></span>

                <p
                  className={`text-sm ${
                    doctor.available
                      ? "text-green-500"
                      : "text-red-500"
                  }`}
                >
                  {doctor.available
                    ? "Available"
                    : "Not Available"}
                </p>

              </div>

          </motion.div>

        ))}

      </div>

      {/* See More Button */}
      <div className="flex justify-center mt-12">

        <button className="bg-blue-500 hover:bg-blue-700 text-white px-8 py-3 rounded-full shadow-md transition-all duration-300 hover:scale-105" onClick={() => window.location.href = '/doctor'} >
          See More
        </button>

      </div>

    </div>
  );
};

export default TopDoctors;