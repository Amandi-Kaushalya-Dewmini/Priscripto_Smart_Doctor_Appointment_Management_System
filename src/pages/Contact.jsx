import { useState } from "react";
import { motion } from "framer-motion";
import { supabase } from "../lib/supabase";
import contactImage from "../assets/contact_image.png";
import BackButton from "../components/BackButton";

const Contact = () => {
  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });
  const [loadingSubmit, setLoadingSubmit] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null);

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const { full_name, email, phone, subject, message } = formData;

    // Validate required fields before submission
    if (
      !full_name.trim() ||
      !email.trim() ||
      !phone.trim() ||
      !subject.trim() ||
      !message.trim()
    ) {
      setSubmitStatus({
        type: "error",
        message: "Please fill in all required fields before submitting.",
      });
      return;
    }

    setLoadingSubmit(true);
    setSubmitStatus(null);

    try {
      const { error } = await supabase.from("contact_messages").insert([
        {
          full_name: full_name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          subject: subject.trim(),
          message: message.trim(),
          created_at: new Date().toISOString(),
        },
      ]);

      if (error) {
        throw error;
      }

      setSubmitStatus({
        type: "success",
        message: "Your message has been sent successfully. We will contact you soon.",
      });
      setFormData({ full_name: "", email: "", phone: "", subject: "", message: "" });
    } catch (err) {
      console.error("Contact form submission failed:", err);
      setSubmitStatus({
        type: "error",
        message: err.message || "Unable to submit your message. Please try again later.",
      });
    } finally {
      setLoadingSubmit(false);
    }
  };

  return (
    <div className="px-6 md:px-16 lg:px-24 xl:px-32 py-16">
      
            <div className="mb-6 flex justify-start">
        <BackButton title="Home" fallbackRoute="/" />
      </div>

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
            src={contactImage}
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

          <form className="space-y-5" onSubmit={handleSubmit}>
            <div>
              <label className="text-gray-600 font-medium">
                Full Name
              </label>

              <input
                type="text"
                name="full_name"
                value={formData.full_name}
                onChange={handleInputChange}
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
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                placeholder="Enter your email"
                className="w-full mt-2 border border-gray-300 rounded-xl px-4 py-3 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="text-gray-600 font-medium">
                Phone Number
              </label>

              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleInputChange}
                placeholder="Enter your phone number"
                className="w-full mt-2 border border-gray-300 rounded-xl px-4 py-3 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="text-gray-600 font-medium">
                Subject
              </label>

              <input
                type="text"
                name="subject"
                value={formData.subject}
                onChange={handleInputChange}
                placeholder="Subject"
                className="w-full mt-2 border border-gray-300 rounded-xl px-4 py-3 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="text-gray-600 font-medium">
                Message
              </label>

              <textarea
                rows="5"
                name="message"
                value={formData.message}
                onChange={handleInputChange}
                placeholder="Write your message..."
                className="w-full mt-2 border border-gray-300 rounded-xl px-4 py-3 outline-none focus:border-blue-500 resize-none"
              ></textarea>
            </div>

            {submitStatus ? (
              <div
                className={`rounded-xl px-4 py-3 text-sm ${
                  submitStatus.type === "success"
                    ? "bg-green-100 text-green-700"
                    : "bg-red-100 text-red-700"
                }`}
                aria-live="polite"
              >
                {submitStatus.message}
              </div>
            ) : null}

            <motion.button
              type="submit"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.92 }}
              transition={{
                type: "spring",
                stiffness: 300,
                damping: 10,
              }}
              disabled={loadingSubmit}
              className="w-full bg-blue-600 text-white py-3 rounded-xl text-lg font-medium hover:bg-blue-700 duration-300 disabled:opacity-70"
            >
              {loadingSubmit ? "Sending..." : "Send Message"}
            </motion.button>
          </form>

          {/* Contact Info */}
          <div className="mt-8 space-y-4 text-gray-600">
            <a
              href="https://maps.google.com/?q=Galle,Sri Lanka"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 hover:text-blue-600 duration-300"
            >
              📍 Galle, Sri Lanka
            </a>

            <a
              href="tel:+94712345678"
              className="flex items-center gap-3 hover:text-blue-600 duration-300"
            >
              📞 +94 71 234 5678
            </a>

            <a
              href="mailto:dewmidev@gmail.com"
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