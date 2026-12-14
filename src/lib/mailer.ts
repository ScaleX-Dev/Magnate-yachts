import nodemailer from "nodemailer";

export const INBOX = "info@magnateyachts.com";

export function createTransport() {
  return nodemailer.createTransport({
    host:   process.env.SMTP_HOST   ?? "smtp.gmail.com",
    port:   Number(process.env.SMTP_PORT ?? 587),
    secure: process.env.SMTP_SECURE === "true",
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    socketTimeout: 15000,
  });
}

/** Escape user input before placing it in an HTML email. */
export function esc(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Simple branded table email: header title + label/value rows. */
export function renderEmail(title: string, subtitle: string, rows: [string, string][]): string {
  const body = rows
    .filter(([, v]) => v)
    .map(([label, value]) => `
      <tr>
        <td style="padding:10px 0;border-bottom:1px solid #f0ede8;width:140px;vertical-align:top;">
          <span style="font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:0.08em;color:#999;">${esc(label)}</span>
        </td>
        <td style="padding:10px 0 10px 20px;border-bottom:1px solid #f0ede8;vertical-align:top;">
          <span style="font-size:14px;color:#1a1a1a;line-height:1.5;white-space:pre-wrap;">${esc(value)}</span>
        </td>
      </tr>`)
    .join("");

  const submittedAt = new Date().toLocaleString("en-GB", {
    day: "numeric", month: "long", year: "numeric",
    hour: "2-digit", minute: "2-digit", timeZone: "Asia/Colombo",
  });

  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8"></head>
<body style="margin:0;padding:0;background:#f5f3ef;font-family:Georgia,serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f5f3ef;padding:40px 20px;"><tr><td align="center">
    <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">
      <tr><td style="background:#0F1D33;padding:32px 40px;border-radius:8px 8px 0 0;">
        <span style="font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:0.18em;color:#C4924A;">Magnate Yachts &middot; Sri Lanka</span>
        <span style="font-size:22px;color:#ffffff;display:block;margin-top:8px;">${esc(title)}</span>
        <span style="font-size:14px;color:rgba(255,255,255,0.45);display:block;margin-top:4px;font-family:Arial,sans-serif;">${esc(subtitle)}</span>
      </td></tr>
      <tr><td style="background:#ffffff;padding:32px 40px;border-left:1px solid #e8e4de;border-right:1px solid #e8e4de;">
        <table style="width:100%;border-collapse:collapse;">${body}</table>
      </td></tr>
      <tr><td style="background:#faf9f6;padding:18px 40px;border:1px solid #e8e4de;border-top:none;border-radius:0 0 8px 8px;">
        <span style="font-size:11px;color:#bbb;font-family:Arial,sans-serif;">Submitted via magnateyachts.com &middot; ${esc(submittedAt)} (Sri Lanka time)</span>
      </td></tr>
    </table>
  </td></tr></table>
</body></html>`;
}
