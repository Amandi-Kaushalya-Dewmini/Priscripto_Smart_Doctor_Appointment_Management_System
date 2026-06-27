import bcrypt from "bcryptjs";
import multer from "multer";
import fs from "fs";
import path from "path";
import Admin from "../models/Admin.js";
import Doctor from "../models/Doctor.js";
import Patient from "../models/Patient.js";
import Appointment from "../models/Appointment.js";

const uploadDir = path.join(process.cwd(), "server", "uploads", "admins");
fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, "_");
    cb(null, `${Date.now()}-${safeName}`);
  },
});

export const adminUpload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype.startsWith("image/")) {
      cb(new Error("Only image files are allowed"));
      return;
    }
    cb(null, true);
  },
});

function fileUrl(req, file) {
  return `${req.protocol}://${req.get("host")}/uploads/admins/${file.filename}`;
}

export async function getAdminProfile(req, res) {
  try {
    const authId = req.user.id;
    const admin = await Admin.findOne({ authId }).lean();

    if (!admin) {
      return res.json({
        admin: {
          authId,
          name: req.user.user_metadata?.full_name || req.user.email || "Admin",
          email: req.user.email || "",
          phone: "",
          image: "",
          role: "admin",
        },
      });
    }

    return res.json({ admin });
  } catch (error) {
    return res.status(500).json({ message: error.message || "Unable to load admin profile" });
  }
}

export async function updateAdminProfile(req, res) {
  try {
    const authId = req.user.id;
    const { name, email, phone, password } = req.body;
    const image = req.file ? fileUrl(req, req.file) : undefined;
    const existing = await Admin.findOne({ authId }).lean();
    const updates = {};

    if (name !== undefined) updates.name = name;
    if (email !== undefined) updates.email = email;
    if (phone !== undefined) updates.phone = phone;
    if (image !== undefined) updates.image = image;
    if (password) {
      updates.password = await bcrypt.hash(password, 10);
    } else if (!existing?.password) {
      updates.password = await bcrypt.hash(authId, 10);
    }

    const admin = await Admin.findOneAndUpdate(
      { authId },
      {
        $set: {
          authId,
          name: name ?? existing?.name ?? req.user.user_metadata?.full_name || "Admin",
          email: email ?? existing?.email ?? req.user.email || "",
          phone: phone ?? existing?.phone ?? "",
          image: image ?? existing?.image ?? "",
          password: updates.password || existing?.password,
          role: existing?.role || "admin",
        },
      },
      { new: true, upsert: true }
    ).lean();

    if (!admin) {
      return res.status(404).json({ message: "Admin profile not found" });
    }

    return res.json({ admin });
  } catch (error) {
    return res.status(500).json({ message: error.message || "Unable to update admin profile" });
  }
}

export async function getAppointmentReport(req, res) {
  try {
    const appointments = await Appointment.find().sort({ createdAt: -1 }).lean();
    const summary = {
      totalAppointments: appointments.length,
      completedAppointments: appointments.filter((a) => a.appointmentStatus === "completed").length,
      pendingAppointments: appointments.filter((a) => a.appointmentStatus === "pending").length,
      cancelledAppointments: appointments.filter((a) => a.appointmentStatus === "cancelled").length,
    };
    return res.json({ summary, appointments });
  } catch (error) {
    return res.status(500).json({ message: error.message || "Unable to load appointment report" });
  }
}

export async function getDoctorReport(req, res) {
  try {
    const doctors = await Doctor.find().sort({ createdAt: -1 }).lean();
    return res.json({
      summary: { totalDoctors: doctors.length },
      doctors,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || "Unable to load doctor report" });
  }
}

export async function getPatientReport(req, res) {
  try {
    const patients = await Patient.find().sort({ createdAt: -1 }).lean();
    return res.json({
      summary: { totalPatients: patients.length },
      patients,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || "Unable to load patient report" });
  }
}
