// supabase/functions/send-rescheduled-email/index.ts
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
import { rescheduledTemplate } from "../_shared/templates.ts";
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const body = await req.json();
    const { appointmentId, patientEmail, patientName, doctorName, department,
      appointmentDate, appointmentTime, oldDate, oldTime, branchName, patientId } = body;
    if (!appointmentId || !patientEmail) {
      return new Response(JSON.stringify({ error: "appointmentId and patientEmail are required" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );
    const fmt = (d: string) => d
      ? new Date(d).toLocaleDateString("en-US", { weekday: "short", year: "numeric", month: "long", day: "numeric" })
      : d;
    const html = rescheduledTemplate({
      appointmentId,
      patientName: patientName || "Patient",
      doctorName: doctorName || "Doctor",
      department: department || "General",
      appointmentDate: fmt(appointmentDate),
      appointmentTime: appointmentTime || "",
      oldDate: fmt(oldDate) || "Previous date",
      oldTime: oldTime || "Previous time",
      branchName,
    });
    const result = await sendEmailWithRetry({
      to: patientEmail,
      subject: `🔄 Appointment Rescheduled — Now on ${fmt(appointmentDate)}`,
      html,
    });
    await logEmail(supabase, {
      appointmentId,
      patientId: patientId || null,
      recipientEmail: patientEmail,
      emailType: "rescheduled",
      status: result.success ? "sent" : "failed",
      errorMessage: result.error || null,
      messageId: result.messageId || null,
    });
    return new Response(JSON.stringify({ success: result.success, error: result.error }), {
      status: result.success ? 200 : 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("[send-rescheduled-email] Exception:", err);
    return new Response(JSON.stringify({ error: err instanceof Error ? err.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
