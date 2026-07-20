// supabase/functions/send-admin-summary/index.ts
// Scheduled: daily at 14:30 UTC (8:00 PM IST) via pg_cron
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
<<<<<<< HEAD
=======
>>>>>>> Stashed changes
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358
import { sendEmailWithRetry } from "../_shared/emailClient.ts";
import { logEmail } from "../_shared/emailLogger.ts";
import { adminSummaryTemplate } from "../_shared/templates.ts";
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
        const adminEmail = Deno.env.get("ADMIN_EMAIL");
        if (!adminEmail) {
            // Try to fetch from admin table if not in env
            const { data: admin } = await supabase
                .from("admin")
                .select("email")
                .limit(1)
                .single();
            if (!admin?.email) {
                return new Response(JSON.stringify({ error: "ADMIN_EMAIL secret not configured and no admin found in database" }), {
                    status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
                });
            }
        }
        const today = new Date().toISOString().split("T")[0];
        const todayStart = `${today}T00:00:00.000Z`;
        const todayEnd = `${today}T23:59:59.999Z`;
        // Aggregate today's stats in parallel
        const [apptsRes, completedRes, pendingRes, cancelledRes, revenueRes, newPatientsRes, newDoctorsRes, paymentsRes] =
            await Promise.allSettled([
                supabase.from("appointments").select("id", { count: "exact", head: true }).eq("appointment_date", today),
                supabase.from("appointments").select("id", { count: "exact", head: true }).eq("appointment_date", today).eq("status", "completed"),
                supabase.from("appointments").select("id", { count: "exact", head: true }).eq("appointment_date", today).eq("status", "pending"),
                supabase.from("appointments").select("id", { count: "exact", head: true }).eq("appointment_date", today).eq("status", "cancelled"),
                supabase.from("payments").select("amount").eq("payment_status", "completed").gte("payment_date", todayStart).lte("payment_date", todayEnd),
                supabase.from("patient").select("id", { count: "exact", head: true }).gte("registration_date", todayStart).lte("registration_date", todayEnd),
                supabase.from("doctors").select("id", { count: "exact", head: true }).gte("created_at", todayStart).lte("created_at", todayEnd),
                supabase.from("payments").select("id", { count: "exact", head: true }).eq("payment_status", "completed").gte("payment_date", todayStart).lte("payment_date", todayEnd),
            ]);
        const totalAppointments = apptsRes.status === "fulfilled" ? (apptsRes.value.count ?? 0) : 0;
        const completed = completedRes.status === "fulfilled" ? (completedRes.value.count ?? 0) : 0;
        const pending = pendingRes.status === "fulfilled" ? (pendingRes.value.count ?? 0) : 0;
        const cancelled = cancelledRes.status === "fulfilled" ? (cancelledRes.value.count ?? 0) : 0;
        const newPatients = newPatientsRes.status === "fulfilled" ? (newPatientsRes.value.count ?? 0) : 0;
        const newDoctors = newDoctorsRes.status === "fulfilled" ? (newDoctorsRes.value.count ?? 0) : 0;
        const paymentsReceived = paymentsRes.status === "fulfilled" ? (paymentsRes.value.count ?? 0) : 0;
        let revenue = 0;
        if (revenueRes.status === "fulfilled" && revenueRes.value.data) {
<<<<<<< HEAD
            revenue = revenueRes.value.data.reduce((sum: number, p: { amount?: string | number }) => sum + Number(p.amount ?? 0), 0);
=======
<<<<<<< Updated upstream
            revenue = revenueRes.value.data.reduce((sum, p) => sum + Number(p.amount || 0), 0);
=======
            revenue = revenueRes.value.data.reduce((sum: number, p: { amount?: string | number }) => sum + Number(p.amount ?? 0), 0);
>>>>>>> Stashed changes
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358
        }
        const dateStr = new Date().toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
        const html = adminSummaryTemplate({
            totalAppointments, completed, pending, cancelled,
            revenue, newPatients, newDoctors, paymentsReceived,
            date: dateStr,
        });
        // Get admin email from env or DB
        let recipientEmail = adminEmail;
        if (!recipientEmail) {
            const { data: admin } = await supabase.from("admin").select("email").limit(1).single();
            recipientEmail = admin?.email;
        }
        const result = await sendEmailWithRetry({
            to: recipientEmail!,
            subject: `📊 Daily Summary — ${dateStr} | ${totalAppointments} Appointments · ${new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(revenue)} Revenue`,
            html,
        });
        await logEmail(supabase, {
            recipientEmail: recipientEmail!,
            emailType: "admin_summary",
            status: result.success ? "sent" : "failed",
            errorMessage: result.error || null,
            messageId: result.messageId || null,
        });
        return new Response(JSON.stringify({
            success: result.success,
            stats: { totalAppointments, completed, pending, cancelled, revenue, newPatients, newDoctors, paymentsReceived },
            error: result.error,
        }), {
            status: result.success ? 200 : 500,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
    } catch (err) {
        console.error("[send-admin-summary] Exception:", err);
        return new Response(JSON.stringify({ error: err instanceof Error ? err.message : "Unknown error" }), {
            status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
    }
});
