"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  FaBan,
  FaChalkboardTeacher,
  FaCheck,
  FaCheckCircle,
  FaClock,
  FaExclamationTriangle,
  FaExternalLinkAlt,
  FaFlag,
  FaGlobe,
  FaHistory,
  FaKey,
  FaLock,
  FaSave,
  FaServer,
  FaSlidersH,
  FaTimes,
  FaTools,
  FaUniversity,
  FaUserCog,
  FaUserGraduate,
  FaUserShield,
} from "react-icons/fa";
import { Button, Skeleton } from "@heroui/react";
import { apiFetch, apiFetchAuthed } from "@/utils/api";
import { authClient } from "@/lib/auth-client";
import { ROLE_LABELS } from "@/utils/constants";
import { bn } from "@/utils/digits";
import { PUBLIC_SETTINGS_KEY } from "@/hooks/usePublicSettings";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import "./admin-settings.css";

const SETTINGS_KEY = ["admin-settings"];

const DEFAULT_SETTINGS = {
  accessControls: {
    maintenanceMode: false,
    maintenanceMessage: "",
    pauseRegistrations: false,
    registrationPauseMessage: "",
    pauseReportSubmissions: false,
  },
  portalDefaults: {
    noticeTickerEnabled: true,
    requireTeacherApproval: true,
  },
};

const ACCESS_BOOLEAN_KEYS = [
  "maintenanceMode",
  "pauseRegistrations",
  "pauseReportSubmissions",
];
const ACCESS_TEXT_KEYS = [
  "maintenanceMessage",
  "registrationPauseMessage",
];
const PORTAL_BOOLEAN_KEYS = [
  "noticeTickerEnabled",
  "requireTeacherApproval",
];

const METRICS = [
  {
    key: "students",
    label: "শিক্ষার্থী",
    icon: FaUserGraduate,
    href: "/dashboard/admin/students",
  },
  {
    key: "teachers",
    label: "শিক্ষক",
    icon: FaChalkboardTeacher,
    href: "/dashboard/admin/teachers",
  },
  {
    key: "moderators",
    label: "মডারেটর",
    icon: FaUserShield,
    href: "/dashboard/admin/moderators",
  },
  {
    key: "admins",
    label: "অ্যাডমিন",
    icon: FaUserCog,
    href: "/dashboard/admin/admins",
  },
  {
    key: "pendingTeachers",
    label: "অনুমোদনের অপেক্ষায়",
    icon: FaCheckCircle,
    href: "/dashboard/admin/approvals",
    tone: "warning",
  },
  {
    key: "blockedUsers",
    label: "ব্লক করা ব্যবহারকারী",
    icon: FaBan,
    tone: "danger",
  },
];

const CAPABILITIES = [
  "সকল ব্যবহারকারীর ভূমিকা পরিবর্তন করা",
  "শিক্ষক রেজিস্ট্রেশন অনুমোদন বা প্রত্যাখ্যান করা",
  "ক্লাস রুটিন তৈরি, সম্পাদনা ও মুছে ফেলা",
  "সকল নোটিশ, অ্যাসাইনমেন্ট ও ব্লগ ব্যবস্থাপনা করা",
  "মডারেটরসহ সকল ব্যবহারকারীর তালিকা দেখা",
  "যেকোনো ব্যবহারকারীকে ব্লক/আনব্লক করা",
  "হিরো স্লাইডার ও বিভাগীয় তথ্য নিয়ন্ত্রণ করা",
];

const QUICK_LINKS = [
  { href: "/dashboard/admin/roles", label: "ভূমিকা ব্যবস্থাপনা", icon: FaKey },
  {
    href: "/dashboard/admin/approvals",
    label: "শিক্ষক অনুমোদন",
    icon: FaCheckCircle,
  },
  { href: "/dashboard/admin/routine", label: "ক্লাস রুটিন", icon: FaClock },
  { href: "/dashboard/admin/reports", label: "রিপোর্ট", icon: FaFlag },
  {
    href: "/profile",
    label: "আমার প্রোফাইল",
    icon: FaUserShield,
  },
];

const DB_LABELS = {
  connected: "সংযুক্ত",
  connecting: "সংযোগ হচ্ছে",
  disconnected: "বিচ্ছিন্ন",
  disconnecting: "বিচ্ছিন্ন হচ্ছে",
  uninitialized: "অচালু",
  unknown: "অজানা",
};

function formatUptime(seconds) {
  const total = Math.max(0, Math.floor(Number(seconds) || 0));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  const parts = [];
  if (hours) parts.push(`${bn(hours)} ঘণ্টা`);
  if (minutes) parts.push(`${bn(minutes)} মিনিট`);
  parts.push(`${bn(secs)} সেকেন্ড`);
  return parts.join(" ");
}

function formatDateTime(value) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  try {
    return date.toLocaleString("bn-BD", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return date.toLocaleString();
  }
}

function normalizeSettings(data) {
  const src = data && typeof data === "object" ? data : {};
  return {
    accessControls: {
      maintenanceMode:
        src.accessControls?.maintenanceMode ??
        DEFAULT_SETTINGS.accessControls.maintenanceMode,
      maintenanceMessage: String(
        src.accessControls?.maintenanceMessage ??
          DEFAULT_SETTINGS.accessControls.maintenanceMessage
      ),
      pauseRegistrations:
        src.accessControls?.pauseRegistrations ??
        DEFAULT_SETTINGS.accessControls.pauseRegistrations,
      registrationPauseMessage: String(
        src.accessControls?.registrationPauseMessage ??
          DEFAULT_SETTINGS.accessControls.registrationPauseMessage
      ),
      pauseReportSubmissions:
        src.accessControls?.pauseReportSubmissions ??
        DEFAULT_SETTINGS.accessControls.pauseReportSubmissions,
    },
    portalDefaults: {
      noticeTickerEnabled:
        src.portalDefaults?.noticeTickerEnabled ??
        DEFAULT_SETTINGS.portalDefaults.noticeTickerEnabled,
      requireTeacherApproval:
        src.portalDefaults?.requireTeacherApproval ??
        DEFAULT_SETTINGS.portalDefaults.requireTeacherApproval,
    },
  };
}

// Send only changed leaves so another admin's concurrent save is not clobbered.
function buildPatch(saved, next) {
  const patch = {};

  const access = {};
  for (const key of [...ACCESS_BOOLEAN_KEYS, ...ACCESS_TEXT_KEYS]) {
    if (next.accessControls[key] !== saved.accessControls[key]) {
      access[key] = next.accessControls[key];
    }
  }
  if (Object.keys(access).length > 0) patch.accessControls = access;

  const defaults = {};
  for (const key of PORTAL_BOOLEAN_KEYS) {
    if (next.portalDefaults[key] !== saved.portalDefaults[key]) {
      defaults[key] = next.portalDefaults[key];
    }
  }
  if (Object.keys(defaults).length > 0) patch.portalDefaults = defaults;

  return patch;
}

function needsConfirmation(patch) {
  return (
    Boolean(patch.accessControls) ||
    patch.portalDefaults?.requireTeacherApproval !== undefined
  );
}

// Plain-language list of portal-wide effects a save would trigger.
function describeChanges(saved, next) {
  const changes = [];

  if (saved.accessControls.maintenanceMode !== next.accessControls.maintenanceMode) {
    changes.push(
      next.accessControls.maintenanceMode
        ? "মেইনটেন্যান্স মোড চালু হবে — অ্যাডমিন ছাড়া সবার পোর্টাল বন্ধ থাকবে"
        : "মেইনটেন্যান্স মোড বন্ধ হবে — সবাই আবার পোর্টাল ব্যবহার করতে পারবেন"
    );
  }
  if (
    saved.accessControls.pauseRegistrations !==
    next.accessControls.pauseRegistrations
  ) {
    changes.push(
      next.accessControls.pauseRegistrations
        ? "নতুন নিবন্ধন বন্ধ হবে"
        : "নতুন নিবন্ধন আবার চালু হবে"
    );
  }
  if (
    saved.accessControls.pauseReportSubmissions !==
    next.accessControls.pauseReportSubmissions
  ) {
    changes.push(
      next.accessControls.pauseReportSubmissions
        ? "নতুন রিপোর্ট জমা বন্ধ হবে"
        : "নতুন রিপোর্ট জমা আবার চালু হবে"
    );
  }
  if (
    saved.accessControls.maintenanceMessage !==
    next.accessControls.maintenanceMessage
  ) {
    changes.push("মেইনটেন্যান্স বার্তা বদলাবে");
  }
  if (
    saved.accessControls.registrationPauseMessage !==
    next.accessControls.registrationPauseMessage
  ) {
    changes.push("নিবন্ধন বিরতির বার্তা বদলাবে");
  }
  if (
    saved.portalDefaults.requireTeacherApproval !==
    next.portalDefaults.requireTeacherApproval
  ) {
    changes.push(
      next.portalDefaults.requireTeacherApproval
        ? "নতুন শিক্ষক অ্যাকাউন্ট অনুমোদনের অপেক্ষায় থাকবে"
        : "নতুন শিক্ষক অ্যাকাউন্ট স্বয়ংক্রিয়ভাবে অনুমোদিত হবে"
    );
  }
  if (
    saved.portalDefaults.noticeTickerEnabled !==
    next.portalDefaults.noticeTickerEnabled
  ) {
    changes.push(
      next.portalDefaults.noticeTickerEnabled
        ? "হোমপেজের নোটিশ টিকার চালু হবে"
        : "হোমপেজের নোটিশ টিকার বন্ধ হবে"
    );
  }

  return changes;
}

function ToggleRow({ id, label, description, checked, onChange, disabled }) {
  return (
    <label className="dash-setting-toggle" htmlFor={id}>
      <div className="dash-setting-toggle-copy">
        <span className="dash-setting-toggle-label">{label}</span>
        {description ? (
          <span className="dash-setting-toggle-desc">{description}</span>
        ) : null}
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

function SettingsCard({ icon: Icon, title, description, badge, children }) {
  return (
    <section className="dash-card">
      <div className="dash-card-pad">
        <div className="dash-setting-section-head dash-settings-card-head">
          <span className="dash-setting-section-icon" aria-hidden="true">
            <Icon />
          </span>
          <div className="dash-settings-card-copy">
            <div className="dash-settings-title-row">
              <h2 className="dash-card-title">{title}</h2>
              {badge ? (
                <span className="dash-scope-badge dash-scope-badge-warning">
                  {badge}
                </span>
              ) : null}
            </div>
            {description ? (
              <p className="dash-setting-section-desc">{description}</p>
            ) : null}
          </div>
        </div>
        <div className="dash-setting-list">{children}</div>
      </div>
    </section>
  );
}

function DetailRow({ label, value }) {
  return (
    <div className="dash-detail-row">
      <span>{label}</span>
      <b>{value}</b>
    </div>
  );
}

function MetricsSkeleton() {
  return (
    <div className="admin-settings-metrics" aria-hidden="true">
      {METRICS.map((metric) => (
        <div className="admin-metric" key={metric.key}>
          <Skeleton className="h-10 w-10 shrink-0 rounded-xl" />
          <div className="admin-metric-body">
            <Skeleton className="h-6 w-12 max-w-full rounded" />
            <Skeleton className="mt-2 h-3 w-20 max-w-full rounded" />
          </div>
        </div>
      ))}
    </div>
  );
}

function ControlsSkeleton() {
  return (
    <>
      {[0, 1].map((index) => (
        <div className="dash-card" key={index}>
          <div className="dash-card-pad">
            <div className="dash-settings-sk-head">
              <Skeleton className="h-9 w-9 shrink-0 rounded-xl" />
              <div className="w-full">
                <Skeleton className="h-4 w-40 max-w-full rounded" />
                <Skeleton className="mt-2 h-3 w-3/4 rounded" />
              </div>
            </div>
            <Skeleton className="mt-5 h-12 w-full rounded-lg" />
            <Skeleton className="mt-3 h-12 w-full rounded-lg" />
            <Skeleton className="mt-3 h-24 w-full rounded-lg" />
          </div>
        </div>
      ))}
    </>
  );
}

export default function AdminSettingsPanel() {
  const queryClient = useQueryClient();
  const { data: session } = authClient.useSession();
  const user = session?.user ?? null;

  const [draft, setDraft] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const settingsQuery = useQuery({
    queryKey: SETTINGS_KEY,
    queryFn: () => apiFetchAuthed("/api/admin/settings"),
    staleTime: 30 * 1000,
  });

  const statsQuery = useQuery({
    queryKey: ["stats", "dashboard"],
    queryFn: () => apiFetchAuthed("/api/stats/dashboard"),
    staleTime: 30 * 1000,
  });

  const healthQuery = useQuery({
    queryKey: ["health"],
    queryFn: () => apiFetch("/api/health"),
    refetchInterval: 30 * 1000,
  });

  const serverSettings = useMemo(
    () =>
      settingsQuery.data?.data
        ? normalizeSettings(settingsQuery.data.data)
        : null,
    [settingsQuery.data]
  );

  const form = draft ?? serverSettings ?? DEFAULT_SETTINGS;

  const isDirty = useMemo(() => {
    if (!draft || !serverSettings) return false;
    return (
      ACCESS_BOOLEAN_KEYS.some(
        (key) => draft.accessControls[key] !== serverSettings.accessControls[key]
      ) ||
      ACCESS_TEXT_KEYS.some(
        (key) => draft.accessControls[key] !== serverSettings.accessControls[key]
      ) ||
      PORTAL_BOOLEAN_KEYS.some(
        (key) => draft.portalDefaults[key] !== serverSettings.portalDefaults[key]
      )
    );
  }, [draft, serverSettings]);

  const dirtyCount = useMemo(() => {
    if (!draft || !serverSettings) return 0;
    let count = 0;
    for (const key of [...ACCESS_BOOLEAN_KEYS, ...ACCESS_TEXT_KEYS]) {
      if (draft.accessControls[key] !== serverSettings.accessControls[key]) {
        count += 1;
      }
    }
    for (const key of PORTAL_BOOLEAN_KEYS) {
      if (draft.portalDefaults[key] !== serverSettings.portalDefaults[key]) {
        count += 1;
      }
    }
    return count;
  }, [draft, serverSettings]);

  const changes = useMemo(
    () => (serverSettings ? describeChanges(serverSettings, form) : []),
    [serverSettings, form]
  );

  const saveMutation = useMutation({
    mutationFn: (payload) =>
      apiFetchAuthed("/api/admin/settings", {
        method: "PATCH",
        body: JSON.stringify(payload),
      }),
    onSuccess: (res) => {
      setDraft(null);
      setConfirmOpen(false);
      queryClient.setQueryData(SETTINGS_KEY, res);
      queryClient.invalidateQueries({ queryKey: SETTINGS_KEY });
      queryClient.invalidateQueries({ queryKey: PUBLIC_SETTINGS_KEY });
      toast.success(res?.message || "সিস্টেম সেটিংস সংরক্ষণ করা হয়েছে।");
    },
    onError: (error) => {
      toast.error(error?.message || "সিস্টেম সেটিংস সংরক্ষণ করা যায়নি।");
    },
  });

  const isBusy = saveMutation.isPending;
  const isLocked = isBusy || settingsQuery.isPending;

  const updateDraft = (updater) => {
    setDraft((prev) => updater(prev ?? serverSettings ?? DEFAULT_SETTINGS));
  };

  const setAccess = (key, value) => {
    updateDraft((base) => ({
      ...base,
      accessControls: { ...base.accessControls, [key]: value },
    }));
  };

  const setPortalDefault = (key, value) => {
    updateDraft((base) => ({
      ...base,
      portalDefaults: { ...base.portalDefaults, [key]: value },
    }));
  };

  const discardDraft = () => {
    setDraft(null);
    setConfirmOpen(false);
  };

  const handleSave = () => {
    if (!isDirty || isBusy || !serverSettings) return;
    const patch = buildPatch(serverSettings, form);
    if (Object.keys(patch).length === 0) return;
    if (needsConfirmation(patch)) {
      setConfirmOpen(true);
      return;
    }
    saveMutation.mutate(patch);
  };

  const handleConfirmSave = () => {
    if (!serverSettings) return;
    const patch = buildPatch(serverSettings, form);
    if (Object.keys(patch).length === 0) {
      setConfirmOpen(false);
      return;
    }
    saveMutation.mutate(patch);
  };

  const health = healthQuery.data ?? {};
  const apiOk = health.status === "ok";
  const stats = statsQuery.data?.data ?? {};

  const shared = settingsQuery.data?.data?.shared ?? {};
  const moderatorRegistrationPaused =
    shared.moderatorRegistrationPaused === true;
  const moderatorReportPaused =
    shared.moderatorReportSubmissionsPaused === true;

  const savedPauses = [
    serverSettings?.accessControls.maintenanceMode ? "মেইনটেন্যান্স মোড" : null,
    serverSettings?.accessControls.pauseRegistrations ||
    moderatorRegistrationPaused
      ? "নতুন নিবন্ধন"
      : null,
    serverSettings?.accessControls.pauseReportSubmissions ||
    moderatorReportPaused
      ? "রিপোর্ট জমা"
      : null,
  ].filter(Boolean);

  const savedAtLabel = formatDateTime(settingsQuery.data?.data?.updatedAt);
  const savedByName = settingsQuery.data?.data?.audit?.name || "অ্যাডমিন";

  return (
    <div className="admin-settings">
      <div className="dash-page-head admin-settings-head">
        <div>
          <h1>সিস্টেম সেটিংস ও গভর্নেন্স</h1>
          <p>
            সিস্টেমের স্বাস্থ্য, বিভাগীয় তথ্য, পোর্টাল-ব্যাপী অ্যাক্সেস নিয়ন্ত্রণ
            ও প্রশাসনিক নীতিমালা এক জায়গায় দেখুন ও পরিচালনা করুন।
          </p>
        </div>
        <span
          className={`dash-settings-status${isDirty ? " is-dirty" : ""}`}
          role="status"
          aria-live="polite"
        >
          {settingsQuery.isPending ? (
            <>
              <span className="dash-spinner dash-spinner-sm" aria-hidden="true" />
              সেটিংস লোড হচ্ছে...
            </>
          ) : settingsQuery.isError ? (
            <>
              <FaExclamationTriangle aria-hidden="true" />
              সেটিংস লোড করা যায়নি
            </>
          ) : isDirty ? (
            <>
              <FaExclamationTriangle aria-hidden="true" />
              {bn(dirtyCount)}টি পরিবর্তন সংরক্ষিত হয়নি
            </>
          ) : (
            <>
              <FaCheck aria-hidden="true" />
              সব পরিবর্তন সংরক্ষিত আছে
            </>
          )}
        </span>
      </div>

      {isDirty ? (
        <div
          className="dash-settings-actionbar"
          role="region"
          aria-label="অসংরক্ষিত পরিবর্তন"
        >
          <div className="dash-settings-actionbar-copy">
            <b>অসংরক্ষিত পরিবর্তন</b>
            <span>
              সংরক্ষণ করলে এই নিয়ন্ত্রণগুলো পুরো পোর্টালে সাথে সাথে প্রযোজ্য হবে।
            </span>
          </div>
          <div className="dash-setting-actions">
            <Button
              type="button"
              variant="tertiary"
              className="dash-setting-btn"
              isDisabled={isBusy}
              onPress={discardDraft}
            >
              <FaTimes aria-hidden="true" />
              পরিবর্তন বাতিল
            </Button>
            <Button
              type="button"
              className="dash-setting-btn dash-setting-btn-primary"
              isDisabled={isBusy}
              isPending={isBusy}
              onPress={handleSave}
            >
              {!isBusy ? <FaSave aria-hidden="true" /> : null}
              {isBusy ? "সংরক্ষণ হচ্ছে..." : "পরিবর্তন সংরক্ষণ করুন"}
            </Button>
          </div>
        </div>
      ) : null}

      {savedPauses.length > 0 ? (
        <div className="dash-policy-banner" role="status">
          <FaExclamationTriangle aria-hidden="true" />
          <div>
            <b>পোর্টাল-ব্যাপী নিয়ন্ত্রণ এখন সক্রিয়</b>
            <p>
              {savedPauses.join(" ও ")} বন্ধ আছে। অ্যাডমিন অ্যাক্সেস সব সময়
              খোলা থাকবে; সাধারণ ব্যবহারকারীরা প্রযোজ্য সীমাবদ্ধতা দেখবেন।
            </p>
          </div>
        </div>
      ) : null}

      <div className="admin-settings-layout">
        <div className="admin-settings-main">
          {statsQuery.isPending ? (
            <MetricsSkeleton />
          ) : statsQuery.isError ? (
            <div className="dash-empty dash-empty-error admin-settings-metrics-error">
              ব্যবহারকারীর পরিসংখ্যান আনা যায়নি।
            </div>
          ) : (
            <div className="admin-settings-metrics">
              {METRICS.map(({ key, label, icon: Icon, href, tone }) => {
                const body = (
                  <>
                    <span
                      className={`admin-metric-icon${tone ? ` ${tone}` : ""}`}
                      aria-hidden="true"
                    >
                      <Icon />
                    </span>
                    <span className="admin-metric-body">
                      <b className="admin-metric-value">{bn(stats[key] ?? 0)}</b>
                      <span className="admin-metric-label">{label}</span>
                    </span>
                  </>
                );

                return href ? (
                  <Link key={key} href={href} className="admin-metric is-link">
                    {body}
                  </Link>
                ) : (
                  <div key={key} className="admin-metric">
                    {body}
                  </div>
                );
              })}
            </div>
          )}

          {settingsQuery.isError ? (
            <div className="dash-card">
              <div className="dash-card-pad">
                <div className="dash-empty dash-empty-error">
                  <p>
                    সিস্টেম সেটিংস আনা যায়নি। ইন্টারনেট সংযোগ পরীক্ষা করে আবার
                    চেষ্টা করুন।
                  </p>
                  <Button
                    type="button"
                    variant="secondary"
                    onPress={() => settingsQuery.refetch()}
                  >
                    আবার চেষ্টা করুন
                  </Button>
                </div>
              </div>
            </div>
          ) : settingsQuery.isPending ? (
            <ControlsSkeleton />
          ) : (
            <>
              <SettingsCard
                icon={FaGlobe}
                title="বিভাগীয় অ্যাক্সেস নিয়ন্ত্রণ"
                description="প্রয়োজনে পুরো পোর্টালের নিবন্ধন, রিপোর্ট জমা বা সম্পূর্ণ সাইট সাময়িকভাবে বন্ধ রাখুন।"
                badge="সকলের জন্য প্রযোজ্য"
              >
                <div className="dash-policy-note">
                  <FaLock aria-hidden="true" />
                  <p>
                    এই নিয়ন্ত্রণগুলো শুধু আপনার জন্য নয়। চালু করলে শিক্ষার্থী,
                    শিক্ষক ও মডারেটর—সবার ওপর সাথে সাথে প্রযোজ্য হবে। অ্যাডমিন
                    অ্যাক্সেস সব সময় চালু থাকবে।
                  </p>
                </div>

                <div className="admin-setting-block">
                  <ToggleRow
                    id="admin-maintenance-mode"
                    label="মেইনটেন্যান্স মোড"
                    description="চালু থাকলে অ্যাডমিন ছাড়া কেউ পোর্টাল ব্যবহার করতে পারবেন না। অ্যাডমিন ড্যাশবোর্ড ও লগইন সব সময় খোলা থাকবে।"
                    checked={form.accessControls.maintenanceMode}
                    disabled={isLocked}
                    onChange={(value) => setAccess("maintenanceMode", value)}
                  />

                  <div className="admin-setting-field">
                    <label
                      className="dash-setting-toggle-label"
                      htmlFor="admin-maintenance-message"
                    >
                      মেইনটেন্যান্স বার্তা (ঐচ্ছিক)
                    </label>
                    <span className="dash-setting-toggle-desc">
                      মেইনটেন্যান্স স্ক্রিনে ব্যবহারকারীরা এই বার্তাটি দেখবেন।
                    </span>
                    <textarea
                      id="admin-maintenance-message"
                      className="dash-setting-textarea"
                      rows={2}
                      maxLength={280}
                      placeholder="যেমন: সিস্টেম হালনাগাদের কারণে পোর্টাল সাময়িকভাবে বন্ধ আছে।"
                      value={form.accessControls.maintenanceMessage}
                      disabled={isLocked}
                      onChange={(event) =>
                        setAccess("maintenanceMessage", event.target.value)
                      }
                    />
                    <span className="dash-setting-hint">
                      {bn(form.accessControls.maintenanceMessage.length)}
                      /২৮০
                    </span>
                  </div>
                </div>

                <div className="admin-setting-block">
                  <ToggleRow
                    id="admin-pause-registrations"
                    label="নতুন নিবন্ধন সাময়িকভাবে বন্ধ"
                    description="চালু থাকলে নতুন কেউ অ্যাকাউন্ট খুলতে পারবে না। বিদ্যমান ব্যবহারকারীরা স্বাভাবিকভাবে লগইন করতে পারবেন।"
                    checked={form.accessControls.pauseRegistrations}
                    disabled={isLocked}
                    onChange={(value) =>
                      setAccess("pauseRegistrations", value)
                    }
                  />

                  <div className="admin-setting-field">
                    <label
                      className="dash-setting-toggle-label"
                      htmlFor="admin-registration-message"
                    >
                      নিবন্ধন বিরতির বার্তা (ঐচ্ছিক)
                    </label>
                    <span className="dash-setting-toggle-desc">
                      নিবন্ধন বন্ধ থাকলে ব্যবহারকারীরা এই বার্তাটি দেখবেন।
                    </span>
                    <textarea
                      id="admin-registration-message"
                      className="dash-setting-textarea"
                      rows={2}
                      maxLength={280}
                      placeholder="যেমন: সেমিস্টার আপডেটের কারণে নতুন নিবন্ধন সাময়িকভাবে বন্ধ আছে।"
                      value={form.accessControls.registrationPauseMessage}
                      disabled={isLocked}
                      onChange={(event) =>
                        setAccess(
                          "registrationPauseMessage",
                          event.target.value
                        )
                      }
                    />
                    <span className="dash-setting-hint">
                      {bn(form.accessControls.registrationPauseMessage.length)}
                      /২৮০
                    </span>
                  </div>

                  {moderatorRegistrationPaused &&
                  !form.accessControls.pauseRegistrations ? (
                    <p className="admin-setting-source-note">
                      <FaExclamationTriangle aria-hidden="true" />
                      মডারেটর প্যানেল থেকে নিবন্ধন বিরতি চালু আছে, তাই নতুন
                      নিবন্ধন এখনই বন্ধ থাকবে।
                    </p>
                  ) : null}
                </div>

                <div className="admin-setting-block">
                  <ToggleRow
                    id="admin-pause-reports"
                    label="রিপোর্ট জমা সাময়িকভাবে বন্ধ"
                    description="চালু থাকলে নতুন রিপোর্ট জমা নেওয়া হবে না। পুরোনো রিপোর্ট দেখা ও ব্যবস্থা নেওয়া চলবে।"
                    checked={form.accessControls.pauseReportSubmissions}
                    disabled={isLocked}
                    onChange={(value) =>
                      setAccess("pauseReportSubmissions", value)
                    }
                  />

                  {moderatorReportPaused &&
                  !form.accessControls.pauseReportSubmissions ? (
                    <p className="admin-setting-source-note">
                      <FaExclamationTriangle aria-hidden="true" />
                      মডারেটর প্যানেল থেকে রিপোর্ট জমা বন্ধ আছে, তাই নতুন
                      রিপোর্ট এখনই জমা নেওয়া হবে না।
                    </p>
                  ) : null}
                </div>

                {changes.length > 0 && isDirty ? (
                  <div
                    className="dash-policy-diff"
                    role="status"
                    aria-live="polite"
                  >
                    <b>সংরক্ষণ করলে যা ঘটবে</b>
                    <ul>
                      {changes.map((change) => (
                        <li key={change}>{change}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </SettingsCard>

              <SettingsCard
                icon={FaSlidersH}
                title="পোর্টাল ডিফল্ট"
                description="নতুন অ্যাকাউন্ট ও হোমপেজের আচরণ নিয়ন্ত্রণ করুন।"
                badge="নতুন অ্যাকাউন্ট ও হোমপেজ"
              >
                <ToggleRow
                  id="admin-notice-ticker"
                  label="হোমপেজের নোটিশ টিকার"
                  description="বন্ধ করলে ল্যান্ডিং পেজের চলমান নোটিশ বার দেখানো হবে না।"
                  checked={form.portalDefaults.noticeTickerEnabled}
                  disabled={isLocked}
                  onChange={(value) =>
                    setPortalDefault("noticeTickerEnabled", value)
                  }
                />

                <ToggleRow
                  id="admin-teacher-approval"
                  label="নতুন শিক্ষক অ্যাকাউন্টের অনুমোদন আবশ্যক"
                  description="চালু থাকলে নতুন শিক্ষক অ্যাকাউন্ট অনুমোদন না পাওয়া পর্যন্ত অপেক্ষমাণ থাকবে। বন্ধ করলে স্বয়ংক্রিয়ভাবে অনুমোদিত হবে।"
                  checked={form.portalDefaults.requireTeacherApproval}
                  disabled={isLocked}
                  onChange={(value) =>
                    setPortalDefault("requireTeacherApproval", value)
                  }
                />

                <p className="dash-settings-meta">
                  পরবর্তী নিবন্ধন থেকে এই নীতিমালা প্রযোজ্য হবে; বিদ্যমান
                  অ্যাকাউন্টের ভূমিকা বা অনুমোদন বদলাবে না।
                </p>
              </SettingsCard>

              <div className="admin-settings-audit">
                <FaHistory aria-hidden="true" />
                {savedAtLabel ? (
                  <span>
                    সর্বশেষ সংরক্ষণ: <b>{savedByName}</b> · {savedAtLabel}
                  </span>
                ) : (
                  <span>
                    এখনো কোনো কাস্টম সেটিংস সংরক্ষিত হয়নি — ডিফল্ট মান প্রযোজ্য।
                  </span>
                )}
              </div>
            </>
          )}

          <div className="admin-settings-health">
            <div className="dash-card">
              <div className="dash-card-pad">
                <div className="dash-settings-title-row admin-settings-card-title">
                  <h2 className="dash-card-title">সিস্টেম স্ট্যাটাস</h2>
                  <span className="admin-settings-inline-icon" aria-hidden="true">
                    <FaServer />
                  </span>
                </div>
                {healthQuery.isError ? (
                  <div className="dash-empty dash-empty-error">
                    সিস্টেম স্ট্যাটাস আনা যায়নি।
                  </div>
                ) : (
                  <div className="dash-detail-list">
                    <div className="dash-detail-row">
                      <span>API অবস্থা</span>
                      <b>
                        {healthQuery.isPending ? (
                          "লোড হচ্ছে…"
                        ) : (
                          <span
                            className={`badge ${
                              apiOk ? "badge-green" : "badge-red"
                            }`}
                          >
                            {apiOk ? "সক্রিয়" : health.status || "ত্রুটি"}
                          </span>
                        )}
                      </b>
                    </div>
                    <DetailRow
                      label="ডেটাবেস"
                      value={
                        healthQuery.isPending
                          ? "—"
                          : DB_LABELS[health.db] ?? health.db ?? "—"
                      }
                    />
                    <DetailRow
                      label="সার্ভার আপটাইম"
                      value={
                        healthQuery.isPending
                          ? "—"
                          : formatUptime(health.uptime)
                      }
                    />
                    <DetailRow
                      label="আপনার ভূমিকা"
                      value={user?.role ? ROLE_LABELS[user.role] ?? user.role : "অ্যাডমিন"}
                    />
                  </div>
                )}
              </div>
            </div>

            <div className="dash-card">
              <div className="dash-card-pad">
                <div className="dash-settings-title-row admin-settings-card-title">
                  <h2 className="dash-card-title">বিভাগের তথ্য</h2>
                  <span className="admin-settings-inline-icon" aria-hidden="true">
                    <FaUniversity />
                  </span>
                </div>
                <div className="dash-detail-list">
                  <DetailRow label="প্রতিষ্ঠান" value="সখিপুর সরকারি কলেজ" />
                  <DetailRow label="বিভাগ" value="সমাজকর্ম বিভাগ" />
                  <DetailRow label="ঠিকানা" value="সখিপুর, টাঙ্গাইল, ঢাকা" />
                </div>
              </div>
            </div>
          </div>
        </div>

        <aside className="admin-settings-side">
          <section className="dash-card">
            <div className="dash-card-pad">
              <h2 className="dash-card-title">আপনার অনুমতিসমূহ</h2>
              <ul className="dash-cap-list">
                {CAPABILITIES.map((item) => (
                  <li key={item}>
                    <FaCheck aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <p className="dash-settings-meta">
                এই ক্ষমতাগুলো শুধু অ্যাডমিন ভূমিকার জন্য প্রযোজ্য। সংবেদনশীল
                পরিবর্তনের আগে নিশ্চিত হয়ে সংরক্ষণ করুন।
              </p>
            </div>
          </section>

          <section className="dash-card">
            <div className="dash-card-pad">
              <h2 className="dash-card-title">দ্রুত লিংক</h2>
              <div className="dash-quick-links admin-quick-links">
                {QUICK_LINKS.map(({ href, label, icon: Icon }) => (
                  <Link key={href} href={href} className="dash-quick-link">
                    <Icon aria-hidden="true" />
                    {label}
                    <FaExternalLinkAlt
                      className="dash-quick-out"
                      aria-hidden="true"
                    />
                  </Link>
                ))}
              </div>
            </div>
          </section>
        </aside>
      </div>

      <ConfirmDialog
        isOpen={confirmOpen}
        onOpenChange={(open) => {
          if (isBusy) return;
          setConfirmOpen(open);
        }}
        status="warning"
        title="সিস্টেম-ব্যাপী পরিবর্তন সংরক্ষণ করবেন?"
        description={
          changes.length > 0
            ? `সংরক্ষণ করলে সাথে সাথে পুরো পোর্টালে প্রযোজ্য হবে: ${changes.join(
                "; "
              )}।`
            : "এই পরিবর্তনগুলো পুরো পোর্টালে প্রযোজ্য হবে।"
        }
        confirmLabel="হ্যাঁ, সংরক্ষণ করুন"
        cancelLabel="বাতিল"
        pendingLabel="সংরক্ষণ হচ্ছে..."
        isPending={isBusy}
        onConfirm={handleConfirmSave}
      />
    </div>
  );
}
