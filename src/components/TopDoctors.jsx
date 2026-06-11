import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { formatDoctorName } from "../lib/formatters";
import { supabase } from "../lib/supabase";

const TopDoctors = () => {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        // select all fields to avoid errors if some columns don't exist in different schemas
        const { data, error } = await supabase
          .from("doctors")
          .select("*")
          .order("join_date", { ascending: false });

        if (error) throw error;
        setDoctors(data || []);
      } catch (err) {
        console.error("Failed to load top doctors:", err);
        // show the actual error message when available to aid debugging
        setError(err?.message || "Unable to load doctors at the moment.");
      } finally {
        setLoading(false);
      }
    };

    fetchDoctors();
  }, []);

  // carousel state
  const [currentIndex, setCurrentIndex] = useState(0);
  const [visibleCount, setVisibleCount] = useState(4);

  useEffect(() => {
    const updateVisible = () => {
      const w = window.innerWidth;
      if (w >= 1024) setVisibleCount(4);
      else if (w >= 768) setVisibleCount(2);
      else setVisibleCount(1);
    };

    updateVisible();
    window.addEventListener("resize", updateVisible);
    return () => window.removeEventListener("resize", updateVisible);
  }, []);

  const maxIndex = Math.max(0, doctors.length - visibleCount);
  const prev = () => setCurrentIndex((i) => Math.max(0, i - 1));
  const next = () => setCurrentIndex((i) => Math.min(maxIndex, i + 1));

  // keep currentIndex in bounds when doctors or visibleCount change
  useEffect(() => {
    setCurrentIndex((i) => Math.min(i, Math.max(0, doctors.length - visibleCount)));
  }, [doctors.length, visibleCount]);

  // autoplay: move one-by-one and reverse at ends
  const [direction, setDirection] = useState(1); // 1 forward, -1 backward
  const [paused, setPaused] = useState(false);
  const AUTOPLAY_MS = 3000;

  useEffect(() => {
    if (doctors.length <= visibleCount) return;
    if (paused) return;

    const id = setInterval(() => {
      setCurrentIndex((i) => {
        const attempt = i + direction;
        if (attempt > maxIndex) {
          // reverse and step back
          setDirection(-1);
          return Math.max(0, i - 1);
        }
        if (attempt < 0) {
          setDirection(1);
          return Math.min(maxIndex, i + 1);
        }
        return attempt;
      });
    }, AUTOPLAY_MS);

    return () => clearInterval(id);
  }, [doctors.length, visibleCount, direction, paused, maxIndex]);

  const getDoctorImage = (doctor) => {
    if (doctor.profile_image) {
      return doctor.profile_image;
    }
    return "/src/assets/doc5.png";
  };

  return (
    <div className="w-full mx-auto mt-28">
      <div className="text-center">
        <h2 className="text-4xl font-bold text-gray-800">Top Doctors to Book</h2>
        <p className="text-gray-600 mt-4">
          Simply browse through our extensive list of trusted doctors.
        </p>
      </div>

      {loading ? (
        <p className="text-center mt-16 text-gray-600">Loading doctors...</p>
      ) : error ? (
        <p className="text-center mt-16 text-red-600">{error}</p>
      ) : (
        <div className="relative mt-14">
          <button
            onClick={prev}
            disabled={currentIndex <= 0}
            className="absolute left-0 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white px-3 py-2 rounded-full shadow z-10 disabled:opacity-40 ml-2"
            aria-label="Previous"
          >
            ‹
          </button>

          <div className="overflow-hidden">
            <div
              className="flex items-stretch"
              style={{
                transform: `translateX(-${(currentIndex * 100) / visibleCount}%)`,
                transition: "transform 400ms ease",
                width: "100%",
              }}
            >
              {doctors.map((doctor, index) => (
                <motion.div
                  key={doctor.id}
                  initial={{ opacity: 0, y: 40 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.05 }}
                  whileHover={{ scale: 1.03 }}
                  className="bg-white border border-gray-200 rounded-3xl overflow-hidden shadow-md cursor-pointer m-2"
                  style={{
                    flex: `0 0 ${100 / visibleCount}%`,
                    maxWidth: `${100 / visibleCount}%`,
                  }}
                >
                  <img
                    src={getDoctorImage(doctor)}
                    alt={formatDoctorName(doctor.full_name)}
                    className="w-full h-72 object-cover"
                  />

                  <div className="p-5">
                    <h3 className="text-xl font-semibold mt-3">
                      {formatDoctorName(doctor.full_name)}
                    </h3>
                    <p className="text-gray-600 mt-1">{doctor.specialization}</p>
                  </div>

                  <div className="flex items-center gap-2 px-5 py-3 border-t border-gray-200">
                    {(() => {
                      const isAvailable = doctor.available ?? true;
                      return (
                        <>
                          <span
                            className={`w-2 h-2 rounded-full ${isAvailable ? "bg-green-500" : "bg-red-500"}`}
                          ></span>

                          <p className={`text-sm ${isAvailable ? "text-green-500" : "text-red-500"}`}>
                            {isAvailable ? "Available" : "Not Available"}
                          </p>
                        </>
                      );
                    })()}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          <button
            onClick={next}
            disabled={currentIndex >= maxIndex}
            className="absolute right-0 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white px-3 py-2 rounded-full shadow z-10 disabled:opacity-40 mr-2"
            aria-label="Next"
          >
            ›
          </button>
        </div>
      )}

      <div className="flex justify-center mt-12">
        <button
          className="bg-blue-500 hover:bg-blue-700 text-white px-8 py-3 rounded-full shadow-md transition-all duration-300 hover:scale-105"
          onClick={() => (window.location.href = "/doctor")}
        >
          See More
        </button>
      </div>
    </div>
  );
};

export default TopDoctors;
