"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  FaEnvelope,
  FaEye,
  FaEyeSlash,
  FaInfoCircle,
  FaLock,
} from "react-icons/fa";
import AuthAlert from "@/components/auth/AuthAlert";
import { authClient } from "@/lib/auth-client";
import { validatePassword } from "@/utils/password";

const SUCCESS_COPY =
  "আপনার অ্যাকাউন্টটি পোর্টালে নিবন্ধিত থাকলে একটি পাসওয়ার্ড রিসেট লিংক পাঠানো হয়েছে। অনুগ্রহ করে আপনার ইনবক্স এবং স্প্যাম বা জাঙ্ক ফোল্ডার পরীক্ষা করুন। লিংকটি নির্দিষ্ট সময়ের জন্য সক্রিয় থাকবে।";
const SERVICE_ERROR_COPY =
  "এই মুহূর্তে রিসেট ইমেইল পাঠানো যাচ্ছে না। অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন।";
const RATE_LIMIT_COPY =
  "অল্প সময়ে একাধিক অনুরোধ করা হয়েছে। অনুগ্রহ করে কিছুক্ষণ অপেক্ষা করে আবার চেষ্টা করুন।";
const INVALID_EMAIL_COPY = "অনুগ্রহ করে একটি বৈধ ইমেইল ঠিকানা দিন।";
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function ErrorBox({ children }) {
  if (!children) return null;
  return (
    <div className="auth-error" role="alert">
      <FaInfoCircle /> {children}
    </div>
  );
}

function PasswordField({ id, label, value, onChange, placeholder }) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="auth-field">
      <label htmlFor={id}>
        <FaLock /> {label} <span className="req" aria-hidden="true">*</span>
      </label>
      <div className="auth-password-wrap">
        <input
          id={id}
          type={visible ? "text" : "password"}
          required
          autoComplete="new-password"
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          aria-describedby="reset-password-hint"
        />
        <button
          type="button"
          className="auth-password-toggle"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "পাসওয়ার্ড লুকান" : "পাসওয়ার্ড দেখান"}
          aria-pressed={visible}
          title={visible ? "লুকান" : "দেখান"}
        >
          {visible ? <FaEyeSlash /> : <FaEye />}
        </button>
      </div>
    </div>
  );
}

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [alert, setAlert] = useState(null);
  const loading = alert?.tone === "loading";

  const showServiceError = (rateLimited = false) =>
    setAlert({
      tone: "error",
      title: rateLimited ? "অনেকবার অনুরোধ করা হয়েছে" : "ইমেইল পাঠানো যায়নি",
      message: rateLimited ? RATE_LIMIT_COPY : SERVICE_ERROR_COPY,
    });

  const submit = async (e) => {
    e.preventDefault();
    const normalized = email.trim().toLowerCase();

    if (!EMAIL_PATTERN.test(normalized)) {
      setAlert({
        tone: "error",
        title: "ইমেইল ঠিকানা সঠিক নয়",
        message: INVALID_EMAIL_COPY,
        field: "email",
      });
      return;
    }

    setAlert({
      tone: "loading",
      title: "অনুরোধ প্রক্রিয়াধীন",
      message: "রিসেট ইমেইল পাঠানোর অনুরোধ প্রক্রিয়া করা হচ্ছে। অনুগ্রহ করে অপেক্ষা করুন।",
    });

    try {
      const { error: err } = await authClient.requestPasswordReset({
        email: normalized,
        // Better Auth verifies this token before redirecting back to the app.
        redirectTo: "/auth/reset-password",
      });
      if (err) {
        const status = err.status ?? err.statusCode;
        // 429 is a rate-limit response (not an account-existence signal).
        // Other errors are treated as a service issue.
        showServiceError(status === 429);
        return;
      }
      setAlert({
        tone: "success",
        title: "অনুরোধ গৃহীত হয়েছে",
        message: SUCCESS_COPY,
      });
    } catch {
      showServiceError();
    }
  };

  if (alert?.tone === "success") {
    return (
      <>
        <AuthAlert id="forgot-alert" tone="success" title={alert.title}>
          {alert.message}
        </AuthAlert>
        <p className="auth-alt">
          <Link href="/auth/login">লগ ইন পেজে ফিরে যান</Link>
        </p>
      </>
    );
  }

  return (
    <>
      {(alert?.tone === "loading" || alert?.tone === "error") && (
        <AuthAlert
          id={alert.field === "email" ? "forgot-email-error" : "forgot-alert"}
          tone={alert.tone}
          title={alert.title}
        >
          {alert.message}
        </AuthAlert>
      )}
      <form onSubmit={submit} noValidate>
        <div className="auth-field">
          <label htmlFor="forgot-email">
            <FaEnvelope /> ইমেইল ঠিকানা <span className="req" aria-hidden="true">*</span>
          </label>
          <input
            id="forgot-email"
            type="email"
            required
            autoComplete="email"
            inputMode="email"
            spellCheck={false}
            placeholder="আপনার নিবন্ধিত ইমেইল লিখুন"
            value={email}
            disabled={loading}
            onChange={(e) => {
              setEmail(e.target.value);
              if (alert?.field === "email") setAlert(null);
            }}
            aria-invalid={alert?.field === "email" ? "true" : undefined}
            aria-describedby={
              alert?.field === "email"
                ? "forgot-email-hint forgot-email-error"
                : "forgot-email-hint"
            }
          />
          <p className="hint" id="forgot-email-hint">
            আপনার অ্যাকাউন্টের সাথে যুক্ত ইমেইল ঠিকানাটি লিখুন।
          </p>
        </div>
        <button className="btn btn-primary btn-block" disabled={loading} aria-busy={loading}>
          {loading ? "পাঠানো হচ্ছে..." : "রিসেট লিংক পাঠান"}
        </button>
      </form>
      <p className="auth-alt">
        পাসওয়ার্ড মনে আছে? <Link href="/auth/login">লগ ইন</Link>
      </p>
    </>
  );
}

export function ResetPasswordForm({ token, invalidReason }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!token) {
    return (
      <>
        <AuthAlert tone="error" title="রিসেট লিংক ব্যবহার করা যাবে না">
          {invalidReason === "expired" || invalidReason === "invalid"
            ? "রিসেট লিংকটি বৈধ নয় বা মেয়াদ শেষ হয়েছে। নতুন লিংক চান করুন।"
            : "রিসেট টোকেন পাওয়া যায়নি। নতুন লিংক চান করুন।"}
        </AuthAlert>
        <p className="auth-alt">
          <Link href="/auth/forgot-password">নতুন রিসেট লিংক চান</Link>
        </p>
      </>
    );
  }

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    const invalid = validatePassword(password);
    if (invalid) {
      setError(invalid);
      return;
    }
    if (password !== confirmPassword) {
      setError("দুটি পাসওয়ার্ড মিলছে না।");
      return;
    }

    setLoading(true);
    try {
      const { error: err } = await authClient.resetPassword({
        token,
        newPassword: password,
      });
      if (err) {
        const status = err.status ?? err.statusCode;
        setError(
          status === 429
            ? "অনেকবার চেষ্টা হয়েছে। এক মিনিট অপেক্ষা করে আবার চেষ্টা করুন।"
            : "পাসওয়ার্ড রিসেট করা যায়নি। লিংকের মেয়াদ শেষ হতে পারে — নতুন লিংক চান করুন।"
        );
        return;
      }
      setPassword("");
      setConfirmPassword("");
      router.push("/auth/login?reset=1");
      router.refresh();
    } catch {
      setError("সার্ভারে যোগাযোগ করা যাচ্ছে না। সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <ErrorBox>{error}</ErrorBox>
      <AuthAlert tone="success" title="লিংক যাচাই করা হয়েছে">
        নতুন পাসওয়ার্ড সেট করুন। এই লিংকটি একবারই ব্যবহার করা যাবে।
      </AuthAlert>
      <form onSubmit={submit}>
        <PasswordField
          id="reset-password"
          label="নতুন পাসওয়ার্ড"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="কমপক্ষে ৮ অক্ষর"
        />
        <PasswordField
          id="reset-confirm-password"
          label="পাসওয়ার্ড নিশ্চিত করুন"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="পাসওয়ার্ড আবার লিখুন"
        />
        <p className="hint" id="reset-password-hint">
          কমপক্ষে ৮ অক্ষর, একটি বড় হাতের অক্ষর (A-Z) এবং একটি সংখ্যা (0-9) আবশ্যক।
        </p>
        <button className="btn btn-primary btn-block" disabled={loading}>
          {loading ? "অপেক্ষা করুন..." : "নতুন পাসওয়ার্ড সেট করুন"}
        </button>
      </form>
      <p className="auth-alt">
        <Link href="/auth/login">লগ ইন পেজে ফিরে যান</Link>
      </p>
    </>
  );
}
