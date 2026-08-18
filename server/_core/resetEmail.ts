import { ENV } from "./env";

const SENDER = "UOA Journal Portal <Contact@universaloneacademy.com>";

function escapeHtml(value: string) {
  return value.replace(/[&<>'"]/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "'": "&#39;",
    '"': "&quot;",
  })[character] ?? character);
}

export function buildPasswordResetEmail(name: string | null, resetUrl: string) {
  const greeting = name?.trim() ? `Hello ${escapeHtml(name.trim())},` : "Hello,";
  return {
    subject: "Reset your UOA Journal Portal password",
    text: `${greeting}\n\nUse this secure link to reset your password. It expires in one hour:\n${resetUrl}\n\nIf you did not request this, you can ignore this email.`,
    html: `<main style="font-family:Arial,sans-serif;max-width:620px;margin:0 auto;color:#17324d;line-height:1.6"><h1 style="font-size:24px">Reset your password</h1><p>${greeting}</p><p>Use the secure button below to set a new UOA Journal Portal password. The link expires in one hour.</p><p style="margin:28px 0"><a href="${escapeHtml(resetUrl)}" style="background:#0a4f8a;color:#fff;padding:13px 20px;border-radius:7px;text-decoration:none;font-weight:700">Reset password</a></p><p>If the button does not work, copy this link into your browser:</p><p style="word-break:break-all">${escapeHtml(resetUrl)}</p><p>If you did not request a password reset, you can safely ignore this email.</p></main>`,
  };
}

export async function sendPasswordResetEmail(input: { to: string; name: string | null; resetUrl: string; tokenId: string }) {
  if (!ENV.resendApiKey || typeof fetch !== "function") {
    console.warn("[Password Reset] Email delivery is not configured; reset link was not sent.");
    return { delivered: false, reason: "not_configured" as const };
  }

  const content = buildPasswordResetEmail(input.name, input.resetUrl);
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${ENV.resendApiKey}`,
      "Content-Type": "application/json",
      "Idempotency-Key": `password-reset/${input.tokenId}`,
    },
    body: JSON.stringify({
      from: SENDER,
      to: [input.to],
      subject: content.subject,
      html: content.html,
      text: content.text,
    }),
  });

  if (!response.ok) {
    console.error("[Password Reset] Email provider rejected delivery", response.status);
    return { delivered: false, reason: "provider_error" as const };
  }
  const data = await response.json() as { id?: string };
  return { delivered: Boolean(data.id), reason: "sent" as const };
}
