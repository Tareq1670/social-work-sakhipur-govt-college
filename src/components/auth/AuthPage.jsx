"use client";

import { Suspense, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  FaCheck,
  FaEnvelope,
  FaLock,
  FaUser,
  FaInfoCircle,
  FaUserGraduate,
  FaChalkboardTeacher,
  FaPhoneAlt,
  FaImage,
  FaCamera,
  FaEye,
  FaEyeSlash,
} from "react-icons/fa";
import { authClient } from "@/lib/auth-client";
import { imageUploader } from "@/lib/imageUploader";
import AppSelect from "@/components/shared/AppSelect";
import { YEARS, YEAR_LABELS_BN } from "@/utils/constants";
import { optimizedImageUrl } from "@/utils/image";
import { en } from "@/utils/digits";

const points = [
  "নোটিশ, ব্লগ, অ্যাসাইনমেন্ট সব এক জায়গায়",
  "নিরাপদ লগইন ও সেশন ম্যানেজমেন্ট",
  "২৪/৭ এক্সেস, যেকোনো ডিভাইস থেকে",
];

function RegisteredNotice({ visible }) {
  const params = useSearchParams();
  const registered = params.get("registered") === "1";
  const pendingApproval = params.get("pending") === "1";
  const reset = params.get("reset") === "1";
  if (!visible || (!registered && !reset)) return null;

  return (
    <div className="auth-success" role="status">
      <FaCheck />{" "}
      {reset
        ? "পাসওয়ার্ড রিসেট সম্পন্ন হয়েছে। নতুন পাসওয়ার্ড দিয়ে লগইন করুন।"
        : pendingApproval
          ? "রেজিস্ট্রেশন সম্পন্ন হয়েছে। বিভাগীয় কর্তৃপক্ষের অনুমোদনের পর আপনি লগইন করতে পারবেন।"
          : "রেজিস্ট্রেশন সম্পন্ন হয়েছে। এখন লগইন করুন।"}
    </div>
  );
}

export default function AuthPage({ mode = "login" }) {
  const router = useRouter();
  const [formMode, setFormMode] = useState(mode);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    year: "",
    studentId: "",
    designation: "",
    department: "",
    qualifications: "",
  });
  const [role, setRole] = useState("student");
  const [showPassword, setShowPassword] = useState(false);
  const [avatar, setAvatar] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const fileRef = useRef(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const isRegister = formMode === "register";
  const update = (key) => (e) =>
    setFormData((f) => ({ ...f, [key]: e.target.value }));

  const updatePhone = (e) => {
    const value = en(e.target.value).replace(/\D/g, "").slice(0, 11);
    setFormData((f) => ({ ...f, phone: value }));
  };

  const resolveDestination = (user) => {
    if (user?.isBlocked) return { blocked: true };
    if (user?.role === "teacher" && !user?.isApproved) return { pending: true };
    switch (user?.role) {
      case "teacher":
        return { path: "/dashboard/teacher" };
      case "moderator":
        return { path: "/dashboard/moderator" };
      case "admin":
        return { path: "/dashboard/admin" };
      default:
        return { path: "/" };
    }
  };

  const safeRedirect = (value) => {
    if (typeof value !== "string") return null;
    if (!value.startsWith("/") || value.startsWith("//")) return null;
    if (value.startsWith("/auth")) return null;
    return value;
  };

  const pickImage = () => fileRef.current?.click();

  const removeImage = () => {
    setAvatar("");
    setUploadError("");
    if (fileRef.current) fileRef.current.value = "";
  };

  const handleImage = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError("");
    setUploading(true);
    try {
      const data = await imageUploader(file);
      if (!data?.url) throw new Error("upload failed");
      setAvatar(data.url);
    } catch {
      setUploadError("ছবি আপলোড ব্যর্থ হয়েছে। আবার চেষ্টা করুন।");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");

    if (formMode === "register") {
      if (formData.password.length < 8) {
        setError("পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে।");
        return;
      }
      if (!/[A-Z]/.test(formData.password)) {
        setError("পাসওয়ার্ডে কমপক্ষে একটি বড় হাতের অক্ষর (A-Z) থাকতে হবে।");
        return;
      }
      if (!/\d/.test(formData.password)) {
        setError("পাসওয়ার্ডে কমপক্ষে একটি সংখ্যা (0-9) থাকতে হবে।");
        return;
      }
      if (!/^01[0-9]{9}$/.test(formData.phone.trim())) {
        setError("সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন (যেমন 01XXXXXXXXX)।");
        return;
      }

      const isTeacherRole = role === "teacher";
      if (isTeacherRole && !formData.designation.trim()) {
        setError("পদবি লিখুন।");
        return;
      }
      if (isTeacherRole && !formData.qualifications.trim()) {
        setError("শিক্ষাগত যোগ্যতা লিখুন।");
        return;
      }
      if (!isTeacherRole && !formData.year) {
        setError("বর্ষ নির্বাচন করুন।");
        return;
      }

      const payload = {
        name: formData.name,
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
        phone: formData.phone.trim(),
        avatar: avatar || undefined,
      };
      if (isTeacherRole) {
        payload.designation = formData.designation.trim();
        payload.department = "Social Work";
        payload.qualifications = formData.qualifications.trim();
      } else {
        payload.year = formData.year;
        if (formData.studentId.trim()) {
          payload.studentId = formData.studentId.trim();
        }
      }

      setLoading(true);
      let err = null;
      try {
        const result = await authClient.signUp.email(payload);
        err = result.error;
      } catch {
        err = { message: "সার্ভারের সাথে সংযোগ করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।" };
      } finally {
        setLoading(false);
      }
      if (err) {
        const status = err.status ?? err.statusCode;
        setError(
          status === 429
            ? "অনেকবার চেষ্টা করায় সাময়িকভাবে রেজিস্ট্রেশন বন্ধ হয়েছে। এক মিনিট পর আবার চেষ্টা করুন।"
            : err.code === "FAILED_TO_CREATE_USER"
              ? "এই তথ্য দিয়ে অ্যাকাউন্ট তৈরি করা যায়নি। অন্য ইমেইল ব্যবহার করে আবার চেষ্টা করুন অথবা কিছুক্ষণ পরে চেষ্টা করুন।"
              : err.message || "রেজিস্ট্রেশন ব্যর্থ হয়েছে।"
        );
        return;
      }

      if (isTeacherRole) {
        router.push("/auth/login?registered=1&pending=1");
      } else {
        const redirectTarget = safeRedirect(
          new URLSearchParams(window.location.search).get("redirect")
        );
        const base = "/auth/login?registered=1";
        router.push(redirectTarget ? `${base}&redirect=${encodeURIComponent(redirectTarget)}` : base);
      }
      return;
    }

    setLoading(true);
    let data;
    try {
      const result = await authClient.signIn.email({
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
      });
      if (result.error) {
        const status = result.error.status ?? result.error.statusCode;
        setError(status === 429
          ? "অনেকবার চেষ্টা হয়েছে। এক মিনিট অপেক্ষা করে আবার চেষ্টা করুন।"
          : result.error.message || "ইমেইল বা পাসওয়ার্ড সঠিক নয়।");
        return;
      }
      data = result.data;
    } catch {
      setError("লগইন সার্ভারে যোগাযোগ করা যাচ্ছে না। সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।");
      return;
    } finally {
      setLoading(false);
    }

    const user =
      data?.user ?? (await authClient.getSession())?.data?.user ?? null;
    const dest = resolveDestination(user);

    if (dest.blocked) {
      await authClient.signOut();
      setError(
        "আপনার অ্যাকাউন্ট ব্লক করা হয়েছে। বিভাগীয় অফিসে যোগাযোগ করুন।"
      );
      return;
    }
    if (dest.pending) {
      setError(
        "আপনার টিচার রোলের রেজিস্ট্রেশন যাচাই করা হচ্ছে। অনুমোদনের পর ড্যাশবোর্ডে প্রবেশ করতে পারবেন।"
      );
      return;
    }

    const redirectTarget = safeRedirect(
      new URLSearchParams(window.location.search).get("redirect")
    );
    router.push(redirectTarget || dest.path);
    router.refresh();
  };

  return (
    <div className="auth-page">
      <aside className="auth-left">
        <Link href="/" className="auth-brand">
          <span className="brand-icon">
            <Image
              src="/Images/main-logo.jpg"
              alt="সখিপুর সরকারি কলেজের প্রতীক"
              width={46}
              height={46}
              sizes="46px"
              loading="eager"
            />
          </span>
          <b>সখিপুর সরকারি কলেজ</b>
        </Link>

        <motion.div
          className="auth-hero"
          initial={{ opacity: 0, x: -18 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        >
          <h2>
            সমাজকর্ম বিভাগের
            <br />
            ডিজিটাল পোর্টালে
            <br />
            স্বাগতম
          </h2>
          <p>
            নোটিশ থেকে রুটিন, ব্লগ থেকে অ্যাসাইনমেন্ট — শিক্ষক ও শিক্ষার্থীদের
            জন্য সব তথ্য এক প্ল্যাটফর্মে।
          </p>
          <ul className="auth-points">
            {points.map((p, i) => (
              <motion.li
                key={p}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.45, delay: 0.15 + i * 0.08, ease: [0.22, 1, 0.36, 1] }}
              >
                <span className="tick">
                  <FaCheck />
                </span>
                {p}
              </motion.li>
            ))}
          </ul>
        </motion.div>

        <p className="auth-foot">© ২০২৬ — জ্ঞান, দক্ষতা ও মানবিক মূল্যবোধ</p>
      </aside>

      <section className="auth-right">
        <motion.div
          className={`auth-box${isRegister ? " wide" : ""}`}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="auth-box-head">
            <h3>{isRegister ? "রেজিস্ট্রেশন" : "লগ ইন"}</h3>
            <p>
              {isRegister
                ? "নতুন অ্যাকাউন্ট তৈরি করতে নিচের ফরমটি পূরণ করুন"
                : "আপনার অ্যাকাউন্টে প্রবেশ করতে তথ্য দিন"}
            </p>
          </div>

          <div className="auth-switch" role="group" aria-label="লগ ইন বা রেজিস্ট্রেশন">
            <button
              type="button"
              className={!isRegister ? "active" : ""}
              aria-pressed={!isRegister}
              onClick={() => {
                setFormMode("login");
                setError("");
              }}
            >
              লগ ইন
            </button>
            <button
              type="button"
              className={isRegister ? "active" : ""}
              aria-pressed={isRegister}
              onClick={() => {
                setFormMode("register");
                setError("");
              }}
            >
              রেজিস্ট্রেশন
            </button>
          </div>

          <Suspense fallback={null}>
            <RegisteredNotice visible={!isRegister} />
          </Suspense>

          {error && (
            <div className="auth-error" role="alert">
              <FaInfoCircle /> {error}
            </div>
          )}

          <form onSubmit={submit}>
            {isRegister && (
              <div className="auth-photo">
                <button
                  type="button"
                  className="auth-photo-circle"
                  onClick={pickImage}
                  disabled={uploading}
                  aria-label="প্রোফাইল ছবি নির্বাচন করুন"
                >
                  <span className={avatar ? "auth-photo-img has-image" : "auth-photo-img"}>
                    {avatar ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={avatar} alt="প্রোফাইল ছবি" />
                    ) : (
                      <FaImage />
                    )}
                  </span>
                  <span className="auth-photo-badge">
                    <FaCamera size={11} />
                  </span>
                </button>
                <div className="auth-photo-meta">
                  <button
                    type="button"
                    className="auth-photo-btn"
                    onClick={pickImage}
                    disabled={uploading}
                  >
                    {uploading
                      ? "আপলোড হচ্ছে..."
                      : avatar
                        ? "ছবি পরিবর্তন করুন"
                        : "প্রোফাইল ছবি যোগ করুন"}
                  </button>
                  {avatar ? (
                    <button
                      type="button"
                      className="auth-photo-clear"
                      onClick={removeImage}
                      disabled={uploading}
                    >
                      মুছুন
                    </button>
                  ) : (
                    <span className="auth-photo-note">ঐচ্ছিক • JPG অথবা PNG</span>
                  )}
                  {uploadError && <span className="auth-upload-error">{uploadError}</span>}
                </div>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={handleImage}
                />
              </div>
            )}

            {isRegister && (
              <div className="auth-form-row">
                <div className="auth-field">
                  <label htmlFor="auth-name">
                    <FaUser /> পূর্ণ নাম <span className="req" aria-hidden="true">*</span>
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    required
                    placeholder="আপনার নাম লিখুন"
                    value={formData.name}
                    onChange={update("name")}
                  />
                </div>
                <div className="auth-field">
                  <label htmlFor="auth-phone">
                    <FaPhoneAlt /> মোবাইল নম্বর <span className="req" aria-hidden="true">*</span>
                  </label>
                  <input
                    id="auth-phone"
                    type="tel"
                    required
                    inputMode="tel"
                    maxLength={11}
                    placeholder="01XXXXXXXXX"
                    value={formData.phone}
                    onChange={updatePhone}
                  />
                </div>
              </div>
            )}

            <div className="auth-field">
              <label htmlFor="auth-email">
                <FaEnvelope /> ইমেইল ঠিকানা <span className="req" aria-hidden="true">*</span>
              </label>
              <input
                id="auth-email"
                type="email"
                required
                placeholder="example@test.dev"
                value={formData.email}
                onChange={update("email")}
              />
            </div>

            <div className="auth-field">
              <label htmlFor="auth-password">
                <FaLock /> পাসওয়ার্ড <span className="req" aria-hidden="true">*</span>
              </label>
              <div className="auth-password-wrap">
                <input
                  id="auth-password"
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="কমপক্ষে ৮ অক্ষর"
                  value={formData.password}
                  onChange={update("password")}
                  aria-describedby={isRegister ? "auth-password-hint" : undefined}
                />
                <button
                  type="button"
                  className="auth-password-toggle"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "পাসওয়ার্ড লুকান" : "পাসওয়ার্ড দেখান"}
                  aria-pressed={showPassword}
                  title={showPassword ? "লুকান" : "দেখান"}
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
              {isRegister ? (
                <p className="hint" id="auth-password-hint">
                  বড় হাতের অক্ষর (A-Z) এবং একটি সংখ্যা (0-9) থাকা আবশ্যক।
                </p>
              ) : (
                <p className="auth-forgot-link">
                  <Link href="/auth/forgot-password">পাসওয়ার্ড রিসেট করুন</Link>
                </p>
              )}
            </div>

            {isRegister && (
              <div className="auth-field">
                <label id="auth-role-label">আপনি কে?</label>
                <div
                  className="auth-switch"
                  role="radiogroup"
                  aria-labelledby="auth-role-label"
                >
                  <button
                    type="button"
                    role="radio"
                    aria-checked={role === "student"}
                    className={role === "student" ? "active" : ""}
                    onClick={() => setRole("student")}
                  >
                    <FaUserGraduate /> ছাত্র / ছাত্রী
                  </button>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={role === "teacher"}
                    className={role === "teacher" ? "active" : ""}
                    onClick={() => setRole("teacher")}
                  >
                    <FaChalkboardTeacher /> শিক্ষক / শিক্ষিকা
                  </button>
                </div>
                <p className="hint">ভূমিকা ও অনুমোদন বিভাগীয় কর্তৃপক্ষ যাচাই করবে।</p>
              </div>
            )}

            {isRegister && role === "student" && (
              <div className="auth-form-row">
                <div className="auth-field">
                  <label id="auth-year-label">
                    বর্ষ <span className="req" aria-hidden="true">*</span>
                  </label>
                  <AppSelect
                    ariaLabel="বর্ষ"
                    value={formData.year}
                    onChange={(key) =>
                      setFormData((f) => ({ ...f, year: key ?? "" }))
                    }
                    items={YEARS.map((y) => ({
                      value: y,
                      label: YEAR_LABELS_BN[y] ?? y,
                    }))}
                  />
                </div>
                <div className="auth-field">
                  <label htmlFor="auth-studentId">শিক্ষার্থী আইডি</label>
                  <input
                    id="auth-studentId"
                    type="text"
                    placeholder="যেমন: SW-2024-001 (ঐচ্ছিক)"
                    value={formData.studentId}
                    onChange={update("studentId")}
                  />
                </div>
              </div>
            )}

            {isRegister && role === "teacher" && (
              <>
                <div className="auth-form-row">
                  <div className="auth-field">
                    <label htmlFor="auth-designation">
                      পদবি <span className="req" aria-hidden="true">*</span>
                    </label>
                    <input
                      id="auth-designation"
                      type="text"
                      required
                      placeholder="যেমন: প্রভাষক"
                      value={formData.designation}
                      onChange={update("designation")}
                    />
                  </div>
                  <div className="auth-field">
                    <label htmlFor="auth-department">
                      বিভাগ <span className="req" aria-hidden="true">*</span>
                    </label>
                    <input
                      id="auth-department"
                      type="text"
                      value="সমাজকর্ম বিভাগ"
                      readOnly
                      aria-readonly="true"
                    />
                  </div>
                </div>
                <div className="auth-field">
                  <label htmlFor="auth-qualifications">
                    শিক্ষাগত যোগ্যতা <span className="req" aria-hidden="true">*</span>
                  </label>
                  <input
                    id="auth-qualifications"
                    type="text"
                    required
                    placeholder="যেমন: MSS in Social Work"
                    value={formData.qualifications}
                    onChange={update("qualifications")}
                  />
                </div>
              </>
            )}

            <button className="btn btn-primary btn-block" disabled={loading}>
              {loading
                ? "অপেক্ষা করুন..."
                : isRegister
                  ? "অ্যাকাউন্ট তৈরি করুন"
                  : "লগ ইন"}
            </button>
          </form>

          <p className="auth-alt">
            {isRegister ? (
              <>
                ইতিমধ্যে অ্যাকাউন্ট আছে? <Link href="/auth/login">লগ ইন</Link>
              </>
            ) : (
              <>
                কোন অ্যাকাউন্ট নেই? <Link href="/auth/register">রেজিস্ট্রেশন</Link>
              </>
            )}
          </p>
        </motion.div>
      </section>
    </div>
  );
}
