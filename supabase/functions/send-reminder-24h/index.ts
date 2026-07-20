// supabase/functions/send-reminder-24h/index.ts
// Scheduled: every hour via pg_cron or external cron
// Sends reminder emails to patients with appointments 24h from now
<<<<<<< HEAD
=======
<<<<<<< Updated upstream
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
=======
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358
// Deno and Supabase stubs for TypeScript
type Request = any;
type Response = any;
function serve(handler: (req: Request) => Promise<Response> | Response): void { }

declare const Deno: { env: { get(key: string): string | undefined } };

type SupabaseClient = any;
function createClient(url: string, key: string): SupabaseClient { return {} as SupabaseClient; }

<<<<<<< HEAD
=======
>>>>>>> Stashed changes
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358
import { sendEmailWithRetry } from "../_shared/emailClient.ts";
import { logEmail } from "../_shared/emailLogger.ts";
import { reminder24Template } from "../_shared/templates.ts";
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
  );
  try {
    // Calculate the target date: tomorrow (24h from now)
    const now = new Date();
    const target = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const targetDate = target.toISOString().split("T")[0]; // YYYY-MM-DD
    // Fetch confirmed appointments for tomorrow where 24h reminder not yet sent
    const { data: appointments, error } = await supabase
      .from("appointments")
      .select(`
        id, appointment_date, appointment_time, status,
        patient:patient_id ( id, full_name, email ),
        doctor:doctor_id ( id, full_name, specialization ),
        branch:branch_id ( id, branch_name )
      `)
      .eq("appointment_date", targetDate)
      .eq("status", "confirmed")
      .eq("reminder_24_sent", false);
    if (error) throw error;
    if (!appointments || appointments.length === 0) {
      return new Response(JSON.stringify({ success: true, processed: 0, message: "No appointments to remind" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    let sent = 0;
    let failed = 0;
    for (const appt of appointments) {
      const patient = appt.patient as { id: number; full_name: string; email: string } | null;
      const doctor = appt.doctor as { full_name: string; specialization: string } | null;
      const branch = appt.branch as { branch_name: string } | null;
      if (!patient?.email) { failed++; continue; }
      const fmtDate = new Date(appt.appointment_date).toLocaleDateString("en-US", {
        weekday: "long", year: "numeric", month: "long", day: "numeric",
      });
      const html = reminder24Template({
        appointmentId: appt.id,
        patientName: patient.full_name || "Patient",
        doctorName: doctor?.full_name || "Doctor",
        department: doctor?.specialization || "General",
        appointmentDate: fmtDate,
        appointmentTime: appt.appointment_time || "",
        branchName: branch?.branch_name,
      });
      const result = await sendEmailWithRetry({
        to: patient.email,
        subject: `⏰ Reminder: Appointment Tomorrow at ${appt.appointment_time}`,
        html,
      });
      await logEmail(supabase, {
        appointmentId: appt.id,
        patientId: patient.id,
        recipientEmail: patient.email,
        emailType: "reminder_24h",
        status: result.success ? "sent" : "failed",
        errorMessage: result.error || null,
        messageId: result.messageId || null,
      });
      if (result.success) {
        // Mark 24h reminder as sent
        await supabase.from("appointments").update({
          reminder_24_sent: true,
          reminder_24_sent_at: new Date().toISOString(),
        }).eq("id", appt.id);
        sent++;
      } else {
        failed++;
        console.error(`[send-reminder-24h] Failed for appointment ${appt.id}:`, result.error);
      }
    }
    return new Response(JSON.stringify({ success: true, processed: appointments.length, sent, failed }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("[send-reminder-24h] Exception:", err);
    return new Response(JSON.stringify({ error: err instanceof Error ? err.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
