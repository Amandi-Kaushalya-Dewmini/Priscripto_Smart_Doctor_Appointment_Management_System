import React from "react";
import { motion } from "framer-motion";

const Contact = () => {
  return (
    <div className="px-6 md:px-16 lg:px-24 xl:px-32 py-16">
      
      {/* Heading */}
      <motion.div
        initial={{ opacity: 0, y: -30 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
        className="text-center mb-14"
      >
        <h1 className="text-4xl md:text-5xl font-bold text-gray-800">
          Contact <span className="text-blue-600">Us</span>
        </h1>

        <p className="text-gray-500 mt-4 max-w-2xl mx-auto">
          We’re here to help you with appointments, support, and any
          healthcare-related questions you may have.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        
        {/* Left Side */}
        <motion.div
          initial={{ opacity: 0, x: -80 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{
            type: "spring",
            stiffness: 120,
            damping: 12,
          }}
        >
          <img
            src="src\assets\contact_image.png"
            alt="contact"
            className="rounded-3xl shadow-lg w-full object-cover"
          />
        </motion.div>

        {/* Right Side */}
        <motion.div
          initial={{ opacity: 0, x: 80 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{
            type: "spring",
            stiffness: 120,
            damping: 12,
          }}
          className="bg-white shadow-xl rounded-3xl p-8"
        >
          <h2 className="text-3xl font-semibold text-gray-800 mb-6">
            Get In Touch
          </h2>

          <form className="space-y-5">
            
            <div>
              <label className="text-gray-600 font-medium">
                Full Name
              </label>

              <input
                type="text"
                placeholder="Enter your name"
                className="w-full mt-2 border border-gray-300 rounded-xl px-4 py-3 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="text-gray-600 font-medium">
                Email Address
              </label>

              <input
                type="email"
                placeholder="Enter your email"
                className="w-full mt-2 border border-gray-300 rounded-xl px-4 py-3 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="text-gray-600 font-medium">
                Message
              </label>

              <textarea
                rows="5"
                placeholder="Write your message..."
                className="w-full mt-2 border border-gray-300 rounded-xl px-4 py-3 outline-none focus:border-blue-500 resize-none"
              ></textarea>
            </div>

            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.92 }}
              transition={{
                type: "spring",
                stiffness: 300,
                damping: 10,
              }}
              className="w-full bg-blue-600 text-white py-3 rounded-xl text-lg font-medium hover:bg-blue-700 duration-300"
            >
              Send Message
            </motion.button>
          </form>

        {/* Contact Info */}
      <div className="mt-8 space-y-4 text-gray-600">

  {/* Location */}
  <a
    href="https://maps.google.com/?q=Negombo,Sri Lanka"
    target="_blank"
    rel="noopener noreferrer"
    className="flex items-center gap-3 hover:text-blue-600 duration-300"
  >
    📍 Negombo, Sri Lanka
  </a>

  {/* Phone */}
  <a
    href="tel:+94712345678"
    className="flex items-center gap-3 hover:text-blue-600 duration-300"
  >
    📞 +94 71 234 5678
  </a>

  {/* Email */}
  <a
    href="mailto:smartcare@gmail.com"
    className="flex items-center gap-3 hover:text-blue-600 duration-300"
  >
    ✉️ dewmidev@gmail.com
  </a>

</div>
        </motion.div>
      </div>
    </div>
  );
};

export default Contact;