// supabase/functions/_shared/emailClient.ts
// Resend HTTP client — works in Deno (no npm required)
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
 * Send an email using the Resend API.
 * Uses the RESEND_API_KEY secret set in Supabase Edge Function secrets.
 */
export async function sendEmail(params: SendEmailParams): Promise<SendEmailResult> {
  const apiKey = Deno.env.get("RESEND_API_KEY");
  const senderEmail = Deno.env.get("SENDER_EMAIL") || "onboarding@resend.dev";
  const senderName = Deno.env.get("SENDER_NAME") || "Priscripto Hospital";
  if (!apiKey) {
    return { success: false, error: "RESEND_API_KEY secret is not configured" };
  }
  // Validate email(s)
  const recipients = Array.isArray(params.to) ? params.to : [params.to];
  const validRecipients = recipients.filter(validateEmail);
  if (validRecipients.length === 0) {
    return { success: false, error: "No valid recipient email addresses" };
  }
  const payload = {
    from: params.from || `${senderName} <${senderEmail}>`,
    to: validRecipients,
    subject: params.subject,
    html: params.html,
    ...(params.replyTo && { reply_to: params.replyTo }),
    ...(params.cc && { cc: params.cc }),
    ...(params.bcc && { bcc: params.bcc }),
  };
  try {
    const response = await fetch(RESEND_API_URL, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
    const data = await response.json();
    if (!response.ok) {
      const errorMsg = data?.message || data?.error || `HTTP ${response.status}`;
      return { success: false, error: errorMsg };
    }
    return { success: true, messageId: data.id };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Unknown send error" };
  }
}
/** Validate basic email format */
export function validateEmail(email: string): boolean {
  if (!email || typeof email !== "string") return false;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email.trim());
}
/**
 * Send with exponential backoff retry — up to 3 attempts.
 */
export async function sendEmailWithRetry(params: SendEmailParams, maxRetries = 3): Promise<SendEmailResult> {
  let lastResult: SendEmailResult = { success: false, error: "Not attempted" };
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    lastResult = await sendEmail(params);
    if (lastResult.success) return lastResult;
    if (attempt < maxRetries) {
      // Exponential backoff: 1s, 2s, 4s
      const delayMs = 1000 * Math.pow(2, attempt - 1);
      await new Promise((res) => setTimeout(res, delayMs));
      console.warn(`[sendEmail] Attempt ${attempt} failed. Retrying in ${delayMs}ms...`, lastResult.error);
    }
  }
  return lastResult;
}