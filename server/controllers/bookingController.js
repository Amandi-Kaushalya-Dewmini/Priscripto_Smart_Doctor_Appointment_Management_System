import Appointment from "../models/Appointment.js";
import Doctor from "../models/Doctor.js";
import Patient from "../models/Patient.js";
import { generateBookingNumber } from "../utils/bookingNumber.js";

const normalizeDate = (value) => new Date(value);

async function generateUniqueBookingNumber() {
  for (let i = 0; i < 10; i += 1) {
    const bookingNumber = generateBookingNumber();
    const existing = await Appointment.findOne({ bookingNumber }).lean();
    if (!existing) return bookingNumber;
  }
  throw new Error("Unable to generate booking number");
}

async function syncDoctor(payload) {
  if (!payload.doctorId) return null;
  return Doctor.findOneAndUpdate(
    { sourceId: String(payload.doctorId) },
    {
      sourceId: String(payload.doctorId),
      name: payload.doctorName || "Doctor",
      email: payload.doctorEmail || "",
      phone: payload.doctorPhone || "",
      specialization: payload.specialization || "",
      consultationFee: Number(payload.amount || 0),
      image: payload.doctorImage || "",
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
}

async function syncPatient(payload) {
  if (!payload.patientId) return null;
  return Patient.findOneAndUpdate(
    { sourceId: String(payload.patientId) },
    {
      sourceId: String(payload.patientId),
      name: payload.patientName || "Patient",
      email: payload.patientEmail || "",
      phone: payload.patientPhone || "",
      image: payload.patientImage || "",
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
}

export async function confirmOnlinePayment(req, res) {
  const transactionId = `TXN-${Date.now()}-${Math.random().toString(16).slice(2, 8).toUpperCase()}`;
  return res.json({
    success: true,
    gateway: "placeholder",
    transactionId,
  });
}

export async function createAppointment(req, res) {
  try {
    const {
      patientId,
      patientName,
      patientEmail,
      patientPhone,
      patientImage,
      doctorId,
      doctorName,
      doctorEmail,
      doctorPhone,
      doctorImage,
      specialization,
      appointmentDate,
      appointmentTime,
      amount,
      paymentMethod,
      paymentStatus,
      appointmentStatus,
      notes = "",
      transactionId = "",
    } = req.body;

    if (!patientId || !doctorId || !appointmentDate || !appointmentTime) {
      return res.status(400).json({ message: "Missing required booking fields" });
    }

    const bookingNumber = await generateUniqueBookingNumber();
    const [doctor, patient] = await Promise.all([
      syncDoctor({
        doctorId,
        doctorName,
        doctorEmail,
        doctorPhone,
        doctorImage,
        specialization,
        amount,
      }),
      syncPatient({
        patientId,
        patientName,
        patientEmail,
        patientPhone,
        patientImage,
      }),
    ]);

    const appointment = await Appointment.create({
      bookingNumber,
      patientId: String(patientId),
      doctorId: String(doctorId),
      patientName: patient?.name || patientName || "Patient",
      patientEmail: patient?.email || patientEmail || "",
      doctorName: doctor?.name || doctorName || "Doctor",
      doctorEmail: doctor?.email || doctorEmail || "",
      appointmentDate: normalizeDate(appointmentDate),
      appointmentTime,
      amount: Number(amount || 0),
      paymentMethod,
      paymentStatus,
      appointmentStatus: appointmentStatus || (paymentStatus === "paid" ? "confirmed" : "pending"),
      notes,
      transactionId,
    });

    return res.status(201).json({ appointment });
  } catch (error) {
    return res.status(500).json({ message: error.message || "Unable to create appointment" });
  }
}

export async function getMyAppointments(req, res) {
  try {
    const { patientId } = req.query;
    if (!patientId) return res.status(400).json({ message: "patientId is required" });

    const appointments = await Appointment.find({ patientId: String(patientId) })
      .sort({ createdAt: -1 })
      .lean();

    return res.json({ appointments });
  } catch (error) {
    return res.status(500).json({ message: error.message || "Unable to load appointments" });
  }
}

export async function cancelAppointment(req, res) {
  try {
    const { id } = req.params;
    const appointment = await Appointment.findByIdAndUpdate(
      id,
      { appointmentStatus: "cancelled" },
      { new: true }
    ).lean();

    if (!appointment) return res.status(404).json({ message: "Appointment not found" });
    return res.json({ appointment });
  } catch (error) {
    return res.status(500).json({ message: error.message || "Unable to cancel appointment" });
  }
}

export async function rescheduleAppointment(req, res) {
  try {
    const { id } = req.params;
    const { appointmentDate, appointmentTime } = req.body;
    const appointment = await Appointment.findByIdAndUpdate(
      id,
      { appointmentDate: normalizeDate(appointmentDate), appointmentTime, appointmentStatus: "rescheduled" },
      { new: true }
    ).lean();

    if (!appointment) return res.status(404).json({ message: "Appointment not found" });
    return res.json({ appointment });
  } catch (error) {
    return res.status(500).json({ message: error.message || "Unable to reschedule appointment" });
  }
}

