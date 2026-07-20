// supabase/functions/_shared/emailClient.ts

declare const Deno: { env: { get(key: string): string | undefined } };
const RESEND_API_URL = "https://api.resend.com/emails";


export interface SendEmailParams {
  to: string | string[];
  subject: string;
  html: string;
  from?: string;
  replyTo?: string;
  cc?: string[];
  bcc?: string[];
}


export interface SendEmailResult {
  success: boolean;
  messageId?: string;
  error?: string;
}



/**
 * Send email using Resend API
 */
export async function sendEmail(
  params: SendEmailParams
): Promise<SendEmailResult> {


  const apiKey =
    Deno.env.get("RESEND_API_KEY");


  const senderEmail =
    Deno.env.get("SENDER_EMAIL")
    ||
    "onboarding@resend.dev";


  const senderName =
    Deno.env.get("SENDER_NAME")
    ||
    "Priscripto Hospital";



  if (!apiKey) {

    return {
      success: false,
      error: "RESEND_API_KEY missing"
    };

  }



  // Convert recipients into array

  const recipients =
    Array.isArray(params.to)
      ?
      params.to
      :
      [params.to];



  const validRecipients =
    recipients
      .filter(
        (email) =>
          validateEmail(email)
      );



  if (validRecipients.length === 0) {

    console.error(
      "Invalid recipients:",
      params.to
    );


    return {

      success: false,

      error:
        "No valid recipient email addresses"

    };

  }





  const payload = {


    from:
      params.from
      ||
      `${senderName} <${senderEmail}>`,


    to:
      validRecipients,


    subject:
      params.subject,


    html:
      params.html,


    ...(params.replyTo && {

      reply_to:
        params.replyTo

    }),


    ...(params.cc && {

      cc:
        params.cc

    }),


    ...(params.bcc && {

      bcc:
        params.bcc

    })

  };



  console.log(
    "Sending Resend payload:",
    {
      from: payload.from,
      to: payload.to,
      subject: payload.subject
    }
  );





  try {


    const response =
      await fetch(
        RESEND_API_URL,
        {

          method: "POST",

          headers: {

            "Authorization":
              `Bearer ${apiKey}`,

            "Content-Type":
              "application/json"

          },


          body:
            JSON.stringify(payload)

        }
      );



    const data =
      await response.json();




    if (!response.ok) {


      console.error(
        "Resend API Error:",
        data
      );


      return {

        success: false,

        error:
          data?.message
          ||
          data?.error
          ||
          `HTTP ${response.status}`

      };


    }




    return {

      success: true,

      messageId:
        data.id

    };



  }

  catch (error) {


    return {

      success: false,

      error:
        error instanceof Error
          ?
          error.message
          :
          "Unknown error"

    };


  }


}






/**
 * Validate email
 */
export function validateEmail(
  email: string
): boolean {


  if (
    !email ||
    typeof email !== "string"
  )
    return false;



  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    .test(email.trim());


}






/**
 * Retry sender
 */
export async function sendEmailWithRetry(

  params: SendEmailParams,

  maxRetries = 3

): Promise<SendEmailResult> {


  let lastResult:
    SendEmailResult =
  {

    success: false,

    error: "Not attempted"

  };



  for (
    let attempt = 1;
    attempt <= maxRetries;
    attempt++
  ) {


    lastResult =
      await sendEmail(params);



    if (lastResult.success) {

      return lastResult;

    }



    if (attempt < maxRetries) {


      const delay =
        1000 *
        Math.pow(2, attempt - 1);



      console.warn(

        `Email attempt ${attempt} failed. Retry after ${delay}ms`,

        lastResult.error

      );



      await new Promise(

        resolve =>
          setTimeout(resolve, delay)

      );

    }


  }



  return lastResult;


}