import React, { useState } from "react";
import { motion } from "framer-motion";

function FeedBack() {

  // FIX HERE
  const [feedbacks, setFeedbacks] = useState([]);

  const [formData, setFormData] = useState({
    name: "",
    rating: "",
    message: "",
  });

  // Handle Input Change
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Submit Feedback
  const handleSubmit = (e) => {
    e.preventDefault();

    if (
      formData.name === "" ||
      formData.rating === "" ||
      formData.message === ""
    ) {
      alert("Please fill all fields");
      return;
    }

    setFeedbacks([
      ...feedbacks,
      {
        ...formData,
        id: Date.now(),
      },
    ]);

    // Clear Form
    setFormData({
      name: "",
      rating: "",
      message: "",
    });
  };

  return (
    <div className="min-h-screen bg-gray-100 py-10 px-4">

      {/* Heading */}
      <motion.div
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center"
      >
        <h1 className="text-4xl font-bold text-blue-600">
          Patient Feedback
        </h1>

        <p className="text-gray-600 mt-3">
          Share your experience with our doctors
        </p>
      </motion.div>

      {/* Main Container */}
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-10 mt-10">

        {/* Feedback Form */}
        <motion.div
          initial={{ opacity: 0, x: -40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-white p-8 rounded-3xl shadow-xl"
        >

          <h2 className="text-2xl font-bold text-blue-600 mb-6">
            Give Feedback
          </h2>

          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Name */}
            <div>
              <label className="block mb-2 font-medium">
                Patient Name
              </label>

              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter your name"
                className="w-full border p-3 rounded-xl outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>

            {/* Rating */}
            <div>
              <label className="block mb-2 font-medium">
                Rating
              </label>

              <select
                name="rating"
                value={formData.rating}
                onChange={handleChange}
                className="w-full border p-3 rounded-xl outline-none focus:ring-2 focus:ring-blue-400"
              >
                <option value="">Select Rating</option>
                <option value="⭐">⭐</option>
                <option value="⭐⭐">⭐⭐</option>
                <option value="⭐⭐⭐">⭐⭐⭐</option>
                <option value="⭐⭐⭐⭐">⭐⭐⭐⭐</option>
                <option value="⭐⭐⭐⭐⭐">⭐⭐⭐⭐⭐</option>
              </select>
            </div>

            {/* Message */}
            <div>
              <label className="block mb-2 font-medium">
                Feedback Message
              </label>

              <textarea
                name="message"
                rows="5"
                value={formData.message}
                onChange={handleChange}
                placeholder="Write your feedback..."
                className="w-full border p-3 rounded-xl outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full bg-blue-600 text-white py-3 rounded-xl hover:bg-blue-700 transition duration-300"
            >
              Submit Feedback
            </button>

          </form>
        </motion.div>

        {/* Feedback Display */}
        <motion.div
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-white p-8 rounded-3xl shadow-xl"
        >

          <h2 className="text-2xl font-bold text-blue-600 mb-6">
            Patient Reviews
          </h2>

          {feedbacks.length === 0 ? (
            <p className="text-gray-500">
              No feedback available yet.
            </p>
          ) : (
            <div className="space-y-5">

              {feedbacks.map((item) => (
                <div
                  key={item.id}
                  className="bg-gray-100 p-5 rounded-2xl"
                >

                  <div className="flex justify-between items-center">
                    <h3 className="font-bold text-lg text-gray-800">
                      {item.name}
                    </h3>

                    <span className="text-yellow-500 text-xl">
                      {item.rating}
                    </span>
                  </div>

                  <p className="text-gray-600 mt-3 leading-7">
                    {item.message}
                  </p>

                </div>
              ))}

            </div>
          )}

        </motion.div>
      </div>
    </div>
  );
}

export default FeedBack;