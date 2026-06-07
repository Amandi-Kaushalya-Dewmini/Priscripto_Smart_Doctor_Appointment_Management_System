import React from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { div } from "framer-motion/client";

const SpecialityMenu = () => {
    const navigate = useNavigate();
    const specialities = [
        { id: 1, name: "Dermatologist", image: "src/assets/Dermatologist.svg" },
        { id: 2, name: "Gastroenterologist", image: "src/assets/Gastroenterologist.svg" },
        { id: 3, name: "Gynecologist", image: "src/assets/Gynecologist.svg" },
        { id: 4, name: "Pediatricians", image: "src/assets/Pediatricians.svg" },
        { id: 5, name: "Neurologist", image: "src/assets/Neurologist.svg" },
    ];

    const handleSpecialityClick = (speciality) => {
        navigate(`/doctor/${speciality.id}`);
    };

    return (
        <div classnamr= "w-full mx-auto mt-28 gap-6 ">
            <h2 className="text-3xl font-bold mb-8 text-center m-auto">Choose Your Speciality</h2>
            <p className="text-lg text-gray-600 text-center">
                Select a speciality to find the best doctors for your needs.
                </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-6 mt-10">
            {specialities.map((speciality) => (
                <motion.div
                    key={speciality.id}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleSpecialityClick(speciality)}
                >
                    <img src={speciality.image} alt={speciality.name} />
                    <h3>{speciality.name}</h3>
                </motion.div>

            ))}


            </div>

                  {/* See More Button */}
      <div className="flex justify-center mt-12">

        <button className="bg-blue-500 hover:bg-blue-700 text-white px-8 py-3 rounded-full shadow-md transition-all duration-300 hover:scale-105" onClick={() => navigate('/doctor')} >
          See More
        </button>

      </div>

        </div>
    );
};

export default SpecialityMenu;