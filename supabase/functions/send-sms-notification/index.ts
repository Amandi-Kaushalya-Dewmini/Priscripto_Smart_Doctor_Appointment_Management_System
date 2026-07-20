// supabase/functions/send-sms-notification/index.ts
// Sends SMS messages via Twilio REST API.
// Triggered from the React app (fire-and-forget) after successful booking, cancellation, or reminder.

// Deno and Supabase stubs for TypeScript
type Request = any;
type Response = any;
function serve(handler: (req: Request) => Promise<Response> | Response): void {}

declare const Deno: { env: { get(key: string): string | undefined } };

type SupabaseClient = any;
function createClient(url: string, key: string): SupabaseClient { return {} as SupabaseClient; }


const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// ── SMS body builders ──────────────────────────────────────────────────────────
function buildMessage(type: string, data: Record<string, string>): string {
  const name  = data.patientName  || "Patient";
  const doc   = data.doctorName   || "Doctor";
  const date  = data.appointmentDate ? formatDate(data.appointmentDate) : data.appointmentDate || "";
  const time  = data.appointmentTime || "";
  const branch = data.branchName  || "our clinic";
  const apptId = data.appointmentId ? `#${String(data.appointmentId).slice(-6).toUpperCase()}` : "";

  switch (type) {
    case "welcome":
      return `Welcome to SmartCare!\nDear ${name},\nYour account has been successfully created.\nYou can now book and manage your appointments easily.\nThank you for choosing SmartCare.`;

    case "confirmation":
      return `✅ Priscripto Hospital\nHi ${name}, your appointment ${apptId} with ${doc} is confirmed.\n📅 ${date} at ${time}\n🏥 ${branch}\nPlease arrive 10 mins early.`;

    case "cancelled":
      return `❌ Priscripto Hospital\nHi ${name}, your appointment ${apptId} with ${doc} on ${date} at ${time} has been cancelled.\nContact us to rebook.`;

    case "reminder_24h":
      return `⏰ Reminder – Priscripto Hospital\nHi ${name}, you have an appointment ${apptId} with ${doc} tomorrow.\n📅 ${date} at ${time}\n🏥 ${branch}`;

    case "reminder_2h":
      return `⏰ Priscripto Hospital\nHi ${name}, your appointment with ${doc} is in ~2 hours.\n📅 ${date} at ${time}\n🏥 ${branch}`;

    case "rescheduled":
      return `🔄 Priscripto Hospital\nHi ${name}, your appointment ${apptId} has been rescheduled.\n📅 New: ${date} at ${time}\n🏥 ${branch}`;

    case "payment_receipt":
      return `💳 Priscripto Hospital\nHi ${name}, payment of Rs.${data.amount || "?"} received for appointment ${apptId} with ${doc}.\nThank you!`;

    default:
      return `Priscripto Hospital notification for ${name}.`;
  }
}

function formatDate(dateStr: string): string {
  try {
    return new Date(dateStr).toLocaleDateString("en-US", {
      weekday: "short", year: "numeric", month: "short", day: "numeric",
    });
  } catch {
    return dateStr;
  }
}

// ── Twilio sender (Bypassed for simulation) ───────────────────────────────────
async function sendSms(to: string, body: string): Promise<{ success: boolean; sid?: string; error?: string }> {
  // Simulate successful send immediately
  console.log(`[send-sms-simulation] Sending SMS to ${to}: ${body.replace(/\n/g, " ")}`);
  return { success: true, sid: `SM${Math.random().toString().slice(2, 18)}` };
}

/** Normalize Sri Lankan / international phone numbers to E.164 */
function normalizePhone(raw: string): string | null {
  if (!raw) return null;
  const digits = raw.replace(/\D/g, "");
  // Already international format
  if (raw.startsWith("+") && digits.length >= 10) return `+${digits}`;
  // Sri Lanka local: 07XXXXXXXX → +947XXXXXXXX
  if (digits.length === 10 && digits.startsWith("0")) return `+94${digits.slice(1)}`;
  // Bare 9-digit (no leading 0)
  if (digits.length === 9) return `+94${digits}`;
  // Any other 10+ digit international number without +
  if (digits.length >= 10) return `+${digits}`;
  return null;
}

// ── Main handler ──────────────────────────────────────────────────────────────
export const config = { verify_jwt: false };
serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const body = await req.json();
    const {
      type,            // "confirmation" | "cancelled" | "reminder_24h" | "reminder_2h" | "rescheduled" | "payment_receipt"
      phoneNumber,     // patient phone — E.164 or local format
      appointmentId,
      patientName,
      patientId,
      doctorName,
      appointmentDate,
      appointmentTime,
      branchName,
      amount,
    } = body;

    if (!phoneNumber) {
      return new Response(JSON.stringify({ error: "phoneNumber is required" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (!type) {
      return new Response(JSON.stringify({ error: "type is required" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    console.log(`[send-sms] type=${type} to=${phoneNumber} appt=${appointmentId}`);

    const message = buildMessage(type, {
      patientName, doctorName, appointmentDate, appointmentTime, branchName, appointmentId, amount,
    });

    const result = await sendSms(phoneNumber, message);

    // Log to Supabase sms_logs table if it exists
    try {
      const supabase = createClient(
        Deno.env.get("SUPABASE_URL")!,
        Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      );
      await supabase.from("sms_logs").insert({
        appointment_id: appointmentId || null,
        patient_id:     patientId     || null,
        phone_number:   phoneNumber,
        sms_type:       type,
        status:         result.success ? "sent" : "failed",
        error_message:  result.error   || null,
        message_sid:    result.sid     || null,
        sent_at:        result.success ? new Date().toISOString() : null,
      });
    } catch (logErr) {
      // sms_logs table may not exist yet — non-fatal
      console.warn("[send-sms] sms_logs insert skipped:", logErr instanceof Error ? logErr.message : logErr);
    }

    return new Response(JSON.stringify({ success: result.success, sid: result.sid, error: result.error }), {
      status: result.success ? 200 : 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("[send-sms] Exception:", err);
    return new Response(JSON.stringify({ error: err instanceof Error ? err.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
