// supabase/functions/send-reminder-2h/index.ts
// Scheduled: every 15 minutes via pg_cron
// Sends 2-hour reminder emails to patients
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
import { reminder2hTemplate } from "../_shared/templates.ts";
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
    const now = new Date();
    const todayDate = now.toISOString().split("T")[0];
    // Fetch all confirmed appointments today that haven't had 2h reminder sent
    const { data: appointments, error } = await supabase
      .from("appointments")
      .select(`
        id, appointment_date, appointment_time, status,
<<<<<<< HEAD
        patient:patient_id ( id, full_name, email, phone ),
=======
<<<<<<< Updated upstream
        patient:patient_id ( id, full_name, email ),
=======
        patient:patient_id ( id, full_name, email, phone ),
>>>>>>> Stashed changes
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358
        doctor:doctor_id ( id, full_name, specialization ),
        branch:branch_id ( id, branch_name )
      `)
      .eq("appointment_date", todayDate)
      .eq("status", "confirmed")
      .eq("reminder_2h_sent", false);
    if (error) throw error;
    if (!appointments || appointments.length === 0) {
      return new Response(JSON.stringify({ success: true, processed: 0 }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    let sent = 0;
    let failed = 0;
    let skipped = 0;
    for (const appt of appointments) {
<<<<<<< HEAD
      const patient = appt.patient as { id: number; full_name: string; email: string; phone?: string } | null;
=======
<<<<<<< Updated upstream
      const patient = appt.patient as { id: number; full_name: string; email: string } | null;
=======
      const patient = appt.patient as { id: number; full_name: string; email: string; phone?: string } | null;
>>>>>>> Stashed changes
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358
      const doctor = appt.doctor as { full_name: string; specialization: string } | null;
      const branch = appt.branch as { branch_name: string } | null;
      if (!patient?.email || !appt.appointment_time) { skipped++; continue; }
      // Parse appointment time and check if it's ~2 hours from now
      const [hours, minutes] = appt.appointment_time.split(":").map(Number);
      const apptDateTime = new Date(appt.appointment_date);
      apptDateTime.setHours(hours, minutes, 0, 0);
      const diffMs = apptDateTime.getTime() - now.getTime();
      const diffMinutes = diffMs / 60000;
      // Send reminder if appointment is between 90 and 150 minutes away (2h window ±30min)
      if (diffMinutes < 90 || diffMinutes > 150) { skipped++; continue; }
      const fmtDate = new Date(appt.appointment_date).toLocaleDateString("en-US", {
        weekday: "long", year: "numeric", month: "long", day: "numeric",
      });
      const html = reminder2hTemplate({
        appointmentId: appt.id,
        patientName: patient.full_name || "Patient",
        doctorName: doctor?.full_name || "Doctor",
        department: doctor?.specialization || "General",
        appointmentDate: fmtDate,
        appointmentTime: appt.appointment_time,
        branchName: branch?.branch_name,
      });
      const result = await sendEmailWithRetry({
        to: patient.email,
        subject: `🔔 Your Appointment is in ~2 Hours — ${appt.appointment_time}`,
        html,
      });
<<<<<<< HEAD
=======
<<<<<<< Updated upstream
=======
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358
      // Send SMS reminder if phone available
      if (patient.phone) {
        try {
          const smsResponse = await fetch(`${Deno.env.get("SUPABASE_URL")}/functions/v1/send-sms-notification`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              apikey: Deno.env.get("SUPABASE_ANON_KEY") || "",
            },
            body: JSON.stringify({
              type: "reminder_2h",
              phoneNumber: patient.phone,
              appointmentId: appt.id,
              patientName: patient.full_name,
              doctorName: doctor?.full_name,
              appointmentDate: appt.appointment_date,
              appointmentTime: appt.appointment_time,
              branchName: branch?.branch_name,
            }),
          });
          // optionally log sms result
          console.log("[send-reminder-2h] SMS result", await smsResponse.json());
        } catch (smsErr) {
          console.error("[send-reminder-2h] SMS error", smsErr);
        }
      }
<<<<<<< HEAD
=======
>>>>>>> Stashed changes
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358
      await logEmail(supabase, {
        appointmentId: appt.id,
        patientId: patient.id,
        recipientEmail: patient.email,
        emailType: "reminder_2h",
        status: result.success ? "sent" : "failed",
        errorMessage: result.error || null,
        messageId: result.messageId || null,
      });
      if (result.success) {
        await supabase.from("appointments").update({
          reminder_2h_sent: true,
          reminder_2h_sent_at: new Date().toISOString(),
        }).eq("id", appt.id);
        sent++;
      } else {
        failed++;
      }
    }
    return new Response(JSON.stringify({ success: true, processed: appointments.length, sent, failed, skipped }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("[send-reminder-2h] Exception:", err);
    return new Response(JSON.stringify({ error: err instanceof Error ? err.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});