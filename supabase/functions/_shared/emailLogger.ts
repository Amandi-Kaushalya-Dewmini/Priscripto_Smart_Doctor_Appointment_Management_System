// supabase/functions/_shared/emailLogger.ts
// Writes email send results to the email_logs table
<<<<<<< HEAD
type SupabaseClient = any; // placeholder type for Supabase client
=======
<<<<<<< Updated upstream
import { SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2";
=======
type SupabaseClient = any; // placeholder type for Supabase client
>>>>>>> Stashed changes
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358
export interface EmailLogParams {
  appointmentId?: string | null;
  patientId?: number | null;
  recipientEmail: string;
  emailType: EmailType;
  status: "pending" | "sent" | "failed" | "retrying";
  errorMessage?: string | null;
  messageId?: string | null;
  retryCount?: number;
}
export type EmailType =
  | "welcome"
  | "confirmation"
  | "reminder_24h"
  | "reminder_2h"
  | "cancelled"
  | "rescheduled"
  | "payment_receipt"
  | "doctor_notification"
  | "admin_summary";
/**
 * Insert a new email log record into email_logs table.
 * Uses the supabase admin/service client to bypass RLS.
 */
export async function logEmail(
  supabase: SupabaseClient,
  params: EmailLogParams
): Promise<string | null> {
  try {
    const { data, error } = await supabase
      .from("email_logs")
      .insert({
        appointment_id: params.appointmentId || null,
        patient_id: params.patientId || null,
        recipient_email: params.recipientEmail,
        email_type: params.emailType,
        status: params.status,
        error_message: params.errorMessage || null,
        message_id: params.messageId || null,
        retry_count: params.retryCount || 0,
        provider: "resend",
        sent_at: params.status === "sent" ? new Date().toISOString() : null,
      })
      .select("id")
      .single();
    if (error) {
      console.error("[emailLogger] Failed to log email:", error.message);
      return null;
    }
    return data?.id || null;
  } catch (err) {
    console.error("[emailLogger] Exception logging email:", err);
    return null;
  }
}
/**
 * Update an existing email log record (e.g., from pending → sent or failed).
 */
export async function updateEmailLog(
  supabase: SupabaseClient,
  logId: string,
  updates: Partial<{
    status: "pending" | "sent" | "failed" | "retrying";
    errorMessage: string | null;
    messageId: string | null;
    retryCount: number;
    sentAt: string | null;
  }>
): Promise<void> {
  try {
    const updatePayload: Record<string, unknown> = {};
    if (updates.status !== undefined) updatePayload.status = updates.status;
    if (updates.errorMessage !== undefined) updatePayload.error_message = updates.errorMessage;
    if (updates.messageId !== undefined) updatePayload.message_id = updates.messageId;
    if (updates.retryCount !== undefined) updatePayload.retry_count = updates.retryCount;
    if (updates.sentAt !== undefined) updatePayload.sent_at = updates.sentAt;
    await supabase.from("email_logs").update(updatePayload).eq("id", logId);
  } catch (err) {
    console.error("[emailLogger] Exception updating email log:", err);
  }
}
