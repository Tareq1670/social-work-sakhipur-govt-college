import PasswordFlowShell from "@/components/auth/PasswordFlowShell";
import { ResetPasswordForm } from "@/components/auth/PasswordRecoveryForms";
import { auth } from "@/lib/auth";

export const metadata = {
  title: "নতুন পাসওয়ার্ড সেট করুন — সখিপুর সরকারি কলেজ",
};

// The token is checked per request, so this page can never be cached.
export const dynamic = "force-dynamic";

function firstValue(value) {
  return Array.isArray(value) ? value[0] : value;
}

async function checkResetToken(token) {
  // Better Auth generates 24-char URL-safe ids. Reject anything else before
  // touching the database; this also caps abuse from arbitrary query strings.
  if (!/^[A-Za-z0-9_-]{10,128}$/.test(token)) return "invalid";

  try {
    const context = await auth.$context;
    const record = await context.internalAdapter.findVerificationValue(
      `reset-password:${token}`
    );
    if (!record) return "invalid";
    if (record.expiresAt && new Date(record.expiresAt).getTime() <= Date.now()) {
      return "expired";
    }
    return "valid";
  } catch {
    return "invalid";
  }
}

export default async function ResetPasswordPage({ searchParams }) {
  const params = await searchParams;
  const errorParam = firstValue(params.error);
  const rawToken = firstValue(params.token);
  const token = typeof rawToken === "string" ? rawToken : "";

  // Better Auth's callback redirects here with ?error=INVALID_TOKEN when the
  // token is missing/expired, or with ?token=<verified token> when it is good.
  const status = errorParam
    ? "invalid"
    : token
      ? await checkResetToken(token)
      : "missing";

  return (
    <PasswordFlowShell
      title="নতুন পাসওয়ার্ড"
      subtitle="রিসেট লিংক যাচাইয়ের পর নতুন পাসওয়ার্ড সেট করুন"
    >
      <ResetPasswordForm
        token={status === "valid" ? token : ""}
        invalidReason={status}
      />
    </PasswordFlowShell>
  );
}
