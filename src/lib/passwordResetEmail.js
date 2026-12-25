import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import nodemailer from "nodemailer";

const RESEND_ENDPOINT =
  process.env.RESEND_API_URL?.replace(/\/+$/, "") || "https://api.resend.com/emails";
const TOKEN_LIFETIME = "৩০ মিনিট";

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function message(url, name) {
  const safeName = escapeHtml(name || "ব্যবহারকারী");
  const safeUrl = escapeHtml(url);
  const subject = "পাসওয়ার্ড রিসেট করুন — সখিপুর সরকারি কলেজ";
  const text = `প্রিয় ${name || "ব্যবহারকারী"},

আপনার অ্যাকাউন্টের পাসওয়ার্ড রিসেট করার অনুরোধ পাওয়া গেছে। নিচের লিংকে গিয়ে একটি নতুন পাসওয়ার্ড সেট করুন:

${url}

লিংকটি ${TOKEN_LIFETIME}-এর জন্য সক্রিয় থাকবে এবং একবারই ব্যবহার করা যাবে। আপনি এই অনুরোধ না করে থাকলে, এই ইমেইলটি উপেক্ষা করুন।

সখিপুর সরকারি কলেজ, সমাজকর্ম বিভাগ`;

  const html = `<!doctype html>
<html lang="bn">
  <body style="margin:0;padding:24px;background:#f4f6f4;font-family:Arial,'Noto Sans Bengali',sans-serif;color:#16301f">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #dce5dc;border-radius:14px">
      <tr><td style="padding:28px 32px 8px">
        <p style="margin:0 0 6px;font-size:13px;letter-spacing:.04em;color:#5d725f">সখিপুর সরকারি কলেজ — সমাজকর্ম বিভাগ</p>
        <h1 style="margin:0;font-size:22px;line-height:1.4">পাসওয়ার্ড রিসেট</h1>
      </td></tr>
      <tr><td style="padding:10px 32px 0;font-size:15px;line-height:1.8">
        <p style="margin:0 0 12px">প্রিয় ${safeName},</p>
        <p style="margin:0 0 18px">আপনার অ্যাকাউন্টের পাসওয়ার্ড রিসেট করার অনুরোধ পাওয়া গেছে। নিচের বাটনে ক্লিক করে একটি নতুন পাসওয়ার্ড সেট করুন।</p>
      </td></tr>
      <tr><td style="padding:4px 32px 20px">
        <a href="${safeUrl}" style="display:inline-block;background:#166534;color:#ffffff;text-decoration:none;padding:12px 22px;border-radius:9px;font-weight:700;font-size:15px">নতুন পাসওয়ার্ড সেট করুন</a>
      </td></tr>
      <tr><td style="padding:0 32px 26px;font-size:13px;line-height:1.7;color:#5d725f">
        <p style="margin:0 0 8px">লিংকটি ${TOKEN_LIFETIME}-এর জন্য সক্রিয় থাকবে এবং একবারই ব্যবহার করা যাবে।</p>
        <p style="margin:0 0 8px">আপনি এই অনুরোধ না করে থাকলে, এই ইমেইলটি উপেক্ষা করুন।</p>
        <p style="margin:12px 0 0;word-break:break-all">বাটন কাজ না করলে এই লিংকটি ব্রাউজারে পেস্ট করুন:<br/>${safeUrl}</p>
      </td></tr>
    </table>
  </body>
</html>`;

  return { subject, text, html };
}

function readProviderConfig() {
  const smtpHost = process.env.SMTP_HOST?.trim();
  const resendApiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.EMAIL_FROM?.trim();

  if (smtpHost) {
    const port = Number(process.env.SMTP_PORT || 587);
    return {
      kind: "smtp",
      from,
      smtp: {
        host: smtpHost,
        port: Number.isFinite(port) ? port : 587,
        secure:
          process.env.SMTP_SECURE?.trim().toLowerCase() === "true" ||
          process.env.SMTP_SECURE?.trim() === "1" ||
          Number(process.env.SMTP_PORT) === 465,
        auth:
          process.env.SMTP_USER?.trim() || process.env.SMTP_PASS
            ? {
                user: process.env.SMTP_USER?.trim() || "",
                pass: process.env.SMTP_PASS || "",
              }
            : undefined,
      },
    };
  }

  if (resendApiKey) {
    return { kind: "resend", from, apiKey: resendApiKey };
  }

  return { kind: "none", from };
}

async function writeDevOutbox({ html, url, to, reason }) {
  const outboxDir = path.join(process.cwd(), "tmp", "password-reset");
  await mkdir(outboxDir, { recursive: true });
  const file = path.join(outboxDir, `reset-${Date.now()}-${randomUUID()}.html`);
  await writeFile(file, html, "utf8");
  console.error(
    `[PasswordResetEmail] ${reason} No real email was sent. Configure SMTP_* or RESEND_API_KEY + EMAIL_FROM in client/.env.local.`
  );
  console.info(`[PasswordResetEmail] Dev outbox written to ${file}`);
  console.info(`[PasswordResetEmail] Recipient: ${to}`);
  console.info(`[PasswordResetEmail] Reset link (dev): ${url}`);
}

async function sendWithResend({ apiKey, from, to, subject, text, html }) {
  const response = await fetch(RESEND_ENDPOINT, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ from, to: [to], subject, text, html }),
  });

  if (!response.ok) {
    const detail = (await response.text()).slice(0, 500);
    throw new Error(`Resend rejected the email (${response.status}): ${detail}`);
  }

  const payload = await response.json().catch(() => ({}));
  return { provider: "resend", id: payload.id ?? "unknown" };
}

async function sendWithSmtp({ smtp, from, to, subject, text, html }) {
  const transporter = nodemailer.createTransport(smtp);
  const info = await transporter.sendMail({ from, to, subject, text, html });
  return { provider: "smtp", id: info.messageId ?? "unknown" };
}

/**
 * Sends the Better Auth reset URL. A throw is deliberate: Better Auth logs it
 * via runInBackgroundOrAwait but still returns the normal non-enumerating
 * success response, so callers cannot probe registered emails.
 */
export async function sendPasswordResetEmail({ user, url }) {
  const to = user?.email?.trim();
  if (!to) throw new Error("Password reset email missing recipient");

  const config = readProviderConfig();
  const { subject, text, html } = message(url, user?.name);

  if (config.kind === "none" || !config.from) {
    const reason = !config.from && config.kind !== "none"
      ? "EMAIL_FROM is missing."
      : "No email provider is configured (missing SMTP_HOST / RESEND_API_KEY).";
    if (process.env.NODE_ENV === "production") {
      console.error(
        `[PasswordResetEmail] ${reason} Password reset email was not sent.`
      );
      throw new Error("Password reset email provider is not configured");
    }
    await writeDevOutbox({ html, url, to, reason });
    return;
  }

  try {
    const result =
      config.kind === "smtp"
        ? await sendWithSmtp({ smtp: config.smtp, from: config.from, to, subject, text, html })
        : await sendWithResend({ apiKey: config.apiKey, from: config.from, to, subject, text, html });

    console.info(
      `[PasswordResetEmail] Reset email sent to ${to} via ${result.provider} (id: ${result.id}).`
    );
  } catch (error) {
    // The outer Better Auth handler catches this to preserve the generic
    // response. Log the real cause here so dev deployments can debug it.
    console.error("[PasswordResetEmail] Failed to send password reset email:", error);
    throw error;
  }
}
