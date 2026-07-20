import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Printer, Download, CalendarCheck2 } from "lucide-react";
import BackButton from "../components/BackButton";

const BookingSuccess = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const booking = location.state || JSON.parse(sessionStorage.getItem("priscripto_last_booking") || "null") || {};

  const details = [
    ["Booking Number", booking.bookingNumber || "—"],
    ["Doctor Name", booking.doctorName || "—"],
    ["Date", booking.appointmentDate || booking.date || "—"],
    ["Time", booking.appointmentTime || booking.time || "—"],
    ["Payment Method", booking.paymentMethod || "—"],
    ["Payment Status", booking.paymentStatus || "—"],
    ["Amount", booking.amount != null ? `Rs. ${booking.amount}` : "—"],
  ];

  const handlePrint = () => window.print();

  const handleDownload = () => {
    const html = `
      <html>
        <head>
          <title>Receipt ${booking.bookingNumber || ""}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 32px; color: #111827; }
            h1 { color: #2563eb; margin-bottom: 8px; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            td { border: 1px solid #e5e7eb; padding: 10px 12px; }
            td:first-child { font-weight: 700; width: 40%; background: #f9fafb; }
          </style>
        </head>
        <body>
          <h1>Priscripto</h1>
          <p>Booking Receipt</p>
          <table>
            ${details.map(([label, value]) => `<tr><td>${label}</td><td>${value}</td></tr>`).join("")}
          </table>
        </body>
      </html>`;

    const blob = new Blob([html], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `receipt-${booking.bookingNumber || "booking"}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-gray-100 px-4 py-10 print:bg-white">
      <style>{`
        @media print {
          nav, .no-print { display: none !important; }
          body { background: white !important; }
        }
      `}</style>

      
      <div className="max-w-2xl mx-auto mb-6 flex justify-start no-print">
        <BackButton title="My Appointments" fallbackRoute="/ViewCanceling" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-2xl mx-auto bg-white rounded-2xl shadow-xl p-8"
      >
        <div className="flex items-center gap-3 mb-4 text-green-600">
          <CalendarCheck2 size={28} />
          <h1 className="text-3xl font-bold">Booking Confirmed</h1>
        </div>
        <p className="text-gray-500 mb-8">Your appointment has been created successfully.</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {details.map(([label, value]) => (
            <div key={label} className="bg-gray-50 rounded-xl p-4">
              <p className="text-xs uppercase tracking-wider text-gray-400">{label}</p>
              <p className="mt-1 font-semibold text-gray-800">{value}</p>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-3 mt-8 no-print">
          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-2 bg-blue-600 text-white px-5 py-3 rounded-lg font-medium hover:bg-blue-700 transition"
          >
            <Printer size={16} /> Print Receipt
          </button>
          <button
            onClick={handleDownload}
            className="inline-flex items-center gap-2 bg-gray-800 text-white px-5 py-3 rounded-lg font-medium hover:bg-gray-900 transition"
          >
            <Download size={16} /> Download Receipt
          </button>
          <button
            onClick={() => navigate("/ViewCanceling")}
            className="inline-flex items-center gap-2 bg-white border border-gray-200 text-gray-700 px-5 py-3 rounded-lg font-medium hover:bg-gray-50 transition"
          >
            View Appointment
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default BookingSuccess;
