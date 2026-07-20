import React, { useState } from "react";
import { motion } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import BackButton from "../components/BackButton";
<<<<<<< HEAD
import { sendWelcomeSMS } from "../services/smsService";
=======
<<<<<<< Updated upstream
=======
import { sendWelcomeSMS } from "../services/smsService";
>>>>>>> Stashed changes
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358

const Login = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.id]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      const { data, error } = await supabase.auth.signInWithPassword({
        email: formData.email,
        password: formData.password,
      });

      if (error) {
        alert(error.message);
        return;
      }

      const role = data.user?.user_metadata?.role;

      alert("Login Successful!");

      if (role === "admin") {
        navigate("/");
      } else if (role === "doctor") {
        navigate("/");
      } else {
        // Patient flow: check and send welcome SMS if not already sent
        try {
          const { data: patientProfile } = await supabase
            .from("patient")
            .select("*")
            .eq("auth_id", data.user.id)
            .single();

          if (patientProfile && patientProfile.phone) {
            // Check if welcome SMS already sent to prevent duplicates
            const { data: existingSMS } = await supabase
              .from("sms_logs")
              .select("id")
              .eq("patient_id", patientProfile.id)
              .eq("sms_type", "welcome")
              .limit(1);

            if (!existingSMS || existingSMS.length === 0) {
              await sendWelcomeSMS({
                patientId: patientProfile.id,
                name: patientProfile.full_name,
                phone: patientProfile.phone,
              });
            }
          }
        } catch (smsErr) {
          console.error("Error checking/sending login welcome SMS:", smsErr);
        }
        navigate("/");
      }
    } catch (error) {
      console.error(error);
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100 px-4">
      <div className="w-full max-w-md mb-6 flex justify-start">
        <BackButton title="Home" fallbackRoute="/" />
      </div>
      <motion.div
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
        className="bg-white shadow-2xl rounded-2xl p-8 w-full max-w-md"
      >
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800">
            Login <span className="text-blue-600">Page</span>
          </h1>

          <p className="text-gray-500 mt-3">
            Welcome back! Please login to continue.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="mb-5">
            <label
              htmlFor="email"
              className="block text-gray-700 font-semibold mb-2"
            >
              Email
            </label>

            <input
              type="email"
              id="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter your email"
              required
              className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="mb-6">
            <label
              htmlFor="password"
              className="block text-gray-700 font-semibold mb-2"
            >
              Password
            </label>

            <input
              type="password"
              id="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter your password"
              required
              className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition duration-300 disabled:bg-gray-400"
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <p className="text-center text-gray-500 mt-6">
          Don’t have an account?{" "}
          <Link
            to="/createaccount"
            className="text-blue-600 hover:underline font-semibold"
          >
            Register
          </Link>
        </p>
      </motion.div>
    </div>
  );
};

export default Login;