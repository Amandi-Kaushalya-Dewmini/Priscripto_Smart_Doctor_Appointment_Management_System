import React from "react";
import { motion } from "framer-motion";
import { Library } from "lucide-react";
import { Link } from "react-router-dom";

const Banner = () => {
  return (
    <div className="flex flex-col md:flex-row items-center justify-between w-full mx-auto mt-10">

      {/* Left Content */}
      <motion.div
        className="md:w-1/2"
        initial={{ x: -100, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.8 }}
      >
        <h1 className="text-4xl md:text-5xl font-bold leading-tight">
          Book Your Doctor <br /> Appointment Easily
        </h1>

        <p className="text-gray-600 mt-4">
          Find trusted doctors, book appointments instantly, and manage your
          health from anywhere with SmartCare system.
        </p>

<Link
          to="/BookAppointment"
          className="mt-6 inline-block bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition duration-300"
        >
          Get Started
        </Link>
      </motion.div>

      {/* Right Image */}
        <motion.img

           src="src\assets\banner doc2.png"
        alt="doctor banner"
        animate={{ y: [0, -30, 0] }}
        transition={{
          duration: 4,
          repeat: Infinity,
          ease: "linear",
        }}
        style={{ willChange: "transform" }}
        className="w-full max-w-lg transform-gpu will-change-transform object-contain mt-10 md:mt-0  "
      />

    </div>
  );
};

export default Banner;