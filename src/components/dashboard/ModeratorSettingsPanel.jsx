"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  FaCheck,
  FaBullhorn,
  FaUserGraduate,
  FaChalkboardTeacher,
  FaUserShield,
  FaFlag,
  FaCheckCircle,
  FaKey,
  FaClock,
  FaBan,
  FaExternalLinkAlt,
  FaSave,
  FaUndoAlt,
  FaBell,
  FaGavel,
  FaSlidersH,
  FaDesktop,
} from "react-icons/fa";
import { Button } from "@heroui/react";
import { apiFetch, apiFetchAuthed } from "@/utils/api";
import { ROLE_LABELS } from "@/utils/constants";
import { bn } from "@/utils/digits";
import AppSelect from "@/components/shared/AppSelect";

const DB_LABELS = {
  connected: "সংযুক্ত",
  connecting: "সংযোগ হচ্ছে",
  disconnected: "বিচ্ছিন্ন",
  disconnecting: "বিচ্ছিন্ন হচ্ছে",
  uninitialized: "শুরু হয়নি",
  unknown: "অজানা",
};

const DEFAULTS = {
  alerts: {
    newTeacherRegistration: true,
    newReport: true,
    contentReview: true,
  },
  moderationRules: {
    defaultReportStatus: "Pending",
    requireBlockReason: true,
    confirmBeforePublishOrDelete: true,
  },
  accessControls: {
    pauseRegistrations: false,
    registrationPauseMessage: "",
    pauseReportSubmissions: false,
  },
  workspace: {
    defaultLandingRoute: "/dashboard/moderator",
    itemsPerPage: 20,
  },
};

const REPORT_STATUS_OPTIONS = [
  { value: "Pending", label: "Pending (অপেক্ষমাণ)" },
  { value: "Investigating", label: "Investigating (তদন্তাধীন)" },
];

const LANDING_ROUTE_OPTIONS = [
  { value: "/dashboard/moderator", label: "ওভারভিউ" },
  { value: "/dashboard/moderator/approvals", label: "অনুমোদন" },
  { value: "/dashboard/moderator/reports", label: "রিপোর্ট" },
];

const ITEMS_PER_PAGE_OPTIONS = [
  { value: "10", label: "১০টি" },
  { value: "20", label: "২০টি" },
  { value: "50", label: "৫০টি" },
];

const COUNTS = [
  { key: "pendingTeachers", label: "অনুমোদনের অপেক্ষায়", icon: FaCheckCircle },
  { key: "reports", label: "সক্রিয় রিপোর্ট", icon: FaFlag },
  { key: "blockedUsers", label: "ব্লক করা ব্যবহারকারী", icon: FaUserShield },
  { key: "notices", label: "মোট নোটিশ", icon: FaBullhorn },
];

const CAPABILITIES = [
  "শিক্ষক রেজিস্ট্রেশনের অনুমোদন বা প্রত্যাখ্যান করা",
  "শিক্ষার্থী ও শিক্ষকদের তথ্য দেখা",
  "শিক্ষার্থী ও শিক্ষকদের ব্লক/আনব্লক করা",
  "শিক্ষার্থীদের বিরুদ্ধে রিপোর্ট তৈরি করা",
  "নোটিশ ও অ্যাসাইনমেন্ট তৈরি, সম্পাদনা ও মুছে ফেলা",
  "নিজের ব্লগ ব্যবস্থাপনা করা",
];

const QUICK_LINKS = [
  { href: "/dashboard/moderator/approvals", label: "শিক্ষক অনুমোদন", icon: FaCheckCircle },
  { href: "/dashboard/moderator/reports", label: "রিপোর্ট", icon: FaFlag },
  { href: "/dashboard/moderator/students", label: "শিক্ষার্থী তালিকা", icon: FaUserGraduate },
  { href: "/dashboard/moderator/teachers", label: "শিক্ষক তালিকা", icon: FaChalkboardTeacher },
];

function formatUptime(seconds) {
  const s = Math.max(0, Math.floor(Number(seconds) || 0));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const parts = [];
  if (h) parts.push(`${bn(h)} ঘণ্টা`);
  if (m) parts.push(`${bn(m)} মিনিট`);
  parts.push(`${bn(sec)} সেকেন্ড`);
  return parts.join(" ");
}

function DetailRow({ label, value }) {
  return (
    <div className="dash-detail-row">
      <span>{label}</span>
      <b>{value}</b>
    </div>
  );
}

function normalizeSettings(data) {
  const src = data && typeof data === "object" ? data : {};
  return {
    alerts: {
      newTeacherRegistration:
        src.alerts?.newTeacherRegistration ?? DEFAULTS.alerts.newTeacherRegistration,
      newReport: src.alerts?.newReport ?? DEFAULTS.alerts.newReport,
      contentReview: src.alerts?.contentReview ?? DEFAULTS.alerts.contentReview,
    },
    moderationRules: {
      defaultReportStatus:
        src.moderationRules?.defaultReportStatus ?? DEFAULTS.moderationRules.defaultReportStatus,
      requireBlockReason:
        src.moderationRules?.requireBlockReason ?? DEFAULTS.moderationRules.requireBlockReason,
      confirmBeforePublishOrDelete:
        src.moderationRules?.confirmBeforePublishOrDelete ??
        DEFAULTS.moderationRules.confirmBeforePublishOrDelete,
    },
    accessControls: {
      pauseRegistrations:
        src.accessControls?.pauseRegistrations ?? DEFAULTS.accessControls.pauseRegistrations,
      registrationPauseMessage:
        src.accessControls?.registrationPauseMessage ??
        DEFAULTS.accessControls.registrationPauseMessage,
      pauseReportSubmissions:
        src.accessControls?.pauseReportSubmissions ??
        DEFAULTS.accessControls.pauseReportSubmissions,
    },
    workspace: {
      defaultLandingRoute:
        src.workspace?.defaultLandingRoute ?? DEFAULTS.workspace.defaultLandingRoute,
      itemsPerPage: Number(src.workspace?.itemsPerPage ?? DEFAULTS.workspace.itemsPerPage),
    },
  };
}

function stableStringify(value) {
  return JSON.stringify(value);
}

function ToggleRow({ label, description, checked, onChange, disabled, id }) {
  return (
    <label className="dash-setting-toggle" htmlFor={id}>
      <div className="dash-setting-toggle-copy">
        <span className="dash-setting-toggle-label">{label}</span>
        {description ? <span className="dash-setting-toggle-desc">{description}</span> : null}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        className={`dash-switch${checked ? " is-on" : ""}`}
        disabled={disabled}
        onClick={() => onChange(!checked)}
      >
        <span className="dash-switch-thumb" />
      </button>
    </label>
  );
}

function SectionCard({ icon: Icon, title, description, children }) {
  return (
    <div className="dash-card">
      <div className="dash-card-pad">
        <div className="dash-setting-section-head">
          <span className="dash-setting-section-icon" aria-hidden="true">
            <Icon />
          </span>
          <div>
            <h2 className="dash-card-title" style={{ marginBottom: 2 }}>
              {title}
            </h2>
            {description ? <p className="dash-setting-section-desc">{description}</p> : null}
          </div>
        </div>
        <div className="dash-setting-list">{children}</div>
      </div>
    </div>
  );
}

export default function ModeratorSettingsPanel() {
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState(null);

  const healthQuery = useQuery({
    queryKey: ["health"],
    queryFn: () => apiFetch("/api/health"),
    refetchInterval: 30 * 1000,
  });

  const statsQuery = useQuery({
    queryKey: ["stats", "dashboard"],
    queryFn: () => apiFetchAuthed("/api/stats/dashboard"),
    staleTime: 30 * 1000,
  });

  const settingsQuery = useQuery({
    queryKey: ["moderator-settings"],
    queryFn: () => apiFetchAuthed("/api/moderator/settings"),
    staleTime: 30 * 1000,
  });

  const serverSettings = useMemo(
    () => (settingsQuery.data?.data ? normalizeSettings(settingsQuery.data.data) : null),
    [settingsQuery.data]
  );

  useEffect(() => {
    const route = serverSettings?.workspace?.defaultLandingRoute;
    if (route && typeof window !== "undefined") {
      window.localStorage.setItem("mod.defaultLandingRoute", route);
    }
  }, [serverSettings]);

  const form = draft ?? serverSettings ?? DEFAULTS;
  const savedSnapshot = stableStringify(serverSettings ?? DEFAULTS);
  const isDirty = draft !== null && stableStringify(draft) !== savedSnapshot;

  const saveMutation = useMutation({
    mutationFn: (payload) =>
      apiFetchAuthed("/api/moderator/settings", {
        method: "PUT",
        body: JSON.stringify(payload),
      }),
    onSuccess: (res) => {
      const normalized = normalizeSettings(res?.data);
      setDraft(null);
      queryClient.setQueryData(["moderator-settings"], (old) => ({
        ...(old || {}),
        data: normalized,
        success: true,
      }));
      queryClient.invalidateQueries({ queryKey: ["moderator-settings"] });
      toast.success(res?.message || "সেটিংস সফলভাবে সংরক্ষণ করা হয়েছে।");
    },
    onError: (error) => {
      toast.error(error?.message || "সেটিংস সংরক্ষণ করা যায়নি।");
    },
  });

  const resetMutation = useMutation({
    mutationFn: () =>
      apiFetchAuthed("/api/moderator/settings/reset", {
        method: "POST",
      }),
    onSuccess: (res) => {
      const normalized = normalizeSettings(res?.data);
      setDraft(null);
      queryClient.setQueryData(["moderator-settings"], (old) => ({
        ...(old || {}),
        data: normalized,
        success: true,
      }));
      queryClient.invalidateQueries({ queryKey: ["moderator-settings"] });
      toast.success(res?.message || "সেটিংস ডিফল্ট মানে ফিরিয়ে দেওয়া হয়েছে।");
    },
    onError: (error) => {
      toast.error(error?.message || "সেটিংস রিসেট করা যায়নি।");
    },
  });

  const isBusy = saveMutation.isPending || resetMutation.isPending;

  const updateDraft = (updater) => {
    setDraft((prev) => {
      const base = prev ?? serverSettings ?? DEFAULTS;
      return updater(base);
    });
  };

  const setAlert = (key, value) => {
    updateDraft((base) => ({ ...base, alerts: { ...base.alerts, [key]: value } }));
  };
  const setRule = (key, value) => {
    updateDraft((base) => ({
      ...base,
      moderationRules: { ...base.moderationRules, [key]: value },
    }));
  };
  const setAccess = (key, value) => {
    updateDraft((base) => ({
      ...base,
      accessControls: { ...base.accessControls, [key]: value },
    }));
  };
  const setWorkspace = (key, value) => {
    updateDraft((base) => ({
      ...base,
      workspace: { ...base.workspace, [key]: value },
    }));
  };

  const handleSave = () => {
    if (!isDirty || isBusy) return;
    saveMutation.mutate(form);
  };

  const handleReset = () => {
    if (isBusy) return;
    const confirmed = window.confirm(
      "আপনি কি নিশ্চিত? সব সেটিংস ডিফল্ট মানে ফিরিয়ে দেওয়া হবে।"
    );
    if (!confirmed) return;
    resetMutation.mutate();
  };

  const health = healthQuery.data ?? {};
  const stats = statsQuery.data?.data ?? {};
  const apiOk = health.status === "ok";

  return (
    <>
      <div className="dash-page-head">
        <h1>মডারেটর সেটিংস</h1>
        <p>মডারেটর কার্যক্রম, সিস্টেম, অনুমতিসমূহ এবং আপনার কার্যস্থলের পছন্দসমূহ এখানে নিয়ন্ত্রণ করুন।</p>
      </div>

      <div className="dash-stats">
        {COUNTS.map(({ key, label, icon: Icon }) => (
          <div className="dash-stat" key={key}>
            <span className="dash-stat-ic">
              <Icon />
            </span>
            <div>
              <b>
                {statsQuery.isPending ? "..." : statsQuery.isError ? "!" : bn(stats[key] ?? 0)}
              </b>
              <span>{label}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="dash-card" style={{ marginBottom: 16 }}>
        <div className="dash-card-pad">
          <div className="dash-setting-savebar">
            <div>
              <h2 className="dash-card-title" style={{ marginBottom: 4 }}>
                কনফিগারেশন সংরক্ষণ
              </h2>
              <p className="dash-setting-section-desc" role="status" aria-live="polite">
                {settingsQuery.isPending
                  ? "সেটিংস লোড হচ্ছে..."
                  : settingsQuery.isError
                    ? "সেটিংস লোড করা যায়নি। পেজ রিফ্রেশ করে আবার চেষ্টা করুন।"
                    : isDirty
                      ? "অসংরক্ষিত পরিবর্তন আছে।"
                      : "সব পরিবর্তন সংরক্ষিত আছে।"}
              </p>
            </div>
            <div className="dash-setting-actions">
              <Button
                type="button"
                variant="secondary"
                className="dash-setting-btn"
                isDisabled={isBusy || settingsQuery.isPending}
                onPress={handleReset}
              >
                <FaUndoAlt aria-hidden="true" />
                {resetMutation.isPending ? "রিসেট হচ্ছে..." : "ডিফল্টে ফিরুন"}
              </Button>
              <Button
                type="button"
                className="dash-setting-btn dash-setting-btn-primary"
                isDisabled={!isDirty || isBusy || settingsQuery.isPending || settingsQuery.isError}
                onPress={handleSave}
              >
                <FaSave aria-hidden="true" />
                {saveMutation.isPending ? "সংরক্ষণ হচ্ছে..." : "সেটিংস সংরক্ষণ করুন"}
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="dash-settings-grid dash-settings-grid-config">
        <SectionCard
          icon={FaBell}
          title="ব্যক্তিগত সতর্কতা ও নোটিফিকেশন"
          description="কোন কাজগুলোতে আপনার মনোযোগ দরকার, তা বেছে নিন।"
        >
          <ToggleRow
            id="alert-teacher"
            label="নতুন শিক্ষক নিবন্ধন সতর্কতা"
            description="নতুন শিক্ষক নিবন্ধন করে অনুমোদনের অপেক্ষায় থাকলে জানান।"
            checked={form.alerts.newTeacherRegistration}
            disabled={isBusy || settingsQuery.isPending}
            onChange={(value) => setAlert("newTeacherRegistration", value)}
          />
          <ToggleRow
            id="alert-report"
            label="নতুন রিপোর্ট সতর্কতা"
            description="নতুন রিপোর্ট জমা হলে জানান।"
            checked={form.alerts.newReport}
            disabled={isBusy || settingsQuery.isPending}
            onChange={(value) => setAlert("newReport", value)}
          />
          <ToggleRow
            id="alert-content"
            label="কনটেন্ট পর্যালোচনা সতর্কতা"
            description="নোটিশ, অ্যাসাইনমেন্ট বা ব্লগ পোস্ট পর্যালোচনার প্রয়োজন হলে জানান।"
            checked={form.alerts.contentReview}
            disabled={isBusy || settingsQuery.isPending}
            onChange={(value) => setAlert("contentReview", value)}
          />
        </SectionCard>

        <SectionCard
          icon={FaGavel}
          title="মডারেশন ও কনটেন্ট নিয়ম"
          description="দৈনন্দিন মডারেশন কাজের ডিফল্ট আচরণ ঠিক করুন।"
        >
          <div className="dash-setting-field">
            <div className="dash-setting-toggle-copy">
              <span className="dash-setting-toggle-label" id="default-report-status-label">
                ডিফল্ট রিপোর্ট স্ট্যাটাস
              </span>
              <span className="dash-setting-toggle-desc">
                নতুন রিপোর্ট তৈরি হলে কোন স্ট্যাটাস দিয়ে শুরু হবে।
              </span>
            </div>
            <div className="dash-setting-control">
              <AppSelect
                ariaLabel="ডিফল্ট রিপোর্ট স্ট্যাটাস"
                value={form.moderationRules.defaultReportStatus}
                onChange={(value) => setRule("defaultReportStatus", value)}
                items={REPORT_STATUS_OPTIONS}
                isDisabled={isBusy || settingsQuery.isPending}
              />
            </div>
          </div>
          <ToggleRow
            id="rule-block-reason"
            label="ব্লক করার কারণ আবশ্যক"
            description="শিক্ষার্থী বা শিক্ষক ব্লক করার আগে কারণ লিখতে বাধ্য করুন।"
            checked={form.moderationRules.requireBlockReason}
            disabled={isBusy || settingsQuery.isPending}
            onChange={(value) => setRule("requireBlockReason", value)}
          />
          <ToggleRow
            id="rule-confirm-publish"
            label="প্রকাশ/মুছার আগে নিশ্চিতকরণ"
            description="নোটিশ বা অ্যাসাইনমেন্ট প্রকাশ/মুছার আগে নিশ্চিতকরণ দেখান।"
            checked={form.moderationRules.confirmBeforePublishOrDelete}
            disabled={isBusy || settingsQuery.isPending}
            onChange={(value) => setRule("confirmBeforePublishOrDelete", value)}
          />
        </SectionCard>

        <SectionCard
          icon={FaSlidersH}
          title="বিভাগীয় নিবন্ধন ও অ্যাক্সেস নিয়ন্ত্রণ"
          description="প্রয়োজনে নিবন্ধন বা রিপোর্ট জমা সাময়িকভাবে বন্ধ রাখুন।"
        >
          <ToggleRow
            id="access-pause-reg"
            label="নতুন নিবন্ধন সাময়িকভাবে বন্ধ"
            description="চালু থাকলে নতুন ব্যবহারকারী নিবন্ধন করতে পারবে না।"
            checked={form.accessControls.pauseRegistrations}
            disabled={isBusy || settingsQuery.isPending}
            onChange={(value) => setAccess("pauseRegistrations", value)}
          />
          <div className="dash-setting-field dash-setting-field-stack">
            <label className="dash-setting-toggle-label" htmlFor="pause-reg-message">
              নিবন্ধন বিরতির বার্তা (ঐচ্ছিক)
            </label>
            <span className="dash-setting-toggle-desc">
              নিবন্ধন বন্ধ থাকলে ব্যবহারকারীদের এই বার্তাটি দেখানো হবে।
            </span>
            <textarea
              id="pause-reg-message"
              className="dash-setting-textarea"
              rows={3}
              maxLength={280}
              placeholder="যেমন: সেমিস্টার আপডেটের কারণে নতুন নিবন্ধন সাময়িকভাবে বন্ধ আছে।"
              value={form.accessControls.registrationPauseMessage}
              disabled={isBusy || settingsQuery.isPending}
              onChange={(event) => setAccess("registrationPauseMessage", event.target.value)}
            />
            <span className="dash-setting-hint">
              {bn(form.accessControls.registrationPauseMessage.length)}/২৮০
            </span>
          </div>
          <ToggleRow
            id="access-pause-report"
            label="রিপোর্ট জমা সাময়িকভাবে বন্ধ"
            description="চালু থাকলে নতুন রিপোর্ট জমা নেওয়া হবে না।"
            checked={form.accessControls.pauseReportSubmissions}
            disabled={isBusy || settingsQuery.isPending}
            onChange={(value) => setAccess("pauseReportSubmissions", value)}
          />
        </SectionCard>

        <SectionCard
          icon={FaDesktop}
          title="ওয়ার্কস্পেস ও প্রদর্শন পছন্দ"
          description="ড্যাশবোর্ড ব্যবহারের ডিফল্ট অভিজ্ঞতা নির্ধারণ করুন।"
        >
          <div className="dash-setting-field">
            <div className="dash-setting-toggle-copy">
              <span className="dash-setting-toggle-label">ডিফল্ট ল্যান্ডিং রুট</span>
              <span className="dash-setting-toggle-desc">
                লগইনের পরে কোন পেজে যাওয়া হবে।
              </span>
            </div>
            <div className="dash-setting-control">
              <AppSelect
                ariaLabel="ডিফল্ট ল্যান্ডিং রুট"
                value={form.workspace.defaultLandingRoute}
                onChange={(value) => setWorkspace("defaultLandingRoute", value)}
                items={LANDING_ROUTE_OPTIONS}
                isDisabled={isBusy || settingsQuery.isPending}
              />
            </div>
          </div>
          <div className="dash-setting-field">
            <div className="dash-setting-toggle-copy">
              <span className="dash-setting-toggle-label">প্রতি পেজে আইটেম সংখ্যা</span>
              <span className="dash-setting-toggle-desc">
                তালিকা ও টেবিলে ডিফল্ট পেজিনেশন সাইজ।
              </span>
            </div>
            <div className="dash-setting-control">
              <AppSelect
                ariaLabel="প্রতি পেজে আইটেম সংখ্যা"
                value={String(form.workspace.itemsPerPage)}
                onChange={(value) => setWorkspace("itemsPerPage", Number(value))}
                items={ITEMS_PER_PAGE_OPTIONS}
                isDisabled={isBusy || settingsQuery.isPending}
              />
            </div>
          </div>
        </SectionCard>
      </div>

      <div className="dash-settings-grid" style={{ marginTop: 16 }}>
        <div className="dash-card">
          <div className="dash-card-pad">
            <h2 className="dash-card-title">সিস্টেম স্ট্যাটাস</h2>
            {healthQuery.isError ? (
              <div className="dash-empty dash-empty-error">সিস্টেম স্ট্যাটাস আনা যায়নি।</div>
            ) : (
              <div className="dash-detail-list">
                <div className="dash-detail-row">
                  <span>API অবস্থা</span>
                  <b>
                    {healthQuery.isPending ? (
                      "লোড হচ্ছে..."
                    ) : (
                      <span className={`badge ${apiOk ? "badge-green" : "badge-red"}`}>
                        {apiOk ? "সক্রিয়" : health.status || "ত্রুটি"}
                      </span>
                    )}
                  </b>
                </div>
                <DetailRow
                  label="ডাটাবেস"
                  value={healthQuery.isPending ? "..." : DB_LABELS[health.db] ?? health.db ?? "..."}
                />
                <DetailRow
                  label="সার্ভার আপটাইম"
                  value={healthQuery.isPending ? "..." : formatUptime(health.uptime)}
                />
                <DetailRow label="আপনার ভূমিকা" value={ROLE_LABELS.moderator} />
              </div>
            )}
          </div>
        </div>

        <div className="dash-card">
          <div className="dash-card-pad">
            <h2 className="dash-card-title">বিভাগের তথ্য</h2>
            <div className="dash-detail-list">
              <DetailRow label="বিভাগ" value="সমাজকর্ম বিভাগ" />
              <DetailRow label="বিভাগ" value="সামাজিক বিজ্ঞান" />
              <DetailRow label="প্রতিষ্ঠান" value="সখিপুর, টাঙ্গাইল, বাংলাদেশ" />
            </div>
          </div>
        </div>

        <div className="dash-card">
          <div className="dash-card-pad">
            <h2 className="dash-card-title">আপনার অনুমতিসমূহ</h2>
            <ul className="dash-cap-list">
              {CAPABILITIES.map((item) => (
                <li key={item}>
                  <FaCheck />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="dash-card">
          <div className="dash-card-pad">
            <h2 className="dash-card-title">দ্রুত লিংক</h2>
            <div className="dash-quick-links">
              {QUICK_LINKS.map(({ href, label, icon: Icon }) => (
                <Link key={href} href={href} className="dash-quick-link">
                  <Icon />
                  {label}
                  <FaExternalLinkAlt className="dash-quick-out" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

