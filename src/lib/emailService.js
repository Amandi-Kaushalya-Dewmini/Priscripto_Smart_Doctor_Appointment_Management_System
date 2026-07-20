// src/lib/emailService.js
<<<<<<< HEAD
=======
<<<<<<< Updated upstream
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
=======
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358

import { supabase } from "./supabase";

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL
  || "https://pubewfczemugmanecils.supabase.co";

const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY
  || "YOUR_ANON_KEY";


// Feature flags
const EMAIL_ENABLED =
  import.meta.env.VITE_EMAIL_FUNCTIONS_ENABLED === "true";

const SMS_ENABLED =
  import.meta.env.VITE_SMS_FUNCTIONS_ENABLED === "true";


// =====================================================
// Common Edge Function Caller
// =====================================================

async function invokeEdgeFunction(
  functionName,
  payload,
  enabled = true
) {

  if (!enabled) {
    console.log(
      `[emailService] ${functionName} disabled`
    );
    return;
  }


  try {

    // Get current auth session
    const {
      data: { session },
    } = await supabase.auth.getSession();


    const headers = {
      "Content-Type": "application/json",
      apikey: SUPABASE_ANON_KEY,
    };


    // Add JWT only if available
    if (session?.access_token) {
      headers.Authorization =
        `Bearer ${session.access_token}`;
    }


    const response = await fetch(
      `${SUPABASE_URL}/functions/v1/${functionName}`,
      {
        method: "POST",
        headers,
        body: JSON.stringify(payload),
      }
    );


    const result =
      await response.json()
        .catch(() => ({}));


    if (!response.ok) {

      console.error(
        `[emailService] ${functionName} failed`,
        {
          status: response.status,
          result
        }
      );

      return;
    }


    console.log(
      `[emailService] ${functionName} success`,
      result
    );


    return result;


  } catch (error) {

    console.error(
      `[emailService] ${functionName} error`,
      error.message
    );

  }
}



// =====================================================
// Welcome Email
// =====================================================

export function sendWelcomeEmail({
  name,
  email,
  patientId = null
}) {

  return invokeEdgeFunction(
    "send-welcome-email",
    {
      name,
      email,
      patientId
    },
    EMAIL_ENABLED
  );

}



// =====================================================
// Appointment Confirmation Email + SMS
// =====================================================

export function sendConfirmationEmail(params) {

  const {
    phoneNumber,
    ...emailData
  } = params;


  // Email

  invokeEdgeFunction(
    "send-confirmation-email",
    emailData,
    EMAIL_ENABLED
  );



  // SMS

  if (phoneNumber) {

    invokeEdgeFunction(
      "send-sms-notification",
      {
        type: "confirmation",

        phoneNumber,

        appointmentId:
          params.appointmentId,

        patientName:
          params.patientName,

        patientId:
          params.patientId || null,

        doctorName:
          params.doctorName,

        appointmentDate:
          params.appointmentDate,

        appointmentTime:
          params.appointmentTime,

        branchName:
          params.branchName || ""

      },
      SMS_ENABLED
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
    EMAIL_ENABLED
  );

}



// =====================================================
// Payment Receipt
// =====================================================

export function sendPaymentReceipt(params) {

  return invokeEdgeFunction(
    "send-payment-receipt",
    params,
    EMAIL_ENABLED
  );

}



// =====================================================
// Cancel Appointment
// =====================================================

export function sendCancelledEmail(params) {


  const {
    phoneNumber,
    ...emailData
  } = params;



  invokeEdgeFunction(
    "send-cancelled-email",
    emailData,
    EMAIL_ENABLED
  );



  if (phoneNumber) {

    invokeEdgeFunction(
      "send-sms-notification",
      {

        type: "cancelled",

        phoneNumber,

        appointmentId:
          params.appointmentId,


        patientName:
          params.patientName,


        doctorName:
          params.doctorName,


        appointmentDate:
          params.appointmentDate,


        appointmentTime:
          params.appointmentTime,


        branchName:
          params.branchName || ""

      },
      SMS_ENABLED
    );

  }

}



// =====================================================
// Reschedule
// =====================================================

export function sendRescheduledEmail(params) {


  const {
    phoneNumber,
    ...emailData
  } = params;



  invokeEdgeFunction(
    "send-rescheduled-email",
    emailData,
    EMAIL_ENABLED
  );



  if (phoneNumber) {

    invokeEdgeFunction(
      "send-sms-notification",
      {

        type: "rescheduled",

        phoneNumber,

        appointmentId:
          params.appointmentId,


        patientName:
          params.patientName,


        doctorName:
          params.doctorName,


        appointmentDate:
          params.appointmentDate,


        appointmentTime:
          params.appointmentTime,


        branchName:
          params.branchName || ""

      },
      SMS_ENABLED
    );

  }

}



// =====================================================
// Reminder SMS
// =====================================================

export function sendSmsReminder(params) {


  if (!params.phoneNumber) {
    return;
  }


  return invokeEdgeFunction(
    "send-sms-notification",
    params,
    SMS_ENABLED
  );

<<<<<<< HEAD
}
=======
}
>>>>>>> Stashed changes
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358
