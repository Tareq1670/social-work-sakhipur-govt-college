"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { FaKey } from "react-icons/fa";
import { authClient } from "@/lib/auth-client";

// Mirrors Better Auth's minPasswordLength (8) plus the uppercase/digit rule
// used by the registration form.
const passwordValid = (value) =>
  value.length >= 8 && /[0-9]/.test(value) && /[A-Z]/.test(value);

// Better Auth validates on the server and answers in English. Translate the
// failures we expect so the Security tab never mixes languages.
const AUTH_MESSAGES_BN = [
  [
    /invalid password|incorrect (current )?password|current password is/i,
    "বর্তমান পাসওয়ার্ড সঠিক নয়।",
  ],
  [
    /password.{0,40}(8|character|length)|(8|character|length).{0,40}password/i,
    "নতুন পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে।",
  ],
  [
    /fetch|network|offline/i,
    "নেটওয়ার্ক সমস্যা হয়েছে। সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।",
  ],
];

const localizeError = (message) => {
  const text = String(message || "").trim();
  const fallback = "পাসওয়ার্ড পরিবর্তন করা যায়নি। আবার চেষ্টা করুন।";
  if (!text) return fallback;
  const hit = AUTH_MESSAGES_BN.find(([pattern]) => pattern.test(text));
  if (hit) return hit[1];
  // Unknown server text: keep Bengali copy on a Bengali page.
  return /^[A-Za-z]/.test(text) ? fallback : text;
};

export default function ChangePassword() {
  const [form, setForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [revokeOtherSessions, setRevokeOtherSessions] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const setField = (key) => (event) =>
    setForm((prev) => ({ ...prev, [key]: event.target.value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");

    if (!form.currentPassword) {
      setFormError("আপনার বর্তমান পাসওয়ার্ড লিখুন।");
      return;
    }
    if (!passwordValid(form.newPassword)) {
      setFormError(
        "নতুন পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে এবং এতে অন্তত একটি বড় হাতের অক্ষর ও একটি সংখ্যা থাকতে হবে।"
      );
      return;
    }
    if (form.newPassword !== form.confirmPassword) {
      setFormError("নতুন পাসওয়ার্ড দুটি মিলছে না।");
      return;
    }
    if (form.newPassword === form.currentPassword) {
      setFormError("নতুন পাসওয়ার্ড বর্তমান পাসওয়ার্ডের থেকে আলাদা হতে হবে।");
      return;
    }

    setSaving(true);
    try {
      const { error } = await authClient.changePassword({
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
        revokeOtherSessions,
      });
      if (error) {
        throw new Error(error.message || "");
      }
      setForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      setRevokeOtherSessions(false);
      toast.success("পাসওয়ার্ড সফলভাবে পরিবর্তন করা হয়েছে।");
    } catch (err) {
      const message = localizeError(err?.message);
      setFormError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="portal-form" onSubmit={handleSubmit} noValidate>
      <label>
        বর্তমান পাসওয়ার্ড
        <input
          type="password"
          autoComplete="current-password"
          value={form.currentPassword}
          onChange={setField("currentPassword")}
        />
      </label>

      <label>
        নতুন পাসওয়ার্ড
        <input
          type="password"
          autoComplete="new-password"
          value={form.newPassword}
          onChange={setField("newPassword")}
        />
      </label>

      <label>
        নতুন পাসওয়ার্ড নিশ্চিত করুন
        <input
          type="password"
          autoComplete="new-password"
          value={form.confirmPassword}
          onChange={setField("confirmPassword")}
        />
      </label>

      <label className="profile-checkbox">
        <input
          type="checkbox"
          checked={revokeOtherSessions}
          onChange={(event) => setRevokeOtherSessions(event.target.checked)}
        />
        <span>অন্য ডিভাইস থেকে লগ আউট করুন</span>
      </label>

      {formError && <p className="form-error">{formError}</p>}

      <div className="profile-form-actions">
        <button type="submit" className="solid-action" disabled={saving}>
          <FaKey aria-hidden="true" />{" "}
          {saving ? "আপডেট হচ্ছে…" : "পাসওয়ার্ড আপডেট করুন"}
        </button>
      </div>
    </form>
  );
}
