// supabase/functions/send-welcome-email/index.ts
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
import { welcomeTemplate } from "../_shared/templates.ts";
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
    const { name, email, patientId } = await req.json();
    if (!email || !name) {
      return new Response(JSON.stringify({ error: "name and email are required" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    // Create Supabase admin client (service role bypasses RLS)
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );
    const html = welcomeTemplate(name);
    const result = await sendEmailWithRetry({
      to: email,
      subject: `Welcome to Priscripto Hospital, ${name}! 🏥`,
      html,
    });
    await logEmail(supabase, {
      patientId: patientId || null,
      recipientEmail: email,
      emailType: "welcome",
      status: result.success ? "sent" : "failed",
      errorMessage: result.error || null,
      messageId: result.messageId || null,
    });
    if (!result.success) {
      console.error("[send-welcome-email] Failed:", result.error);
      return new Response(JSON.stringify({ success: false, error: result.error }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
<<<<<<< HEAD
=======
<<<<<<< Updated upstream
=======
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358
    // ---- Simulated Welcome SMS ----
    if (result.success) {
      const { data: patientData, error: patientErr } = await supabase
        .from("patient")
        .select("phone")
        .eq("id", patientId)
        .single();

      if (!patientErr && patientData?.phone) {
        try {
          const smsRes = await fetch(`${Deno.env.get("SUPABASE_URL")}/functions/v1/send-sms-notification`, {
            method: "POST",
            headers: { "Content-Type": "application/json", ...corsHeaders },
            body: JSON.stringify({
              type: "welcome",
              phoneNumber: patientData.phone,
              patientId,
              patientName: name,
            }),
          });
          const smsJson = await smsRes.json();
          console.log("[send-welcome-email] SMS result:", smsJson);
        } catch (e) {
          console.error("[send-welcome-email] SMS send error:", e);
        }
      } else {
        console.warn("[send-welcome-email] No phone number for patient", patientId);
      }
    }

<<<<<<< HEAD
=======
>>>>>>> Stashed changes
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358
    return new Response(JSON.stringify({ success: true, messageId: result.messageId }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("[send-welcome-email] Exception:", err);
    return new Response(JSON.stringify({ error: err instanceof Error ? err.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
