// src/lib/emailService.js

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

}

