// supabase/functions/send-confirmation-email/index.ts
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { sendEmailWithRetry } from "../_shared/emailClient.ts";
import { logEmail } from "../_shared/emailLogger.ts";
import { confirmationTemplate } from "../_shared/templates.ts";
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const body = await req.json();
    const { appointmentId, patientEmail, patientName, doctorName, department,
      appointmentDate, appointmentTime, branchName, branchAddress, patientId } = body;
    if (!appointmentId || !patientEmail) {
      return new Response(JSON.stringify({ error: "appointmentId and patientEmail are required" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );
    // Check if confirmation already sent to prevent duplicates
    const { data: existing } = await supabase
      .from("appointments")
      .select("confirmation_sent")
      .eq("id", appointmentId)
      .single();
    if (existing?.confirmation_sent) {
      return new Response(JSON.stringify({ success: true, skipped: true, reason: "confirmation already sent" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const formattedDate = appointmentDate
      ? new Date(appointmentDate).toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })
      : appointmentDate;
    const html = confirmationTemplate({
      appointmentId,
      patientName: patientName || "Patient",
      doctorName: doctorName || "Doctor",
      department: department || "General",
      appointmentDate: formattedDate,
      appointmentTime: appointmentTime || "",
      branchName,
      branchAddress,
    });
    const result = await sendEmailWithRetry({
      to: patientEmail,
      subject: `✅ Appointment Confirmed — ${formattedDate} at ${appointmentTime}`,
      html,
    });
    await logEmail(supabase, {
      appointmentId,
      patientId: patientId || null,
      recipientEmail: patientEmail,
      emailType: "confirmation",
      status: result.success ? "sent" : "failed",
      errorMessage: result.error || null,
      messageId: result.messageId || null,
    });
    if (result.success) {
      // Mark confirmation as sent
      await supabase.from("appointments").update({
        confirmation_sent: true,
        confirmation_sent_at: new Date().toISOString(),
      }).eq("id", appointmentId);
    }
    return new Response(JSON.stringify({ success: result.success, messageId: result.messageId, error: result.error }), {
      status: result.success ? 200 : 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("[send-confirmation-email] Exception:", err);
    return new Response(JSON.stringify({ error: err instanceof Error ? err.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
