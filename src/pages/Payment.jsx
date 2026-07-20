import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { useLocation, useNavigate } from "react-router-dom";
import { getCurrentUser } from "../lib/auth";
import { createAppointmentBooking, createPayment } from "../lib/api";
import { sendConfirmationEmail, sendDoctorNotification, sendPaymentReceipt } from "../lib/emailService";

function Payment() {
  const navigate = useNavigate();
  const location = useLocation();
  const bookingDetails = useMemo(() => {
    const fromState = location.state || {};
    const fromStorage = JSON.parse(sessionStorage.getItem("priscripto_pending_booking") || "null") || {};
    return { ...fromStorage, ...fromState };
  }, [location.state]);

  const doctorName = bookingDetails.doctorName || "Doctor";
  const appointmentDate = bookingDetails.date || "—";
  const appointmentTime = bookingDetails.time || "—";
  const amount = bookingDetails.amount || bookingDetails.fee || 0;

  const [paymentMethod, setPaymentMethod] = useState("");
  const [processing, setProcessing] = useState(false);

  const handlePayment = async (e) => {
    e.preventDefault();

    if (!paymentMethod) {
      alert("Please select a payment method");
      return;
    }

    if (!bookingDetails.doctorId || !bookingDetails.patientId) {
      alert("Appointment details are missing. Please book again.");
      return;
    }

    setProcessing(true);

    try {
      const { user, role, profile } = await getCurrentUser();
      if (!user) {
        alert("Please log in to complete payment.");
        navigate("/login");
        return;
      }

      if (role !== "patient" || !profile) {
        throw new Error("Only patients can complete appointment payments.");
      }

      const paymentStatus = paymentMethod === "cash" ? "pending" : "completed";
      const appointmentStatus = paymentMethod === "cash" ? "pending" : "confirmed";

      // Step 1: Create appointment record in Supabase
      const appointment = await createAppointmentBooking({
        patient_id: profile.id,
        doctor_id: bookingDetails.doctorId,
        branch_id: bookingDetails.branchId,
        schedule_id: bookingDetails.scheduleId || null,
        appointment_date: bookingDetails.date,
        appointment_time: bookingDetails.time,
        reason: bookingDetails.notes || "",
        status: appointmentStatus,
      });

      // Step 2: Create payment record in Supabase
      await createPayment({
        appointmentId: appointment.id,
        patientId: profile.id,
        amount: Number(amount),
        paymentMethod,
        cardLast4: null,
      });

<<<<<<< HEAD
=======
<<<<<<< Updated upstream
       // Step 3: Fire email notifications (fire-and-forget — non-blocking)
      const patientEmail = profile.email || user.email || "";
      const patientName  = profile.full_name || user.email || "Patient";

      // 3a. Appointment confirmation to patient
=======
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358
      // Step 3: Fire email + SMS notifications (fire-and-forget — non-blocking)
      const patientEmail =
        profile.email ||
        user.email ||
        bookingDetails.patientEmail ||
        "";
      const patientName = profile.full_name || user.email || "Patient";
      const patientPhone = profile.phone || profile.phone_number || "";

      if (!patientEmail) {
        console.error("Patient email missing", {
          profile,
          user
        });

        throw new Error(
          "Patient email not found. Please update your profile email."
        );
      }
      // 3a. Appointment confirmation to patient (email + SMS)
<<<<<<< HEAD
=======
>>>>>>> Stashed changes
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358
      sendConfirmationEmail({
        appointmentId: appointment.id,
        patientEmail,
        patientName,
<<<<<<< HEAD
=======
<<<<<<< Updated upstream
        doctorName,
        date: bookingDetails.date,
        time: bookingDetails.time,
        department: bookingDetails.department || "",
        branch: bookingDetails.branchName || "",
=======
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358
        patientId: profile.id,
        phoneNumber: patientPhone,
        doctorName,
        appointmentDate: bookingDetails.date,
        appointmentTime: bookingDetails.time,
        department: bookingDetails.department || "",
        branchName: bookingDetails.branchName || "",
        branchAddress: bookingDetails.branchAddress || "",
<<<<<<< HEAD
=======
>>>>>>> Stashed changes
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358
      });

      // 3b. Doctor notification
      if (bookingDetails.doctorEmail) {
        sendDoctorNotification({
          appointmentId: appointment.id,
          doctorEmail: bookingDetails.doctorEmail,
          doctorName,
          patientName,
<<<<<<< HEAD
=======
<<<<<<< Updated upstream
          date: bookingDetails.date,
          time: bookingDetails.time,
=======
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358
          appointmentDate: bookingDetails.date,
          appointmentTime: bookingDetails.time,
          department: bookingDetails.department || "",
          branchName: bookingDetails.branchName || "",
<<<<<<< HEAD
=======
>>>>>>> Stashed changes
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358
          reason: bookingDetails.notes || "",
        });
      }

      // 3c. Payment receipt to patient
      if (paymentMethod !== "cash") {
        sendPaymentReceipt({
          appointmentId: appointment.id,
          patientEmail,
          patientName,
<<<<<<< HEAD
=======
<<<<<<< Updated upstream
          doctorName,
          date: bookingDetails.date,
          time: bookingDetails.time,
=======
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358
          patientId: profile.id,
          doctorName,
          appointmentDate: bookingDetails.date,
          appointmentTime: bookingDetails.time,
          branchName: bookingDetails.branchName || "",
<<<<<<< HEAD
=======
>>>>>>> Stashed changes
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358
          amount: Number(amount),
          paymentMethod,
          paymentStatus,
        });
      }
<<<<<<< HEAD

=======
<<<<<<< Updated upstream
      
=======

>>>>>>> Stashed changes
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358
      const successState = {
        bookingNumber: `APT-${String(appointment.id).slice(-6).toUpperCase() || "XXXXXX"}`,
        doctorName: doctorName,
        appointmentDate: bookingDetails.date,
        appointmentTime: bookingDetails.time,
        paymentMethod,
        paymentStatus,
        amount,
      };

      sessionStorage.setItem("priscripto_last_booking", JSON.stringify(successState));
      sessionStorage.removeItem("priscripto_pending_booking");
      navigate("/booking-success", { state: successState });
    } catch (err) {
      console.error("Payment failed:", err);
      alert(err.message || "Payment failed. Please try again.");
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center px-4 py-10">
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl p-8"
      >
        <h1 className="text-4xl font-bold text-center text-blue-600 mb-3">
          Appointment Payment
        </h1>

        <p className="text-center text-gray-500 mb-8">
          Complete your appointment booking securely
        </p>

        <form onSubmit={handlePayment}>
          <div className="bg-gray-100 p-5 rounded-2xl mb-8">
            <h2 className="text-2xl font-bold mb-4 text-gray-800">
              Appointment Details
            </h2>

            <div className="space-y-2 text-gray-600">
              <p><span className="font-semibold">Doctor:</span> {doctorName}</p>
              <p><span className="font-semibold">Date:</span> {appointmentDate}</p>
              <p><span className="font-semibold">Time:</span> {appointmentTime}</p>
              {bookingDetails.branchName && (
                <p><span className="font-semibold">Branch:</span> {bookingDetails.branchName}</p>
              )}
              <p className="text-xl font-bold text-blue-600 mt-4">Rs. {amount}</p>
            </div>
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-5">
              Select Payment Method
            </h2>

            <div className="space-y-4">
              <label className="flex items-center gap-4 border p-4 rounded-2xl cursor-pointer hover:border-blue-500">
                <input
                  type="radio"
                  name="payment"
                  value="cash"
                  onChange={(e) => setPaymentMethod(e.target.value)}
                />
                <div>
                  <h3 className="font-bold text-lg">Cash Payment</h3>
                  <p className="text-gray-500">Pay physically at hospital</p>
                </div>
              </label>

              <label className="flex items-center gap-4 border p-4 rounded-2xl cursor-pointer hover:border-blue-500">
                <input
                  type="radio"
                  name="payment"
                  value="online"
                  onChange={(e) => setPaymentMethod(e.target.value)}
                />
                <div>
                  <h3 className="font-bold text-lg">Online Payment</h3>
                  <p className="text-gray-500">Secure gateway placeholder</p>
                </div>
              </label>
            </div>
          </div>

          {paymentMethod === "online" && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-4 mb-8"
            >
              <input
                type="text"
                placeholder="Card Holder Name"
                className="w-full border p-3 rounded-xl"
              />
              <input
                type="text"
                placeholder="Card Number"
                className="w-full border p-3 rounded-xl"
              />
              <div className="grid grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="MM/YY"
                  className="border p-3 rounded-xl"
                />
                <input
                  type="text"
                  placeholder="CVV"
                  className="border p-3 rounded-xl"
                />
              </div>
            </motion.div>
          )}

          <button
            type="submit"
            disabled={processing}
            className="w-full bg-blue-600 text-white py-4 rounded-2xl hover:bg-blue-700 transition text-lg font-semibold disabled:bg-gray-400"
          >
            {processing ? "Processing..." : "Confirm Payment"}
          </button>
        </form>
      </motion.div>
    </div>
  );
}

export default Payment;
