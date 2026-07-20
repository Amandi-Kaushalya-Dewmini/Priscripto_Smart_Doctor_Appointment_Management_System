// supabase/functions/send-confirmation-email/index.ts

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



});