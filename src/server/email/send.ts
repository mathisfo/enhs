import { env } from "@/env";

export type EmailMessage = {
  to: string | string[];
  subject: string;
  text: string;
  html?: string;
  replyTo?: string;
};

const DEFAULT_FROM = "Drammen Flyklubb <booking@enhs.no>";

/**
 * Sends e-mail through Resend's HTTP API. Without RESEND_API_KEY the message
 * is logged instead, so development works without an e-mail provider.
 * Returns false instead of throwing so a failed e-mail never breaks a booking.
 */
export async function sendEmail(message: EmailMessage): Promise<boolean> {
  const to = (Array.isArray(message.to) ? message.to : [message.to]).filter(
    Boolean,
  );
  if (to.length === 0) return false;

  if (!env.RESEND_API_KEY) {
    if (env.NODE_ENV === "production") {
      console.warn(
        `[email] RESEND_API_KEY mangler – e-post ikke sendt: ${message.subject}`,
      );
      return false;
    }
    console.info(
      `\n[email] (ikke sendt – dev)\nTil: ${to.join(", ")}\nEmne: ${message.subject}\n\n${message.text}\n`,
    );
    return true;
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: env.EMAIL_FROM ?? DEFAULT_FROM,
        to,
        subject: message.subject,
        text: message.text,
        html: message.html,
        reply_to: message.replyTo,
      }),
    });
    if (!res.ok) {
      console.error("[email] sending failed", res.status, await res.text());
      return false;
    }
    return true;
  } catch (error) {
    console.error("[email] sending failed", error);
    return false;
  }
}
