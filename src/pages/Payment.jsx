import React, { useState } from "react";
import { motion } from "framer-motion";
import { useLocation } from "react-router-dom";
import { getCurrentUser } from "../lib/auth";
import { createPayment } from "../lib/api";

function Payment() {
  const location = useLocation();
  const bookingDetails = location.state || {};

  const doctorName = bookingDetails.doctorName || "Dr. Sithija Himantha";
  const branchName = bookingDetails.branchName || "Negombo Branch";
  const appointmentDate = bookingDetails.date || "2026-05-28";
  const appointmentTime = bookingDetails.time || "9.00 AM";
  const fee = bookingDetails.fee || 2500;
  const appointmentId = bookingDetails.appointmentId || null;

  const [paymentMethod, setPaymentMethod] = useState("");
  const [success, setSuccess] = useState(false);
  const [processing, setProcessing] = useState(false);

  const handlePayment = async (e) => {
    e.preventDefault();

    if (paymentMethod === "") {
      alert("Please select a payment method");
      return;
    }

    if (!appointmentId) {
      alert("Appointment not found. Please book an appointment first.");
      return;
    }

    setProcessing(true);

    try {
      const { user, role, profile } = await getCurrentUser();
      if (!user) {
        alert("Please log in to complete payment.");
        return;
      }

      if (role !== "patient" || !profile) {
        throw new Error("Only patients can complete appointment payments.");
      }

      const formData = new FormData(e.target);
      const cardNumber = formData.get("cardNumber");
      const cardLast4 =
        paymentMethod === "Card" && cardNumber
          ? String(cardNumber).replace(/\s/g, "").slice(-4)
          : null;

      await createPayment({
        appointmentId,
        patientId: profile.id,
        amount: fee,
        paymentMethod,
        cardLast4,
      });

      setSuccess(true);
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

        {/* Heading */}
        <h1 className="text-4xl font-bold text-center text-blue-600 mb-3">
          Appointment Payment
        </h1>

        <p className="text-center text-gray-500 mb-8">
          Complete your appointment booking securely
        </p>

        {!success ? (
          <form onSubmit={handlePayment}>

            {/* Appointment Summary */}
            <div className="bg-gray-100 p-5 rounded-2xl mb-8">

              <h2 className="text-2xl font-bold mb-4 text-gray-800">
                Appointment Details
              </h2>

              <div className="space-y-2 text-gray-600">
                <p>
                  <span className="font-semibold">
                    Doctor:
                  </span>{" "}
                  {doctorName}
                </p>

                <p>
                  <span className="font-semibold">
                    Branch:
                  </span>{" "}
                  {branchName}
                </p>

                <p>
                  <span className="font-semibold">
                    Date:
                  </span>{" "}
                  {appointmentDate}
                </p>

                <p>
                  <span className="font-semibold">
                    Time:
                  </span>{" "}
                  {appointmentTime}
                </p>

                <p className="text-xl font-bold text-blue-600 mt-4">
                  Rs. {fee}
                </p>
              </div>
            </div>

            {/* Payment Methods */}
            <div className="mb-8">

              <h2 className="text-2xl font-bold text-gray-800 mb-5">
                Select Payment Method
              </h2>

              <div className="space-y-4">

                {/* Cash */}
                <label className="flex items-center gap-4 border p-4 rounded-2xl cursor-pointer hover:border-blue-500">

                  <input
                    type="radio"
                    name="payment"
                    value="Cash"
                    onChange={(e) =>
                      setPaymentMethod(e.target.value)
                    }
                  />

                  <div>
                    <h3 className="font-bold text-lg">
                      Cash Payment
                    </h3>

                    <p className="text-gray-500">
                      Pay physically at hospital
                    </p>
                  </div>
                </label>

                {/* Card */}
                <label className="flex items-center gap-4 border p-4 rounded-2xl cursor-pointer hover:border-blue-500">

                  <input
                    type="radio"
                    name="payment"
                    value="Card"
                    onChange={(e) =>
                      setPaymentMethod(e.target.value)
                    }
                  />

                  <div>
                    <h3 className="font-bold text-lg">
                      Card Payment
                    </h3>

                    <p className="text-gray-500">
                      Visa / MasterCard accepted
                    </p>
                  </div>
                </label>

              </div>
            </div>

            {/* Card Inputs */}
            {paymentMethod === "Card" && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-4 mb-8"
              >

                <input
                  type="text"
                  name="cardHolder"
                  placeholder="Card Holder Name"
                  className="w-full border p-3 rounded-xl"
                />

                <input
                  type="text"
                  name="cardNumber"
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

            {/* Submit Button */}
            <button
              type="submit"
              disabled={processing}
              className="w-full bg-blue-600 text-white py-4 rounded-2xl hover:bg-blue-700 transition text-lg font-semibold disabled:bg-gray-400"
            >
              {processing ? "Processing..." : "Confirm Payment"}
            </button>

          </form>
        ) : (

          /* Success Message */
          <motion.div
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            className="text-center py-10"
          >

            <div className="text-6xl mb-4">
              ✅
            </div>

            <h2 className="text-3xl font-bold text-green-600">
              Payment Successful
            </h2>

            <p className="text-gray-600 mt-4">
              Your appointment has been booked successfully.
            </p>

          </motion.div>
        )}

      </motion.div>
    </div>
  );
}

export default Payment;