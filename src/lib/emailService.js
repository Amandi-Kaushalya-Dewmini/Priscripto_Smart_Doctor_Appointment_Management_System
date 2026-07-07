// src/lib/emailService.js
// Centralized helper to invoke Supabase Edge Functions for email sending.
// All functions are fire-and-forget (errors are logged, never thrown).

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

/**
 * Internal: call an Edge Function by name.
 * Always resolves (never throws) — email is non-blocking.
 */
async function invokeEdgeFunction(functionName, payload) {
  try {
    const res = await fetch(`${SUPABASE_URL}/functions/v1/${functionName}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      },
      body: JSON.stringify(payload),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok || json.error) {
      console.warn(`[emailService] ${functionName} failed:`, json.error || res.status);
    } else {
      console.log(`[emailService] ${functionName} sent ✓`, json.messageId || "");
    }
  } catch (err) {
    console.warn(`[emailService] ${functionName} exception:`, err?.message);
  }
}

// ── 1. Welcome Email ──────────────────────────────────────────────────────────
/**
 * Send welcome email after new patient registration.
 * @param {{ name: string, email: string, patientId?: string }} params
 */
export function sendWelcomeEmail({ name, email, patientId = null }) {
  return invokeEdgeFunction("send-welcome-email", { name, email, patientId });
}

// ── 2. Appointment Confirmation ───────────────────────────────────────────────
/**
 * Send appointment confirmation email after successful booking.
 * @param {{ appointmentId: string, patientEmail: string, patientName: string,
 *           doctorName: string, date: string, time: string,
 *           department?: string, branch?: string }} params
 */
export function sendConfirmationEmail(params) {
  return invokeEdgeFunction("send-confirmation-email", params);
}

// ── 3. Doctor Notification ────────────────────────────────────────────────────
/**
 * Notify doctor when a patient books an appointment with them.
 * @param {{ appointmentId: string, doctorEmail: string, doctorName: string,
 *           patientName: string, date: string, time: string,
 *           reason?: string }} params
 */
export function sendDoctorNotification(params) {
  return invokeEdgeFunction("send-doctor-notification", params);
}

// ── 4. Payment Receipt ────────────────────────────────────────────────────────
/**
 * Send payment receipt after payment is completed.
 * @param {{ appointmentId: string, patientEmail: string, patientName: string,
 *           doctorName: string, date: string, time: string,
 *           amount: number, paymentMethod: string, paymentStatus: string }} params
 */
export function sendPaymentReceipt(params) {
  return invokeEdgeFunction("send-payment-receipt", params);
}

// ── 5. Cancellation Email ─────────────────────────────────────────────────────
/**
 * Send cancellation notification after appointment is cancelled.
 * @param {{ appointmentId: string, patientEmail: string, patientName: string,
 *           doctorName: string, date: string, time: string }} params
 */
export function sendCancelledEmail(params) {
  return invokeEdgeFunction("send-cancelled-email", params);
}

// ── 6. Reschedule Email ───────────────────────────────────────────────────────
/**
 * Send reschedule notification after appointment date/time is changed.
 * @param {{ appointmentId: string, patientEmail: string, patientName: string,
 *           doctorName: string, oldDate: string, oldTime: string,
 *           newDate: string, newTime: string }} params
 */
export function sendRescheduledEmail(params) {
  return invokeEdgeFunction("send-rescheduled-email", params);
}
