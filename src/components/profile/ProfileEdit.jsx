"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import {
  FaBookOpen,
  FaBuilding,
  FaCalendarAlt,
  FaCalendarCheck,
  FaChalkboardTeacher,
  FaCamera,
  FaCog,
  FaEnvelope,
  FaIdBadge,
  FaKey,
  FaInfoCircle,
  FaLock,
  FaSave,
  FaSpinner,
  FaTags,
  FaTimes,
  FaUser,
  FaUserEdit,
  FaUserGraduate,
  FaUserShield,
} from "react-icons/fa";
import AppSelect from "@/components/shared/AppSelect";
import AvatarUpload from "@/components/profile/AvatarUpload";
import ChangePassword from "@/components/profile/ChangePassword";
import SecuritySessions from "@/components/profile/SecuritySessions";
import { apiFetchAuthed } from "@/utils/api";
import { authClient } from "@/lib/auth-client";
import { ROLE_LABELS_BN, YEARS, YEAR_LABELS_BN } from "@/utils/constants";
import {
  hasStudentStatus,
  showsProfessionalInfo,
  showsStudentInfo,
} from "@/utils/profile";
import UserAvatar from "@/components/shared/UserAvatar";
import { bn } from "@/utils/digits";

// Accepts the two spellings people actually type: 01XXXXXXXXX and
// +8801XXXXXXXXX (a bare 8801… prefix is tolerated too).
const BD_PHONE_PATTERN = /^(?:\+?880)?01[3-9]\d{8}$/;

// PRD: the short bio is capped at 250 characters with a live counter.
const BIO_MAX_LENGTH = 250;

const TABS = [
  { id: "personal", label: "ব্যক্তিগত তথ্য", icon: FaUser },
  { id: "security", label: "নিরাপত্তা", icon: FaLock },
  { id: "settings", label: "সেটিংস", icon: FaCog },
];

const TAB_IDS = TABS.map((tab) => tab.id);

const valueOrDash = (value) => {
  if (value === null || value === undefined) return "—";
  const text = String(value).trim();
  return text || "—";
};

const hasValue = (value) =>
  value !== null && value !== undefined && String(value).trim() !== "";

// Free-text subject list -> clean, de-duplicated array. Tolerates commas,
// semicolons and newlines so pasted lists land correctly.
const parseSubjects = (text) =>
  Array.from(
    new Set(
      String(text ?? "")
        .split(/[,;\n]/)
        .map((item) => item.trim())
        .filter(Boolean)
    )
  );

// Better Auth validates on the server and answers in English (Mongo's
// duplicate-key text included). Translate the failures we expect so the
// Bengali page never mixes languages.
const localizeUpdateError = (message) => {
  const text = String(message || "");
  if (/(duplicate|unique|E11000)/i.test(text)) {
    if (/student\s*id/i.test(text))
      return "এই শিক্ষার্থী আইডিটি আগে থেকেই ব্যবহৃত হয়েছে।";
    if (/phone/i.test(text))
      return "এই মোবাইল নম্বরটি আগে থেকেই ব্যবহৃত হয়েছে।";
  }
  if (/not allowed to be set/i.test(text))
    return "এই তথ্য পরিবর্তন করা যাবে না — অ্যাডমিনের সাথে যোগাযোগ করুন।";
  if (!text || /^[A-Za-z]/.test(text))
    return "প্রোফাইল পরিবর্তন করা যায়নি। আবার চেষ্টা করুন।";
  return text;
};

// The helper note under the locked card (and on the settings tab): what the
// user may not change from this screen.
const lockedNote = (showProfessionalInfo) =>
  showProfessionalInfo
    ? "ইমেইল, শিক্ষক আইডি ও বিভাগ সরাসরি পরিবর্তন করা যায় না — হালনাগাদের জন্য অ্যাডমিনের সাথে যোগাযোগ করুন।"
    : "ইমেইল ও বিভাগ সরাসরি পরিবর্তন করা যায় না — হালনাগাদের জন্য অ্যাডমিনের সাথে যোগাযোগ করুন।";

async function fetchProfile() {
  const res = await apiFetchAuthed("/api/users/profile");
  if (!res?.success) throw new Error(res?.message || "প্রোফাইল লোড করা যায়নি।");
  return res.data;
}

// One locked row: a muted, disabled input with a lock icon on its label —
// unmistakably read-only, and keyboard/screen-reader friendly.
function LockedField({ label, value, type = "text" }) {
  return (
    <div className="profile-locked-field">
      <span className="profile-locked-label">
        <FaLock aria-hidden="true" /> {label}
      </span>
      <input type={type} value={value ?? ""} disabled readOnly />
    </div>
  );
}

function PersonalDetailsForm({ user }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  // Year is required only of full students; a moderator who merely carries
  // student status may save without it. Admins never see these fields at all.
  const isStudent = user.role === "student";
  const isModerator = user.role === "moderator";
  const showProfessionalInfo = showsProfessionalInfo(user);

  const defaults = useMemo(
    () => ({
      name: user.name ?? "",
      phone: user.phone ?? "",
      bio: user.bio ?? "",
      address: user.address ?? "",
      // Student fields
      year: user.year ?? "",
      semester: user.semester ?? "",
      studentId: user.studentId ?? "",
      // Teacher/staff fields
      designation: user.designation ?? "",
      qualifications: user.qualifications ?? "",
      expertise: user.expertise ?? "",
      subjects: Array.isArray(user.subjects) ? user.subjects.join(", ") : "",
      // Moderators only: seeded from the stored answer, else from whichever
      // academic fields survived a promotion. Drives the block below live.
      alsoStudent: hasStudentStatus(user),
    }),
    [user]
  );

  // Role-aware schema: the same rules the old hand-rolled submit checked,
  // now enforced by react-hook-form + zod on every keystroke after the first
  // failed submit (reValidateMode: "onChange").
  const schema = useMemo(
    () =>
      z
        .object({
          name: z
            .string()
            .min(1, "অনুগ্রহ করে আপনার পূর্ণ নাম লিখুন।")
            .max(80, "নাম সর্বোচ্চ ৮০ অক্ষরের হতে পারে।"),
          phone: z
            .string()
            .trim()
            .min(1, "মোবাইল নম্বর দিন।")
            .max(20, "মোবাইল নম্বর সর্বোচ্চ ২০ অক্ষরের হতে পারে।"),
          bio: z.string().max(BIO_MAX_LENGTH, "সংক্ষিপ্ত পরিচয় সর্বোচ্চ ২৫০ অক্ষরের হতে পারে।"),
          address: z.string().max(300, "ঠিকানা সর্বোচ্চ ৩০০ অক্ষরের হতে পারে।"),
          year: z.string(),
          semester: z.string().max(40, "সেমিস্টার সর্বোচ্চ ৪০ অক্ষরের হতে পারে।"),
          studentId: z.string().max(40, "শিক্ষার্থী আইডি সর্বোচ্চ ৪০ অক্ষরের হতে পারে।"),
          designation: z.string().max(80, "পদবি সর্বোচ্চ ৮০ অক্ষরের হতে পারে।"),
          qualifications: z.string().max(160, "শিক্ষাগত যোগ্যতা সর্বোচ্চ ১৬০ অক্ষরের হতে পারে।"),
          expertise: z.string().max(160, "দক্ষতা সর্বোচ্চ ১৬০ অক্ষরের হতে পারে।"),
          subjects: z.string().max(300, "পাঠদানকারী বিষয় সর্বোচ্চ ৩০০ অক্ষরের হতে পারে।"),
          alsoStudent: z.boolean(),
        })
        .superRefine((values, ctx) => {
          if (isStudent && !values.year) {
            ctx.addIssue({
              code: "custom",
              path: ["year"],
              message: "অনুগ্রহ করে আপনার বর্ষ নির্বাচন করুন।",
            });
          }
          const phone = values.phone.trim();
          if (phone && !BD_PHONE_PATTERN.test(phone)) {
            ctx.addIssue({
              code: "custom",
              path: ["phone"],
              message:
                "সঠিক মোবাইল নম্বর লিখুন — যেমন 01712345678 বা +8801712345678।",
            });
          }
        }),
    [isStudent]
  );

  const {
    register,
    handleSubmit,
    reset,
    control,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: defaults,
  });

  const [avatar, setAvatar] = useState(user.avatar ?? "");
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [formError, setFormError] = useState("");

  const bioValue = useWatch({ control, name: "bio" }) ?? "";
  const alsoStudentValue = useWatch({ control, name: "alsoStudent" });

  // A moderator's answer is live form state, so the academic block appears
  // and disappears as the toggle is flipped; every other role uses the stored
  // value. Teachers get the professional block, admins and non-student
  // moderators get neither.
  const showStudentInfo = isModerator
    ? Boolean(alsoStudentValue)
    : showsStudentInfo(user);

  const onSubmit = async (values) => {
    if (avatarUploading) {
      toast.error("ছবি আপলোড শেষ হওয়ার পরে সংরক্ষণ করুন।");
      return;
    }
    setFormError("");

    const phone = values.phone.trim();
    const payload = {
      name: values.name.trim(),
      avatar: avatar.trim(),
      bio: values.bio.trim(),
      address: values.address.trim(),
      phone,
    };

    // The moderator's own answer is persisted so the view screen agrees with
    // what was chosen here.
    if (isModerator) payload.alsoStudent = Boolean(values.alsoStudent);

    if (showStudentInfo) {
      payload.year = values.year || null;
      payload.semester = values.semester.trim();
      const studentId = values.studentId.trim();
      payload.studentId = studentId || null;
    } else if (showProfessionalInfo) {
      payload.designation = values.designation.trim();
      payload.qualifications = values.qualifications.trim();
      payload.expertise = values.expertise.trim();
      payload.subjects = parseSubjects(values.subjects);
    }
    // Admins and moderators without student status send nothing extra: the
    // professional fields don't apply to them, and blank values would only
    // clobber any data already on the account.

    try {
      const { error: updateError } = await authClient.updateUser(payload);
      if (updateError) {
        throw new Error(updateError.message || "প্রোফাইল পরিবর্তন করা যায়নি।");
      }
      // Reflect the change immediately (name included) instead of waiting for
      // the refetch, so the profile view and header never flash stale values.
      // Better Auth's `/update-user` also refreshes the session cookie and
      // broadcasts a session update, which repaints the header's useSession().
      queryClient.setQueryData(["profile"], (prev) =>
        prev ? { ...prev, ...payload } : prev
      );
      await queryClient.invalidateQueries({ queryKey: ["profile"] });
      toast.success("প্রোফাইল পরিবর্তন করা হয়েছে।");
      router.push("/profile");
    } catch (err) {
      const friendly = localizeUpdateError(err?.message);
      setFormError(friendly);
      toast.error(friendly);
    }
  };

  const handleCancel = () => {
    // Revert unsaved edits (form + avatar), then head back to the profile.
    reset(defaults);
    setAvatar(user.avatar ?? "");
    setFormError("");
    router.push("/profile");
  };

  return (
    <form
      className="portal-form profile-form"
      onSubmit={handleSubmit(onSubmit)}
      noValidate
    >
      <div className="profile-edit-bento">
        {/* Left rail: the avatar card and the locked-facts card. */}
        <div className="profile-edit-side">
          <section className="profile-form-section">
            <h3 className="profile-form-section-title">
              <FaCamera aria-hidden="true" /> প্রোফাইল ছবি
            </h3>
            <AvatarUpload
              value={avatar}
              onChange={setAvatar}
              name={user.name}
              disabled={isSubmitting}
              onUploadingChange={setAvatarUploading}
            />
          </section>

          <section className="profile-form-section profile-form-locked">
            <h3 className="profile-form-section-title">
              <FaLock aria-hidden="true" /> পরিবর্তনযোগ্য নয়
            </h3>

            <div className="profile-locked-grid">
              <LockedField label="ইমেইল" value={user.email} type="email" />
              {!showStudentInfo &&
                showProfessionalInfo &&
                hasValue(user.teacherId) && (
                  <LockedField label="শিক্ষক আইডি" value={user.teacherId} />
                )}
              <LockedField label="বিভাগ" value={user.department || "Social Work"} />
            </div>

            <p className="profile-edit-note">
              <FaInfoCircle aria-hidden="true" />{" "}
              {lockedNote(showProfessionalInfo)}
            </p>
          </section>
        </div>

        {/* Main column: everything the user may edit. */}
        <div className="profile-edit-main">
          <section className="profile-form-section">
            <h3 className="profile-form-section-title">
              <FaEnvelope aria-hidden="true" /> যোগাযোগ ও পরিচিতি
            </h3>

            <div className="profile-form-grid">
              <label>
                পূর্ণ নাম
                <input
                  type="text"
                  autoComplete="name"
                  maxLength={80}
                  placeholder="আপনার পূর্ণ নাম লিখুন"
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? "pe-name-error" : undefined}
                  {...register("name")}
                />
                {errors.name && (
                  <span id="pe-name-error" className="profile-field-error">
                    {errors.name.message}
                  </span>
                )}
              </label>

              <label>
                <span className="profile-label-text">
                  মোবাইল নম্বর{" "}
                  <span className="profile-required" aria-hidden="true">*</span>
                </span>
                <input
                  type="tel"
                  autoComplete="tel"
                  inputMode="tel"
                  maxLength={20}
                  placeholder="+8801XXXXXXXXX"
                  aria-required="true"
                  aria-invalid={Boolean(errors.phone)}
                  aria-describedby={errors.phone ? "pe-phone-error" : undefined}
                  {...register("phone")}
                />
                {errors.phone && (
                  <span id="pe-phone-error" className="profile-field-error">
                    {errors.phone.message}
                  </span>
                )}
              </label>
            </div>

            <label>
              <span className="profile-field-head">
                সংক্ষিপ্ত পরিচয়
                <span
                  className={`profile-bio-count${
                    bioValue.length > BIO_MAX_LENGTH ? " is-over" : ""
                  }`}
                >
                  {bn(bioValue.length)}/{bn(BIO_MAX_LENGTH)}
                </span>
              </span>
              <textarea
                rows={4}
                maxLength={BIO_MAX_LENGTH}
                placeholder="নিজের সম্পর্কে সংক্ষেপে কী লিখতে চান?"
                aria-invalid={Boolean(errors.bio)}
                aria-describedby={errors.bio ? "pe-bio-error" : undefined}
                {...register("bio")}
              />
              {errors.bio && (
                <span id="pe-bio-error" className="profile-field-error">{errors.bio.message}</span>
              )}
            </label>

            <label>
              ঠিকানা
              <textarea
                rows={3}
                maxLength={300}
                placeholder="আপনার বর্তমান ঠিকানা"
                aria-invalid={Boolean(errors.address)}
                aria-describedby={errors.address ? "pe-address-error" : undefined}
                {...register("address")}
              />
              {errors.address && (
                <span id="pe-address-error" className="profile-field-error">
                  {errors.address.message}
                </span>
              )}
            </label>
          </section>

          {isModerator && (
            <section className="profile-form-section">
              <h3 className="profile-form-section-title">
                <FaUserShield aria-hidden="true" /> শিক্ষার্থী অবস্থা
              </h3>

              <label className="profile-checkbox">
                <input type="checkbox" {...register("alsoStudent")} />
                <span>আমি একইসাথে শিক্ষার্থী</span>
              </label>

              <span className="profile-form-hint">
                বিভাগে শিক্ষার্থী হিসেবেও নথিভুক্ত থাকলে টিক দিন — তখন একাডেমিক তথ্য
                (বর্ষ, সেমিস্টার ও শিক্ষার্থী আইডি) দেখানো হবে। না থাকলে কোনো
                পেশাগত তথ্য দিতে হবে না।
              </span>
            </section>
          )}

          {showStudentInfo ? (
            <section className="profile-form-section">
              <h3 className="profile-form-section-title">
                <FaUserGraduate aria-hidden="true" /> একাডেমিক তথ্য
              </h3>

              <div className="profile-form-grid">
                <div className="field">
                  <span className="field-label">বর্ষ</span>
                  <Controller
                    name="year"
                    control={control}
                    render={({ field }) => (
                      <AppSelect
                        ariaLabel="বর্ষ"
                        placeholder="বর্ষ নির্বাচন করুন"
                        value={field.value}
                        onChange={(key) => field.onChange(key ?? "")}
                        items={YEARS.map((year) => ({
                          value: year,
                          label: YEAR_LABELS_BN[year] ?? year,
                        }))}
                      />
                    )}
                  />
                  {errors.year && (
                    <span className="profile-field-error">
                      {errors.year.message}
                    </span>
                  )}
                </div>

                <label>
                  সেমিস্টার
                  <input
                    type="text"
                    maxLength={40}
                    placeholder="যেমন: ১ম সেমিস্টার, ২য় সেমিস্টার"
                    aria-invalid={Boolean(errors.semester)}
                    aria-describedby={errors.semester ? "pe-semester-error" : undefined}
                    {...register("semester")}
                  />
                  {errors.semester && (
                    <span id="pe-semester-error" className="profile-field-error">
                      {errors.semester.message}
                    </span>
                  )}
                </label>

                <label>
                  শিক্ষার্থী আইডি
                  <input
                    type="text"
                    maxLength={40}
                    placeholder="যেমন: SW-2024-001 (ঐচ্ছিক)"
                    aria-invalid={Boolean(errors.studentId)}
                    aria-describedby={
                      errors.studentId ? "pe-studentId-error pe-studentId-hint" : "pe-studentId-hint"
                    }
                    {...register("studentId")}
                  />
                  {errors.studentId && (
                    <span id="pe-studentId-error" className="profile-field-error">
                      {errors.studentId.message}
                    </span>
                  )}
                  <span id="pe-studentId-hint" className="profile-form-hint">
                    প্রতিষ্ঠান প্রদত্ত আইডি — একই আইডি অন্য কারও হতে পারে না।
                  </span>
                </label>
              </div>
            </section>
          ) : showProfessionalInfo ? (
            <section className="profile-form-section">
              <h3 className="profile-form-section-title">
                <FaChalkboardTeacher aria-hidden="true" /> পেশাগত তথ্য
              </h3>

              <div className="profile-form-grid">
                <label>
                  পদবি
                  <input
                    type="text"
                    maxLength={80}
                    placeholder="যেমন: সহকারী অধ্যাপক"
                    aria-invalid={Boolean(errors.designation)}
                    aria-describedby={errors.designation ? "pe-designation-error" : undefined}
                    {...register("designation")}
                  />
                  {errors.designation && (
                    <span id="pe-designation-error" className="profile-field-error">
                      {errors.designation.message}
                    </span>
                  )}
                </label>

                <label>
                  দক্ষতা
                  <input
                    type="text"
                    maxLength={160}
                    placeholder="যেমন: সমাজকর্ম গবেষণা, ক্ষেত্রকর্ম"
                    aria-invalid={Boolean(errors.expertise)}
                    aria-describedby={errors.expertise ? "pe-expertise-error" : undefined}
                    {...register("expertise")}
                  />
                  {errors.expertise && (
                    <span id="pe-expertise-error" className="profile-field-error">
                      {errors.expertise.message}
                    </span>
                  )}
                </label>

                <label>
                  শিক্ষাগত যোগ্যতা
                  <input
                    type="text"
                    maxLength={160}
                    placeholder="যেমন: এমএসএস, এমএসডব্লিউ"
                    aria-invalid={Boolean(errors.qualifications)}
                    aria-describedby={errors.qualifications ? "pe-qualifications-error" : undefined}
                    {...register("qualifications")}
                  />
                  {errors.qualifications && (
                    <span id="pe-qualifications-error" className="profile-field-error">
                      {errors.qualifications.message}
                    </span>
                  )}
                </label>
              </div>

              <label>
                পাঠদানকারী বিষয়
                <input
                  type="text"
                  maxLength={300}
                  placeholder="যেমন: সমাজকর্ম গবেষণা, ক্ষেত্রকর্ম, উন্নয়ন সমাজকর্ম"
                  aria-invalid={Boolean(errors.subjects)}
                  aria-describedby={
                    errors.subjects ? "pe-subjects-error pe-subjects-hint" : "pe-subjects-hint"
                  }
                  {...register("subjects")}
                />
                {errors.subjects && (
                  <span id="pe-subjects-error" className="profile-field-error">
                    {errors.subjects.message}
                  </span>
                )}
                <span id="pe-subjects-hint" className="profile-form-hint">
                  একাধিক বিষয় হলে কমা দিয়ে আলাদা করুন — প্রোফাইলে বিষয়গুলো আলাদা
                  ট্যাগ হিসেবে দেখানো হবে।
                </span>
              </label>
            </section>
          ) : null}

          {formError && (
            <p className="form-error" role="alert">
              {formError}
            </p>
          )}

          <div className="profile-form-actions">
            <button
              type="submit"
              className="solid-action"
              disabled={isSubmitting || avatarUploading}
            >
              {isSubmitting ? (
                <>
                  <FaSpinner className="profile-btn-spin" aria-hidden="true" />{" "}
                  সংরক্ষণ হচ্ছে…
                </>
              ) : (
                <>
                  <FaSave aria-hidden="true" /> পরিবর্তন সংরক্ষণ
                </>
              )}
            </button>
            <button
              type="button"
              className="btn btn-outline"
              onClick={handleCancel}
              disabled={isSubmitting}
            >
              <FaTimes aria-hidden="true" /> বাতিল করুন
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}

function ProfileSettings({ user }) {
  const [activeTab, setActiveTab] = useState("personal");
  const showStudentInfo = showsStudentInfo(user);
  const showProfessionalInfo = showsProfessionalInfo(user);

  const status = user.isBlocked
    ? { label: "ব্লকড", cls: "badge-red" }
    : user.isApproved === false
      ? { label: "অনুমোদনের অপেক্ষায়", cls: "badge-gold" }
      : { label: "সক্রিয়", cls: "badge-green" };

  const joinedLabel = (() => {
    if (!user.createdAt) return "";
    const joined = new Date(user.createdAt);
    if (Number.isNaN(joined.getTime())) return "";
    return joined.toLocaleDateString("bn-BD", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  })();

  const settingsRows = [
    { icon: FaEnvelope, label: "ইমেইল", value: user.email },
    showStudentInfo
      ? { icon: FaIdBadge, label: "শিক্ষার্থী আইডি", value: user.studentId }
      : { icon: FaIdBadge, label: "শিক্ষক আইডি", value: user.teacherId },
    ...(showStudentInfo
      ? [
          {
            icon: FaCalendarAlt,
            label: "বর্ষ",
            value: YEAR_LABELS_BN[user.year] ?? user.year,
          },
          {
            icon: FaCalendarAlt,
            label: "সেমিস্টার",
            value: user.semester,
          },
        ]
      : showProfessionalInfo
        ? [
            { icon: FaTags, label: "দক্ষতা", value: user.expertise },
            { icon: FaBookOpen, label: "শিক্ষাগত যোগ্যতা", value: user.qualifications },
            {
              icon: FaTags,
              label: "পাঠদানকারী বিষয়",
              value: Array.isArray(user.subjects) && user.subjects.length > 0
                ? user.subjects.join(", ")
                : "",
            },
          ]
        : []),
    { icon: FaBuilding, label: "বিভাগ", value: user.department },
    { icon: FaCalendarCheck, label: "যোগদানের তারিখ", value: joinedLabel },
  ];

  const handleTabKeyDown = (event) => {
    const index = TAB_IDS.indexOf(activeTab);
    let nextIndex = null;
    if (event.key === "ArrowRight") nextIndex = (index + 1) % TAB_IDS.length;
    else if (event.key === "ArrowLeft")
      nextIndex = (index - 1 + TAB_IDS.length) % TAB_IDS.length;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = TAB_IDS.length - 1;
    if (nextIndex === null) return;
    event.preventDefault();
    const nextId = TAB_IDS[nextIndex];
    setActiveTab(nextId);
    document.getElementById(`profile-tab-${nextId}`)?.focus();
  };

  return (
    <section className="profile-panel profile-settings">
      <div className="profile-tabs" role="tablist" aria-label="সেটিংস বিভাগ">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            role="tab"
            id={`profile-tab-${id}`}
            className="profile-tab"
            aria-selected={activeTab === id}
            aria-controls={`profile-panel-${id}`}
            tabIndex={activeTab === id ? 0 : -1}
            onClick={() => setActiveTab(id)}
            onKeyDown={handleTabKeyDown}
          >
            <Icon aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>

      <div
        className="profile-tab-panel"
        role="tabpanel"
        id="profile-panel-personal"
        aria-labelledby="profile-tab-personal"
        hidden={activeTab !== "personal"}
      >
        <h2 className="profile-tab-title">
          <FaUserEdit aria-hidden="true" /> ব্যক্তিগত তথ্য সম্পাদনা
        </h2>
        <p className="profile-tab-desc">
          {showStudentInfo
            ? "প্রোফাইল ছবি, যোগাযোগ ও একাডেমিক তথ্য এখান থেকে হালনাগাদ করুন।"
            : showProfessionalInfo
              ? "প্রোফাইল ছবি, যোগাযোগ ও পেশাগত তথ্য এখান থেকে হালনাগাদ করুন।"
              : "প্রোফাইল ছবি ও যোগাযোগ তথ্য এখান থেকে হালনাগাদ করুন।"}
        </p>
        <PersonalDetailsForm user={user} />
      </div>

      <div
        className="profile-tab-panel"
        role="tabpanel"
        id="profile-panel-security"
        aria-labelledby="profile-tab-security"
        hidden={activeTab !== "security"}
      >
        <h2 className="profile-tab-title">
          <FaKey aria-hidden="true" /> পাসওয়ার্ড ও নিরাপত্তা
        </h2>
        <p className="profile-tab-desc">
          নতুন পাসওয়ার্ড দিন, সক্রিয় সেশনগুলো পর্যালোচনা করুন — প্রয়োজনে অন্য
          ডিভাইস থেকে সাইন-আউট করুন।
        </p>
        <div className="profile-security-stack">
          <ChangePassword />
          <SecuritySessions />
        </div>
      </div>

      <div
        className="profile-tab-panel"
        role="tabpanel"
        id="profile-panel-settings"
        aria-labelledby="profile-tab-settings"
        hidden={activeTab !== "settings"}
      >
        <h2 className="profile-tab-title">
          <FaIdBadge aria-hidden="true" /> অ্যাকাউন্ট তথ্য
        </h2>
        <p className="profile-tab-desc">
          আপনার অ্যাকাউন্ট সম্পর্কিত তথ্য নিচে দেখানো হলো।
        </p>

        <div className="profile-settings-identity">
          <div className="profile-settings-avatar">
            <UserAvatar src={user.avatar} name={user.name} size={256} alt={user.name} />
          </div>
          <div className="profile-settings-identity-text">
            <p className="profile-settings-name">{valueOrDash(user.name)}</p>
            <div className="profile-settings-tags">
              <span className="badge badge-gray">
                {ROLE_LABELS_BN[user.role] ?? user.role}
              </span>
              <span className={`badge ${status.cls}`}>{status.label}</span>
            </div>
          </div>
        </div>

        <div className="profile-info-group">
          <dl className="profile-info-list">
            {settingsRows.map((row) => {
              const RowIcon = row.icon;
              const rowValue = row.value;
              if (!rowValue) return null;
              return (
                <div className="profile-info-row" key={row.label}>
                  <dt>
                    <RowIcon aria-hidden="true" /> {row.label}
                  </dt>
                  <dd>{valueOrDash(rowValue)}</dd>
                </div>
              );
            })}
          </dl>
        </div>

        <p className="profile-edit-note">
          <FaLock aria-hidden="true" /> {lockedNote(showProfessionalInfo)}
        </p>
      </div>
    </section>
  );
}

export default function ProfileEdit() {
  const {
    data: user,
    isPending,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["profile"],
    queryFn: fetchProfile,
    retry: 2,
    staleTime: 60 * 1000,
  });

  if (isPending) {
    return (
      <section className="profile-panel profile-settings">
        <div className="profile-tabs" aria-hidden="true">
          {TABS.map((tab) => (
            <div key={tab.id} className="profile-tab">
              <tab.icon aria-hidden="true" /> {tab.label}
            </div>
          ))}
        </div>
        <div className="profile-tab-panel" aria-hidden="true">
          <div className="profile-edit-bento">
            <div className="profile-edit-side">
              <div className="profile-form-section">
                <div className="mx-auto h-[128px] w-[128px] animate-pulse rounded-full bg-gray-200" />
                <div className="mx-auto mt-3 h-3 w-32 animate-pulse rounded bg-gray-100" />
              </div>
              <div className="profile-form-section">
                <div className="h-4 w-36 animate-pulse rounded bg-gray-200" />
                {Array.from({ length: 2 }).map((_, i) => (
                  <div key={i}>
                    <div className="mt-4 h-3 w-20 animate-pulse rounded bg-gray-100" />
                    <div className="mt-2 h-11 w-full animate-pulse rounded bg-gray-200" />
                  </div>
                ))}
              </div>
            </div>
            <div className="profile-edit-main">
              {Array.from({ length: 2 }).map((_, i) => (
                <div key={i} className="profile-form-section">
                  <div className="h-4 w-44 animate-pulse rounded bg-gray-200" />
                  {Array.from({ length: 3 }).map((_, j) => (
                    <div key={j} className="mt-5">
                      <div className="h-3 w-24 animate-pulse rounded bg-gray-100" />
                      <div className="mt-2 h-11 w-full animate-pulse rounded bg-gray-200" />
                    </div>
                  ))}
                </div>
              ))}
              <div className="flex flex-wrap gap-3">
                <div className="h-11 w-40 animate-pulse rounded bg-gray-200" />
                <div className="h-11 w-28 animate-pulse rounded bg-gray-100" />
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (isError || !user) {
    return (
      <div className="profile-panel profile-state">
        <p className="profile-error">
          {error?.message || "প্রোফাইল লোড করা যায়নি। আবার চেষ্টা করুন।"}
        </p>
        <button type="button" className="btn btn-primary" onClick={() => refetch()}>
          আবার চেষ্টা করুন
        </button>
      </div>
    );
  }

  return <ProfileSettings user={user} />;
}
