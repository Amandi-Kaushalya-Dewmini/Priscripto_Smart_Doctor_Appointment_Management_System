// supabase/functions/send-cancelled-email/index.ts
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
function serve(handler: (req: Request) => Promise<Response> | Response): void {}

declare const Deno: { env: { get(key: string): string | undefined } };

type SupabaseClient = any;
function createClient(url: string, key: string): SupabaseClient { return {} as SupabaseClient; }
// Supabase import removed – using local stub
<<<<<<< HEAD
=======
>>>>>>> Stashed changes
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358
import { sendEmailWithRetry } from "../_shared/emailClient.ts";
import { logEmail } from "../_shared/emailLogger.ts";
import { cancelledTemplate } from "../_shared/templates.ts";
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
<<<<<<< HEAD
export const config = { verify_jwt: false };
=======
<<<<<<< Updated upstream
=======
export const config = { verify_jwt: false };
>>>>>>> Stashed changes
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358
serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const body = await req.json();
    const { appointmentId, patientEmail, patientName, doctorName, department,
      appointmentDate, appointmentTime, branchName, reason, patientId } = body;
    if (!appointmentId || !patientEmail) {
      return new Response(JSON.stringify({ error: "appointmentId and patientEmail are required" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );
    const formattedDate = appointmentDate
      ? new Date(appointmentDate).toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })
      : appointmentDate;
    const html = cancelledTemplate({
      appointmentId,
      patientName: patientName || "Patient",
      doctorName: doctorName || "Doctor",
      department: department || "General",
      appointmentDate: formattedDate,
      appointmentTime: appointmentTime || "",
      branchName,
      reason,
    });
    const result = await sendEmailWithRetry({
      to: patientEmail,
      subject: `❌ Appointment Cancelled — ${formattedDate}`,
      html,
    });
    await logEmail(supabase, {
      appointmentId,
      patientId: patientId || null,
      recipientEmail: patientEmail,
      emailType: "cancelled",
      status: result.success ? "sent" : "failed",
      errorMessage: result.error || null,
      messageId: result.messageId || null,
    });
    return new Response(JSON.stringify({ success: result.success, error: result.error }), {
      status: result.success ? 200 : 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("[send-cancelled-email] Exception:", err);
    return new Response(JSON.stringify({ error: err instanceof Error ? err.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});