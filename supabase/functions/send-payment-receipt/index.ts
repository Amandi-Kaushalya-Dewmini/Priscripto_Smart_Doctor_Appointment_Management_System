// supabase/functions/send-payment-receipt/index.ts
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
import { paymentReceiptTemplate } from "../_shared/templates.ts";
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
    const { paymentId, appointmentId, patientEmail, patientName, doctorName,
      department, amount, paymentMethod, paymentDate, appointmentDate,
      paymentStatus, patientId } = body;
    if (!patientEmail || !appointmentId) {
      return new Response(JSON.stringify({ error: "patientEmail and appointmentId are required" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );
    const receiptNumber = `RCP-${(paymentId || appointmentId).slice(-8).toUpperCase()}`;
    const fmtDate = (d: string) => d
      ? new Date(d).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })
      : d;
    const html = paymentReceiptTemplate({
      receiptNumber,
      appointmentId,
      patientName: patientName || "Patient",
      doctorName: doctorName || "Doctor",
      department: department || "General",
      amount: Number(amount || 0),
      paymentMethod: paymentMethod || "online",
      paymentDate: fmtDate(paymentDate || new Date().toISOString()),
      paymentStatus: paymentStatus || "completed",
      appointmentDate: fmtDate(appointmentDate),
    });
    const result = await sendEmailWithRetry({
      to: patientEmail,
      subject: `💳 Payment Receipt — ${receiptNumber}`,
      html,
    });
    await logEmail(supabase, {
      appointmentId,
      patientId: patientId || null,
      recipientEmail: patientEmail,
      emailType: "payment_receipt",
      status: result.success ? "sent" : "failed",
      errorMessage: result.error || null,
      messageId: result.messageId || null,
    });
    return new Response(JSON.stringify({ success: result.success, receiptNumber, error: result.error }), {
      status: result.success ? 200 : 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("[send-payment-receipt] Exception:", err);
    return new Response(JSON.stringify({ error: err instanceof Error ? err.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});