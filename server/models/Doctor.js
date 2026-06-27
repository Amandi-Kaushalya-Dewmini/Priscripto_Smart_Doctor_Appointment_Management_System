import mongoose from "mongoose";

const doctorSchema = new mongoose.Schema(
  {
    sourceId: { type: String, index: true, unique: true, sparse: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, default: "" },
    phone: { type: String, default: "" },
    specialization: { type: String, default: "" },
    image: { type: String, default: "" },
    consultationFee: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model("Doctor", doctorSchema);

