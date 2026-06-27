import mongoose from "mongoose";

const appointmentSchema = new mongoose.Schema(
  {
    bookingNumber: { type: String, required: true, unique: true, index: true },
    patientId: { type: String, required: true, index: true },
    doctorId: { type: String, required: true, index: true },
    patientName: { type: String, required: true, trim: true },
    patientEmail: { type: String, default: "" },
    doctorName: { type: String, required: true, trim: true },
    doctorEmail: { type: String, default: "" },
    appointmentDate: { type: Date, required: true, index: true },
    appointmentTime: { type: String, required: true },
    amount: { type: Number, required: true },
    paymentMethod: {
      type: String,
      enum: ["cash", "online"],
      required: true,
    },
    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed"],
      default: "pending",
    },
    appointmentStatus: {
      type: String,
      enum: ["pending", "confirmed", "cancelled", "completed", "rescheduled"],
      default: "pending",
    },
    notes: { type: String, default: "" },
    transactionId: { type: String, default: "" },
  },
  { timestamps: true }
);

export default mongoose.model("Appointment", appointmentSchema);

