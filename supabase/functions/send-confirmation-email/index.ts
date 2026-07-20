// supabase/functions/send-confirmation-email/index.ts
<<<<<<< HEAD
=======
<<<<<<< Updated upstream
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
=======
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358

export const config = {
  verify_jwt: false,
};

// Deno and Supabase stubs for TypeScript
type Request = any;
type Response = any;
function serve(handler: (req: Request) => Promise<Response> | Response): void { }

declare const Deno: { env: { get(key: string): string | undefined } };

type SupabaseClient = any;
function createClient(url: string, key: string): SupabaseClient { return {} as SupabaseClient; }
// Supabase import removed – using local stub

import { jsonResponse } from "../_shared/utils.ts";
import { sendEmailWithRetry } from "../_shared/emailClient.ts";
import { logEmail } from "../_shared/emailLogger.ts";
import { confirmationTemplate } from "../_shared/templates.ts";


serve(async (req: Request) => {

  console.log(
    `[send-confirmation-email] ${req.method} request`
  );


  // -----------------------------
  // CORS
  // -----------------------------

  if (req.method === "OPTIONS") {
    return jsonResponse(
      {},
      200
    );
  }


  try {


    // -----------------------------
    // Environment variables
    // -----------------------------

    const supabaseUrl =
      Deno.env.get("SUPABASE_URL");

    const serviceRoleKey =
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    const resendKey =
      Deno.env.get("RESEND_API_KEY");


    if (!supabaseUrl || !serviceRoleKey) {

      return jsonResponse(
        {
          error:
            "Missing Supabase environment variables"
        },
        500
      );

    }


    if (!resendKey) {

      return jsonResponse(
        {
          error:
            "Missing RESEND_API_KEY"
        },
        500
      );

    }



    // -----------------------------
    // Read body
    // -----------------------------

    const body =
      await req.json();



    const {

      appointmentId,
      patientEmail,
      patientName,
      patientId,

      doctorName,
      department,

      appointmentDate,
      appointmentTime,

      branchName,
      branchAddress

    } = body;



    console.log(
      "Request data:",
      {
        appointmentId,
        patientEmail,
        doctorName
      }
    );




    // -----------------------------
    // Validation
    // -----------------------------


    if (!appointmentId) {

      return jsonResponse(
        {
          error:
            "appointmentId required"
        },
        400
      );

    }



    if (
      !patientEmail ||
      !patientEmail.includes("@")
    ) {

      return jsonResponse(
        {
          error:
            "Valid patientEmail required",
          received:
            patientEmail || null
        },
        400
      );

    }




    // -----------------------------
    // Supabase client
    // -----------------------------


    const supabase =
      createClient(
        supabaseUrl,
        serviceRoleKey
      );




    // -----------------------------
    // Prevent duplicate email
    // -----------------------------


    const {
      data: existing
    } = await supabase

      .from("appointments")

      .select(
        "confirmation_sent"
      )

      .eq(
        "id",
        appointmentId
      )

      .maybeSingle();



    if (existing?.confirmation_sent) {

      return jsonResponse(
        {
          success: true,
          message:
            "Email already sent"
        },
        200
      );

    }





    // -----------------------------
    // Format date
    // -----------------------------


    const formattedDate =
      appointmentDate

        ? new Date(
          appointmentDate
        )
          .toLocaleDateString(
            "en-US",
            {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric"
            }
          )

        : "";






    // -----------------------------
    // Create email HTML
    // -----------------------------


    const html =
      confirmationTemplate({

        appointmentId,

        patientName:
          patientName || "Patient",

        doctorName:
          doctorName || "Doctor",

        department:
          department || "General",

        appointmentDate:
          formattedDate,

        appointmentTime:
          appointmentTime || "",

        branchName,

        branchAddress

      });







    // -----------------------------
    // Send Email
    // -----------------------------


    console.log(
      "Sending email to:",
      patientEmail
    );


    const result =
      await sendEmailWithRetry({

        to:
          patientEmail,

        subject:
          `Appointment Confirmed - ${formattedDate}`,

        html

      });





    console.log(
      "Resend Result:",
      result
    );






    // -----------------------------
    // Save email log
    // -----------------------------


    await logEmail(

      supabase,

      {

        appointmentId,

        patientId:
          patientId
            ?
            Number(patientId)
            :
            null,


        recipientEmail:
          patientEmail,


        emailType:
          "confirmation",


        status:
          result.success
            ?
            "sent"
            :
            "failed",


        errorMessage:
          result.error || null,


        messageId:
          result.messageId || null

      }

    );







    // -----------------------------
    // Update appointment
    // -----------------------------


    if (result.success) {


      await supabase

        .from("appointments")

        .update({

          confirmation_sent: true,

          confirmation_sent_at:
            new Date()
              .toISOString()

        })

        .eq(
          "id",
          appointmentId
        );


    }







    return jsonResponse(

      {

        success:
          result.success,

        messageId:
          result.messageId || null,

        error:
          result.error || null

      },


      result.success
        ?
        200
        :
        500

    );




  }

  catch (error) {


    console.error(
      error
    );


    return jsonResponse(

      {

        error:
          error instanceof Error
            ?
            error.message
            :
            "Unknown error"

      },

      500

    );


  }



<<<<<<< HEAD
});
=======
});
>>>>>>> Stashed changes
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358
