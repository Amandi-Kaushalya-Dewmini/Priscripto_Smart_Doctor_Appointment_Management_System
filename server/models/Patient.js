import mongoose from "mongoose";

const patientSchema = new mongoose.Schema(
  {
    sourceId: { type: String, index: true, unique: true, sparse: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, default: "" },
    phone: { type: String, default: "" },
    image: { type: String, default: "" },
  },
  { timestamps: true }
);

export default mongoose.model("Patient", patientSchema);

