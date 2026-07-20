// src/lib/emailService.js
//
// Uses supabase.functions.invoke() (the official SDK method) instead of manual
// fetch() with hardcoded API keys.  This ensures the anon key is never leaked
// into the request body and that the proper Authorization header is always set.

import { supabase } from "./supabase";

// ── Validate env vars early ──────────────────────────────────────────────
const MISSING =
  "\n\n❌ MISSING ENVIRONMENT VARIABLE — see .env.example for setup.\n";

if (!import.meta.env.VITE_SUPABASE_URL) {
  throw new Error(`VITE_SUPABASE_URL is not defined.${MISSING}`);
}

if (!import.meta.env.VITE_SUPABASE_ANON_KEY) {
  throw new Error(`VITE_SUPABASE_ANON_KEY is not defined.${MISSING}`);
}

// ── Feature flags ────────────────────────────────────────────────────────
const EMAIL_ENABLED =
  import.meta.env.VITE_EMAIL_FUNCTIONS_ENABLED === "true";

const SMS_ENABLED =
  import.meta.env.VITE_SMS_FUNCTIONS_ENABLED === "true";

// =====================================================
// Common Edge Function caller — uses supabase SDK
// =====================================================

async function invokeEdgeFunction(functionName, payload, enabled = true) {
  if (!enabled) {
    console.log(`[emailService] ${functionName} disabled`);
    return;
  }

  try {
    const { data, error } = await supabase.functions.invoke(functionName, {
      body: payload,
    });

    if (error) {
      console.error(`[emailService] ${functionName} invoke error`, {
        error,
      });
      return;
    }

    console.log(`[emailService] ${functionName} success`, data);
    return data;
  } catch (err) {
    console.error(`[emailService] ${functionName} exception`, err.message);
  }
}

// =====================================================
// Welcome Email
// =====================================================

export function sendWelcomeEmail({ name, email, patientId = null }) {
  return invokeEdgeFunction(
    "send-welcome-email",
    { name, email, patientId },
    EMAIL_ENABLED,
  );
}

// =====================================================
// Appointment Confirmation Email + SMS
// =====================================================

export function sendConfirmationEmail(params) {
  const { phoneNumber, ...emailData } = params;

  // Email
  invokeEdgeFunction("send-confirmation-email", emailData, EMAIL_ENABLED);

  // SMS
  if (phoneNumber) {
    invokeEdgeFunction(
      "send-sms-notification",
      {
        type: "confirmation",
        phoneNumber,
        appointmentId: params.appointmentId,
        patientName: params.patientName,
        patientId: params.patientId || null,
        doctorName: params.doctorName,
        appointmentDate: params.appointmentDate,
        appointmentTime: params.appointmentTime,
        branchName: params.branchName || "",
      },
      SMS_ENABLED,
    );
  }
}

// =====================================================
// Doctor Notification
// =====================================================

export function sendDoctorNotification(params) {
  return invokeEdgeFunction(
    "send-doctor-notification",
    params,
    EMAIL_ENABLED,
  );
}

// =====================================================
// Payment Receipt
// =====================================================

export function sendPaymentReceipt(params) {
  return invokeEdgeFunction("send-payment-receipt", params, EMAIL_ENABLED);
}

// =====================================================
// Cancel Appointment
// =====================================================

export function sendCancelledEmail(params) {
  const { phoneNumber, ...emailData } = params;

  invokeEdgeFunction("send-cancelled-email", emailData, EMAIL_ENABLED);

  if (phoneNumber) {
    invokeEdgeFunction(
      "send-sms-notification",
      {
        type: "cancelled",
        phoneNumber,
        appointmentId: params.appointmentId,
        patientName: params.patientName,
        doctorName: params.doctorName,
        appointmentDate: params.appointmentDate,
        appointmentTime: params.appointmentTime,
        branchName: params.branchName || "",
      },
      SMS_ENABLED,
    );
  }
}

// =====================================================
// Reschedule
// =====================================================

export function sendRescheduledEmail(params) {
  const { phoneNumber, ...emailData } = params;

  invokeEdgeFunction("send-rescheduled-email", emailData, EMAIL_ENABLED);

  if (phoneNumber) {
    invokeEdgeFunction(
      "send-sms-notification",
      {
        type: "rescheduled",
        phoneNumber,
        appointmentId: params.appointmentId,
        patientName: params.patientName,
        doctorName: params.doctorName,
        appointmentDate: params.appointmentDate,
        appointmentTime: params.appointmentTime,
        branchName: params.branchName || "",
      },
      SMS_ENABLED,
    );
  }
}

// =====================================================
// Reminder SMS
// =====================================================

export function sendSmsReminder(params) {
  if (!params.phoneNumber) return;
  return invokeEdgeFunction("send-sms-notification", params, SMS_ENABLED);
}
