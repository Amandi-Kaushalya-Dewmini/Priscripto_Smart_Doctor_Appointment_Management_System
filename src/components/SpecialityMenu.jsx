import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { supabase } from "../lib/supabase";

// Existing avatars (keep these files)
import DermatologistImg from "../assets/Dermatologist.svg";
import GastroenterologistImg from "../assets/Gastroenterologist.svg";
import GynecologistImg from "../assets/Gynecologist.svg";
import PediatriciansImg from "../assets/Pediatricians.svg";
import NeurologistImg from "../assets/Neurologist.svg";

const SpecialityMenu = () => {
  const navigate = useNavigate();
  const [specialization, setSpecialization] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const AUTO_PLAY_MS = 3000;

  // Map database speciality names to existing avatars
  const specialityImages = {
    Dermatologist: DermatologistImg,
    Gastroenterologist: GastroenterologistImg,
    Gynecologist: GynecologistImg,
    Pediatricians: PediatriciansImg,
    Neurologist: NeurologistImg,
  };

  useEffect(() => {
    fetchSpecialization();
  }, []);

  const fetchSpecialization = async () => {
    try {
      const { data, error } = await supabase
        .from("specialization")
        .select("id, specialization_name")
        .order("specialization_name");

      if (error) throw error;

      setSpecialization(data || []);
    } catch (error) {
      console.error("Error fetching specializations:", error);
      setSpecialization([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSpecializationClick = (specialization) => {
    navigate(`/doctor/${encodeURIComponent(specialization.specialization_name || specialization.id)}`);
  };

  const pageSize = 3;
  const pages = [];
  for (let i = 0; i < specialization.length; i += pageSize) {
    pages.push(specialization.slice(i, i + pageSize));
  }

  useEffect(() => {
    if (activeIndex >= pages.length) {
      setActiveIndex(0);
    }
  }, [pages.length, activeIndex]);

  useEffect(() => {
    if (pages.length <= 1) return;

    const interval = setInterval(() => {
      setActiveIndex((current) => {
        const nextIndex = current + direction;

        if (nextIndex >= pages.length) {
          setDirection(-1);
          return current - 1;
        }

        if (nextIndex < 0) {
          setDirection(1);
          return current + 1;
        }

        return nextIndex;
      });
    }, AUTO_PLAY_MS);

    return () => clearInterval(interval);
  }, [pages.length, direction]);

  return (
    <div className="w-full mx-auto mt-28 gap-6">
      <h2 className="text-3xl font-bold mb-8 text-center m-auto">
        Choose Your Speciality
      </h2>

      <p className="text-lg text-gray-600 text-center">
        Select a speciality to find the best doctors for your needs.
      </p>

      <div className="relative w-full max-w-5xl mx-auto mt-10 overflow-hidden">
        {loading ? (
          <p className="text-center w-full py-16">Loading specialities...</p>
        ) : specialization.length === 0 ? (
          <p className="text-center w-full py-16 text-gray-500">No specialities available.</p>
        ) : (
          <>
            <div
              className="flex transition-transform duration-700 ease-out"
              style={{ width: `${pages.length * 100}%`, transform: `translateX(-${activeIndex * (100 / pages.length)}%)` }}
            >
              {pages.map((page, pageIndex) => (
                <div key={pageIndex} className="w-full flex justify-center gap-4 px-2">
                  {page.map((spec) => (
                    <motion.div
                      key={spec.id}
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleSpecializationClick(spec)}
                      className="w-full max-w-sm flex flex-col items-center bg-white rounded-3xl shadow-lg p-8"
                    >
                      <img
                        src={specialityImages[spec.specialization_name] || DermatologistImg}
                        alt={spec.specialization_name}
                        className="w-32 h-32 object-contain"
                      />

                      <h3 className="mt-6 text-xl font-semibold text-gray-800 text-center">
                        {spec.specialization_name}
                      </h3>
                    </motion.div>
                  ))}
                </div>
              ))}
            </div>

            <div className="flex items-center justify-center gap-2 mt-6">
              {pages.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveIndex(idx)}
                  className={`w-3 h-3 rounded-full transition-colors ${idx === activeIndex ? 'bg-blue-600' : 'bg-gray-300'}`}
                  aria-label={`Show page ${idx + 1}`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* See More Button */}
      <div className="flex justify-center mt-12">
        <button
          className="bg-blue-500 hover:bg-blue-700 text-white px-8 py-3 rounded-full shadow-md transition-all duration-300 hover:scale-105"
          onClick={() => navigate("/doctor")}
        >
          See More
        </button>
      </div>
    </div>
  );
};

export default SpecialityMenu;