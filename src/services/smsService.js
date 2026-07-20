import { supabase } from "../lib/supabase";

// Helper to normalize phone numbers to international format (E.164)
function normalizePhone(raw) {
  if (!raw) return null;
  const digits = raw.replace(/\D/g, "");
  if (raw.startsWith("+") && digits.length >= 10) return `+${digits}`;
  if (digits.length === 10 && digits.startsWith("0")) return `+94${digits.slice(1)}`;
  if (digits.length === 9) return `+94${digits}`;
  if (digits.length >= 10) return `+${digits}`;
  return raw; // fallback to original if format is unrecognized
}

// ============================================================
// Core helper – inserts a row into sms_logs (simulation)
// ============================================================
async function sendSMS({ patientId = null, appointmentId = null, phoneNumber, message, smsType }) {
  const normalizedPhone = normalizePhone(phoneNumber);
  if (!normalizedPhone) {
    console.warn("[SMS] Skipped – no phone number for patient", patientId);
    return { success: false, error: "Missing phone number" };
  }

  let finalPatientId = null;
  if (patientId) {
    if (typeof patientId === "number" || /^\d+$/.test(patientId)) {
      finalPatientId = parseInt(patientId, 10);
    } else {
      // patientId is a UUID string. Fetch integer id from patient table
      const { data: pData } = await supabase
        .from("patient")
        .select("id")
        .eq("auth_id", patientId)
        .maybeSingle();

      if (pData) {
        finalPatientId = pData.id;
      } else {
        // Wait 1.5 seconds and retry in case trigger is running
        await new Promise((resolve) => setTimeout(resolve, 1500));
        const { data: pDataRetry } = await supabase
          .from("patient")
          .select("id")
          .eq("auth_id", patientId)
          .maybeSingle();
        if (pDataRetry) {
          finalPatientId = pDataRetry.id;
        }
      }
    }
  }

  const { data, error } = await supabase.from("sms_logs").insert([
    {
      patient_id: finalPatientId,
      appointment_id: appointmentId,
      phone_number: normalizedPhone,
      message,
      sms_type: smsType,
      status: "sent",
    },
  ]);

  if (error) {
    console.error("[SMS] Log insert failed:", error.message);
    return { success: false, error };
  }

  console.log(`[SMS] ✅ ${smsType} logged for ${normalizedPhone}`);
  return { success: true, data };
}

// ============================================================
// 1. Welcome SMS  – call after account creation
// ============================================================
export async function sendWelcomeSMS({ patientId, name, phone }) {
  const message =
    `Welcome to SmartCare!\n` +
    `Dear ${name},\n` +
    `Your account has been successfully created.\n` +
    `You can now book and manage your appointments easily.\n` +
    `Thank you for choosing SmartCare.`;

  return sendSMS({ patientId, phoneNumber: phone, message, smsType: "welcome" });
}

// ============================================================
// 2. Appointment Confirmation SMS
// ============================================================
export async function sendAppointmentConfirmationSMS({
  patientId,
  appointmentId,
  name,
  phone,
  doctorName,
  date,
  time,
  token,
  branch,
}) {
  const message =
    `SmartCare – Appointment Confirmed ✅\n` +
    `Patient : ${name}\n` +
    `Doctor  : ${doctorName}\n` +
    `Date    : ${date}\n` +
    `Time    : ${time}\n` +
    `Token   : ${token}\n` +
    `Branch  : ${branch}`;

  return sendSMS({ patientId, appointmentId, phoneNumber: phone, message, smsType: "confirmation" });
}

// ============================================================
// 3. Reschedule SMS
// ============================================================
export async function sendRescheduleSMS({
  patientId,
  appointmentId,
  name,
  phone,
  newDate,
  newTime,
}) {
  const message =
    `SmartCare – Appointment Rescheduled 🔄\n` +
    `Dear ${name},\n` +
    `Your appointment has been rescheduled.\n` +
    `New Date : ${newDate}\n` +
    `New Time : ${newTime}`;

  return sendSMS({ patientId, appointmentId, phoneNumber: phone, message, smsType: "reschedule" });
}

// ============================================================
// 4. Cancellation SMS
// ============================================================
export async function sendCancellationSMS({ patientId, appointmentId, name, phone }) {
  const message =
    `SmartCare – Appointment Cancelled ❌\n` +
    `Dear ${name},\n` +
    `Your appointment has been cancelled.\n` +
    `Please contact us if this was a mistake.`;

  return sendSMS({ patientId, appointmentId, phoneNumber: phone, message, smsType: "cancel" });
}

// ============================================================
// 5. Reminder SMS  (reminderType: "24h" | "2h")
// ============================================================
export async function sendReminderSMS({
  patientId,
  appointmentId,
  name,
  phone,
  date,
  time,
  reminderType = "2h",
}) {
  const label = reminderType === "24h" ? "24 hours" : "2 hours";
  const message =
    `SmartCare – Appointment Reminder ⏰\n` +
    `Dear ${name},\n` +
    `Your appointment is in ${label}.\n` +
    `Date : ${date}\n` +
    `Time : ${time}\n` +
    `Please be on time.`;

  return sendSMS({
    patientId,
    appointmentId,
    phoneNumber: phone,
    message,
    smsType: `reminder_${reminderType}`,
  });
}
