import "server-only";

/* Transactional email. Nothing is sent until a provider is configured, so a missing key never breaks a save.
   Server env vars only (never prefix them with NEXT_PUBLIC_). The first provider that is fully set is used:

   Resend (preferred) — https://resend.com/docs/api-reference/emails/send-email
     RESEND_API_KEY      the Resend API key
     RESEND_FROM         the sender: an address on a domain verified in Resend, e.g. no-reply@yourcompany.com
                         (or "VCG Intranet <no-reply@yourcompany.com>"). Resend's test sender onboarding@resend.dev
                         only delivers to the email address of the Resend account itself.
   Brevo (fallback) — https://developers.brevo.com/reference/sendtransacemail
     BREVO_API_KEY, BREVO_SENDER_EMAIL, optional BREVO_SENDER_NAME

   sendEmail() always resolves { sent, reason? } and never throws. */

export interface EmailMessage {
  to: string;
  toName?: string;
  subject: string;
  html: string;
  text?: string;
}
export interface EmailResult {
  sent: boolean;
  reason?: string;
}

const NAME = "VCG Intranet";
const resendReady = () => !!(process.env.RESEND_API_KEY && process.env.RESEND_FROM);
const brevoReady = () => !!(process.env.BREVO_API_KEY && process.env.BREVO_SENDER_EMAIL);

export const emailConfigured = () => resendReady() || brevoReady();
/** Which provider would send right now (for logs and messages). */
export const emailProvider = () => (resendReady() ? "Resend" : brevoReady() ? "Brevo" : null);

/** "no-reply@x.com" → "VCG Intranet <no-reply@x.com>"; an already-formatted "Name <addr>" is kept. */
const fromHeader = (v: string) => (v.includes("<") ? v.trim() : `${NAME} <${v.trim()}>`);

async function viaResend(m: EmailMessage): Promise<EmailResult> {
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: fromHeader(process.env.RESEND_FROM as string),
        to: [m.toName ? `${m.toName.replace(/[<>",]/g, "")} <${m.to}>` : m.to],
        subject: m.subject,
        html: m.html,
        ...(m.text ? { text: m.text } : {}),
      }),
      cache: "no-store",
    });
    if (!res.ok) {
      const body = (await res.json().catch(() => ({}))) as { message?: string; name?: string };
      console.error("[email] Resend", res.status, body.name, body.message);
      // Resend's messages are safe to show: they say things like "domain is not verified" or "API key is invalid".
      return { sent: false, reason: `Resend refused the email (${res.status}${body.message ? `: ${String(body.message).slice(0, 140)}` : ""})` };
    }
    return { sent: true };
  } catch (e) {
    console.error("[email] Resend", e);
    return { sent: false, reason: "Could not reach Resend" };
  }
}

async function viaBrevo(m: EmailMessage): Promise<EmailResult> {
  try {
    const res = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: { "api-key": process.env.BREVO_API_KEY as string, "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify({
        sender: { email: process.env.BREVO_SENDER_EMAIL, name: process.env.BREVO_SENDER_NAME || NAME },
        to: [{ email: m.to, ...(m.toName ? { name: m.toName } : {}) }],
        subject: m.subject,
        htmlContent: m.html,
        ...(m.text ? { textContent: m.text } : {}),
      }),
      cache: "no-store",
    });
    if (!res.ok) {
      const body = await res.text().catch(() => "");
      console.error("[email] Brevo", res.status, body.slice(0, 300));
      return { sent: false, reason: `Brevo refused the email (${res.status})` };
    }
    return { sent: true };
  } catch (e) {
    console.error("[email]", e);
    return { sent: false, reason: "Could not reach Brevo" };
  }
}

export async function sendEmail(m: EmailMessage): Promise<EmailResult> {
  if (resendReady()) return viaResend(m);
  if (brevoReady()) return viaBrevo(m);
  return { sent: false, reason: "Email isn't connected yet (no Resend key / sender set)" };
}

export const escHtml = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
