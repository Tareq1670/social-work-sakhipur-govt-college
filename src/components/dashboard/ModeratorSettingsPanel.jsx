"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  FaCheck,
  FaDesktop,
  FaExclamationTriangle,
  FaExternalLinkAlt,
  FaGlobe,
  FaLock,
  FaSave,
  FaTimes,
  FaUndoAlt,
} from "react-icons/fa";
import { Button, Skeleton } from "@heroui/react";
import { apiFetchAuthed } from "@/utils/api";
import { authClient } from "@/lib/auth-client";
import { ROLE_LABELS } from "@/utils/constants";
import { bn } from "@/utils/digits";
import { optimizedImageUrl } from "@/utils/image";
import AppSelect from "@/components/shared/AppSelect";
import ConfirmDialog from "@/components/shared/ConfirmDialog";

const DEFAULTS = {
  accessControls: {
    pauseRegistrations: false,
    registrationPauseMessage: "",
    pauseReportSubmissions: false,
  },
  workspace: {
    defaultLandingRoute: "/dashboard/moderator",
  },
};

// The same three keys the server mirrors onto every moderator document.
const ACCESS_KEYS = [
  "pauseRegistrations",
  "registrationPauseMessage",
  "pauseReportSubmissions",
];

const LANDING_ROUTE_OPTIONS = [
  { value: "/dashboard/moderator", label: "ওভারভিউ" },
  { value: "/dashboard/moderator/approvals", label: "শিক্ষক অনুমোদন" },
  { value: "/dashboard/moderator/reports", label: "রিপোর্ট" },
  { value: "/dashboard/moderator/notices", label: "সব নোটিশ" },
];

const CAPABILITIES = [
  "শিক্ষক নিবন্ধন অনুমোদন বা প্রত্যাখ্যান করা",
  "শিক্ষার্থী ও শিক্ষকদের তালিকা ও প্রোফাইল দেখা",
  "শিক্ষার্থী ও শিক্ষকদের ব্লক বা আনব্লক করা",
  "শিক্ষার্থীদের বিরুদ্ধে রিপোর্ট তৈরি ও সব রিপোর্ট দেখা",
  "নিজের নোটিশ, অ্যাসাইনমেন্ট ও ব্লগ ব্যবস্থাপনা",
  "বিভাগীয় তথ্য ও শিক্ষক তালিকা সম্পাদনা",
];

function normalizeSettings(data) {
  const src = data && typeof data === "object" ? data : {};
  return {
    accessControls: {
      pauseRegistrations:
        src.accessControls?.pauseRegistrations ??
        DEFAULTS.accessControls.pauseRegistrations,
      registrationPauseMessage:
        src.accessControls?.registrationPauseMessage ??
        DEFAULTS.accessControls.registrationPauseMessage,
      pauseReportSubmissions:
        src.accessControls?.pauseReportSubmissions ??
        DEFAULTS.accessControls.pauseReportSubmissions,
    },
    workspace: {
      defaultLandingRoute:
        src.workspace?.defaultLandingRoute ??
        DEFAULTS.workspace.defaultLandingRoute,
    },
  };
}

// Send only what changed. The shared pause keys are therefore the only ones
// that can overwrite another moderator's concurrent edit on the server.
function buildPatch(saved, next) {
  const patch = {};

  const access = {};
  for (const key of ACCESS_KEYS) {
    if (next.accessControls[key] !== saved.accessControls[key]) {
      access[key] = next.accessControls[key];
    }
  }
  if (Object.keys(access).length > 0) patch.accessControls = access;

  if (
    next.workspace.defaultLandingRoute !== saved.workspace.defaultLandingRoute
  ) {
    patch.workspace = {
      defaultLandingRoute: next.workspace.defaultLandingRoute,
    };
  }

  return patch;
}

// Plain-language list of the department-wide effects a save would trigger.
function describeGlobalChanges(saved, next) {
  const changes = [];
  if (saved.accessControls.pauseRegistrations !== next.accessControls.pauseRegistrations) {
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
        ? "রিপোর্ট জমা বন্ধ হবে"
        : "রিপোর্ট জমা আবার চালু হবে"
    );
  }
  if (
    saved.accessControls.registrationPauseMessage !==
    next.accessControls.registrationPauseMessage
  ) {
    changes.push("নিবন্ধন বিরতির বার্তা বদলাবে");
  }
  return changes;
}

function ToggleRow({ label, description, checked, onChange, disabled, id }) {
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

function SettingsSkeleton() {
  return (
    <div className="dash-settings-layout" aria-hidden="true">
      <div className="dash-settings-main">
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
      </div>
      <div className="dash-settings-side">
        {[0, 1].map((index) => (
          <div className="dash-card" key={index}>
            <div className="dash-card-pad">
              <Skeleton className="h-4 w-32 max-w-full rounded" />
              <Skeleton className="mt-4 h-12 w-full rounded-lg" />
              <Skeleton className="mt-3 h-3 w-full rounded" />
              <Skeleton className="mt-2 h-3 w-5/6 rounded" />
              {index === 1 ? (
                <>
                  <Skeleton className="mt-2 h-3 w-4/5 rounded" />
                  <Skeleton className="mt-2 h-3 w-3/4 rounded" />
                </>
              ) : null}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ModeratorSettingsPanel() {
  const queryClient = useQueryClient();
  const { data: session } = authClient.useSession();
  const user = session?.user ?? null;

  const [draft, setDraft] = useState(null);
  const [resetOpen, setResetOpen] = useState(false);
  const [confirmSaveOpen, setConfirmSaveOpen] = useState(false);

  const settingsQuery = useQuery({
    queryKey: ["moderator-settings"],
    queryFn: () => apiFetchAuthed("/api/moderator/settings"),
    staleTime: 30 * 1000,
  });

  const serverSettings = useMemo(
    () =>
      settingsQuery.data?.data
        ? normalizeSettings(settingsQuery.data.data)
        : null,
    [settingsQuery.data]
  );

  useEffect(() => {
    const route = serverSettings?.workspace?.defaultLandingRoute;
    if (route && typeof window !== "undefined") {
      window.localStorage.setItem("mod.defaultLandingRoute", route);
    }
  }, [serverSettings]);

  const form = draft ?? serverSettings ?? DEFAULTS;
  const isDirty =
    draft !== null &&
    serverSettings !== null &&
    (draft.workspace.defaultLandingRoute !==
      serverSettings.workspace.defaultLandingRoute ||
      ACCESS_KEYS.some(
        (key) =>
          draft.accessControls[key] !== serverSettings.accessControls[key]
      ));

  const dirtyCount = useMemo(() => {
    if (!draft || !serverSettings) return 0;
    let count = 0;
    for (const key of ACCESS_KEYS) {
      if (draft.accessControls[key] !== serverSettings.accessControls[key]) {
        count += 1;
      }
    }
    if (
      draft.workspace.defaultLandingRoute !==
      serverSettings.workspace.defaultLandingRoute
    ) {
      count += 1;
    }
    return count;
  }, [draft, serverSettings]);

  const globalChanges = useMemo(
    () => (serverSettings ? describeGlobalChanges(serverSettings, form) : []),
    [serverSettings, form]
  );

  const shared = settingsQuery.data?.data?.shared ?? {
    registrationPaused: false,
    reportSubmissionsPaused: false,
    registrationPausedBy: null,
    reportSubmissionsPausedBy: null,
  };

  const registrationLockedByAdmin = shared.registrationPausedBy === "admin";
  const reportsLockedByAdmin = shared.reportSubmissionsPausedBy === "admin";

  const saveMutation = useMutation({
    mutationFn: (payload) =>
      apiFetchAuthed("/api/moderator/settings", {
        method: "PUT",
        body: JSON.stringify(payload),
      }),
    onSuccess: (res) => {
      setDraft(null);
      setConfirmSaveOpen(false);
      queryClient.setQueryData(["moderator-settings"], {
        success: true,
        message: res?.message,
        data: res?.data,
      });
      queryClient.invalidateQueries({ queryKey: ["moderator-settings"] });
      toast.success(res?.message || "সেটিংস সফলভাবে সংরক্ষণ করা হয়েছে।");
    },
    onError: (error) => {
      setConfirmSaveOpen(false);
      toast.error(error?.message || "সেটিংস সংরক্ষণ করা যায়নি।");
    },
  });

  const resetMutation = useMutation({
    mutationFn: () =>
      apiFetchAuthed("/api/moderator/settings/reset", { method: "POST" }),
    onSuccess: (res) => {
      setDraft(null);
      setResetOpen(false);
      queryClient.setQueryData(["moderator-settings"], {
        success: true,
        message: res?.message,
        data: res?.data,
      });
      queryClient.invalidateQueries({ queryKey: ["moderator-settings"] });
      toast.success(res?.message || "সেটিংস ডিফল্ট মানে ফিরিয়ে দেওয়া হয়েছে।");
    },
    onError: (error) => {
      toast.error(error?.message || "সেটিংস রিসেট করা যায়নি।");
    },
  });

  const isBusy = saveMutation.isPending || resetMutation.isPending;
  const isLocked = isBusy || settingsQuery.isPending;

  const updateDraft = (updater) => {
    setDraft((prev) => updater(prev ?? serverSettings ?? DEFAULTS));
  };

  const setAccess = (key, value) => {
    updateDraft((base) => ({
      ...base,
      accessControls: { ...base.accessControls, [key]: value },
    }));
  };

  const discardDraft = () => {
    setDraft(null);
    setConfirmSaveOpen(false);
  };

  const handleSave = () => {
    if (!isDirty || isBusy || !serverSettings) return;
    const patch = buildPatch(serverSettings, form);
    if (Object.keys(patch).length === 0) return;
    // Department-wide changes get an explicit confirmation before persisting.
    if (patch.accessControls) {
      setConfirmSaveOpen(true);
      return;
    }
    saveMutation.mutate(patch);
  };

  const handleConfirmSave = () => {
    if (!serverSettings) return;
    const patch = buildPatch(serverSettings, form);
    if (Object.keys(patch).length === 0) {
      setConfirmSaveOpen(false);
      return;
    }
    saveMutation.mutate(patch);
  };

  const savedPauses = [
    shared.registrationPaused ? "নতুন নিবন্ধন" : null,
    shared.reportSubmissionsPaused ? "রিপোর্ট জমা" : null,
  ].filter(Boolean);

  const initial = (user?.name ?? "?").trim().charAt(0) || "?";

  return (
    <>
      <div className="dash-page-head dash-head-row">
        <div>
          <h1>মডারেটর সেটিংস</h1>
          <p>
            আপনার ব্যক্তিগত পছন্দ এবং বিভাগীয় অ্যাক্সেস নিয়ন্ত্রণ এক জায়গায়
            দেখুন ও পরিচালনা করুন।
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
        <div className="dash-settings-actionbar" role="region" aria-label="অসংরক্ষিত পরিবর্তন">
          <div className="dash-settings-actionbar-copy">
            <b>অসংরক্ষিত পরিবর্তন</b>
            <span>
              {globalChanges.length > 0
                ? "সংরক্ষণ করলে পরিবর্তনগুলো পুরো বিভাগে প্রযোজ্য হবে।"
                : "শুধু আপনার ব্যক্তিগত পছন্দ বদলাবে।"}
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
              variant="secondary"
              className="dash-setting-btn"
              isDisabled={isBusy}
              onPress={() => setResetOpen(true)}
            >
              <FaUndoAlt aria-hidden="true" />
              ডিফল্টে ফিরুন
            </Button>
            <Button
              type="button"
              className="dash-setting-btn dash-setting-btn-primary"
              isDisabled={isBusy}
              isPending={saveMutation.isPending}
              onPress={handleSave}
            >
              {!saveMutation.isPending ? <FaSave aria-hidden="true" /> : null}
              {saveMutation.isPending
                ? "সংরক্ষণ হচ্ছে..."
                : "পরিবর্তন সংরক্ষণ করুন"}
            </Button>
          </div>
        </div>
      ) : null}

      {savedPauses.length > 0 ? (
        <div className="dash-policy-banner" role="status">
          <FaExclamationTriangle aria-hidden="true" />
          <div>
            <b>বিভাগীয় বিরতি এখন সক্রিয়</b>
            <p>
              {savedPauses.join(" ও ")} বন্ধ আছে। এটি পুরো পোর্টালে প্রযোজ্য —
              বিরতি তুলতে নিচের সুইচ বন্ধ করে সংরক্ষণ করুন।
            </p>
          </div>
        </div>
      ) : null}

      {settingsQuery.isError ? (
        <div className="dash-card">
          <div className="dash-card-pad">
            <div className="dash-empty dash-empty-error">
              <p>
                সেটিংস আনা যায়নি। ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।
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
        <SettingsSkeleton />
      ) : (
        <div className="dash-settings-layout">
          <div className="dash-settings-main">
            <SettingsCard
              icon={FaDesktop}
              title="ব্যক্তিগত ওয়ার্কস্পেস"
              description="শুধু আপনার জন্য প্রযোজ্য — অন্য মডারেটরের ড্যাশবোর্ড বদলাবে না।"
            >
              <div className="dash-setting-field">
                <div className="dash-setting-toggle-copy">
                  <span className="dash-setting-toggle-label">
                    ড্যাশবোর্ড খুললে প্রথমে দেখাবে
                  </span>
                  <span className="dash-setting-toggle-desc">
                    লগইনের পর মডারেটর ড্যাশবোর্ডে ঢুকলে কোন পেজটি আগে খুলবে।
                  </span>
                </div>
                <div className="dash-setting-control">
                  <AppSelect
                    ariaLabel="ডিফল্ট ল্যান্ডিং রুট"
                    value={form.workspace.defaultLandingRoute}
                    onChange={(value) =>
                      updateDraft((base) => ({
                        ...base,
                        workspace: { defaultLandingRoute: value },
                      }))
                    }
                    items={LANDING_ROUTE_OPTIONS}
                    isDisabled={isLocked}
                  />
                </div>
              </div>
            </SettingsCard>

            <SettingsCard
              icon={FaGlobe}
              title="বিভাগীয় অ্যাক্সেস নিয়ন্ত্রণ"
              description="প্রয়োজনে পুরো পোর্টালের নিবন্ধন বা রিপোর্ট জমা সাময়িকভাবে বন্ধ রাখুন।"
              badge="সকলের জন্য প্রযোজ্য"
            >
              <div className="dash-policy-note">
                <FaLock aria-hidden="true" />
                <p>
                  এই নিয়ন্ত্রণগুলো শুধু আপনার জন্য নয়। চালু করলে সব
                  শিক্ষার্থী, শিক্ষক ও মডারেটরের ওপর সাথে সাথে প্রযোজ্য হবে,
                  তাই নিশ্চিত হয়ে তারপর সংরক্ষণ করুন।
                </p>
              </div>

              <ToggleRow
                id="access-pause-reg"
                label="নতুন নিবন্ধন সাময়িকভাবে বন্ধ"
                description="চালু থাকলে নতুন কেউ এই পোর্টালে অ্যাকাউন্ট খুলতে পারবে না। বিদ্যমান ব্যবহারকারীরা স্বাভাবিকভাবে লগইন করতে পারবেন।"
                checked={form.accessControls.pauseRegistrations}
                disabled={isLocked || registrationLockedByAdmin}
                onChange={(value) => setAccess("pauseRegistrations", value)}
              />

              {registrationLockedByAdmin ? (
                <p className="dash-settings-meta">
                  নিবন্ধন বিরতি অ্যাডমিন সেটিংস থেকে নিয়ন্ত্রিত হচ্ছে। পরিবর্তন
                  করতে অ্যাডমিনের সাথে যোগাযোগ করুন।
                </p>
              ) : null}

              <div className="dash-setting-field dash-setting-field-stack">
                <label
                  className="dash-setting-toggle-label"
                  htmlFor="pause-reg-message"
                >
                  নিবন্ধন বিরতির বার্তা (ঐচ্ছিক)
                </label>
                <span className="dash-setting-toggle-desc">
                  নিবন্ধন বন্ধ থাকলে ব্যবহারকারীরা এই বার্তাটি দেখবেন। খালি
                  রাখলে সাধারণ বার্তা দেখানো হবে।
                </span>
                <textarea
                  id="pause-reg-message"
                  className="dash-setting-textarea"
                  rows={3}
                  maxLength={280}
                  placeholder="যেমন: সেমিস্টার আপডেটের কারণে নতুন নিবন্ধন সাময়িকভাবে বন্ধ আছে।"
                  value={form.accessControls.registrationPauseMessage}
                  disabled={isLocked}
                  onChange={(event) =>
                    setAccess("registrationPauseMessage", event.target.value)
                  }
                />
                <span className="dash-setting-hint">
                  {bn(form.accessControls.registrationPauseMessage.length)}
                  /২৮০
                </span>
              </div>

              <ToggleRow
                id="access-pause-report"
                label="রিপোর্ট জমা সাময়িকভাবে বন্ধ"
                description="চালু থাকলে নতুন রিপোর্ট জমা নেওয়া হবে না। পুরোনো রিপোর্ট দেখা ও ব্যবস্থা নেওয়া চলবে।"
                checked={form.accessControls.pauseReportSubmissions}
                disabled={isLocked || reportsLockedByAdmin}
                onChange={(value) =>
                  setAccess("pauseReportSubmissions", value)
                }
              />

              {reportsLockedByAdmin ? (
                <p className="dash-settings-meta">
                  রিপোর্ট জমা বন্ধ রাখা হয়েছে অ্যাডমিন সেটিংস থেকে। পরিবর্তন
                  করতে অ্যাডমিনের সাথে যোগাযোগ করুন।
                </p>
              ) : null}

              {globalChanges.length > 0 && isDirty ? (
                <div className="dash-policy-diff" role="status" aria-live="polite">
                  <b>সংরক্ষণ করলে যা ঘটবে</b>
                  <ul>
                    {globalChanges.map((change) => (
                      <li key={change}>{change}</li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </SettingsCard>
          </div>

          <aside className="dash-settings-side">
            <section className="dash-card">
              <div className="dash-card-pad">
                <h2 className="dash-card-title">আপনার অ্যাকাউন্ট</h2>

                <div className="dash-settings-account">
                  <span className="dash-settings-avatar">
                    {user?.avatar ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={optimizedImageUrl(user.avatar, 128)}
                        alt={user.name || "প্রোফাইল ছবি"}
                        loading="lazy"
                        decoding="async"
                      />
                    ) : (
                      <span aria-hidden="true">{initial}</span>
                    )}
                  </span>
                  <div className="dash-settings-account-copy">
                    <b>{user?.name ?? "লোড হচ্ছে..."}</b>
                    <span>{user?.email ?? ""}</span>
                  </div>
                </div>

                <span className="dash-scope-badge">
                  {ROLE_LABELS.moderator}
                </span>

                <div className="dash-settings-links">
                  <Link href="/profile" className="dash-settings-link">
                    প্রোফাইল দেখুন
                    <FaExternalLinkAlt aria-hidden="true" />
                  </Link>
                  <Link href="/profile/edit" className="dash-settings-link">
                    প্রোফাইল ও পাসওয়ার্ড সম্পাদনা
                    <FaExternalLinkAlt aria-hidden="true" />
                  </Link>
                </div>

                <p className="dash-settings-meta">
                  পাসওয়ার্ড পরিবর্তন ও সক্রিয় সেশন দেখা যায় “প্রোফাইল
                  সম্পাদনা” পেজে।
                </p>
              </div>
            </section>

            <section className="dash-card">
              <div className="dash-card-pad">
                <h2 className="dash-card-title">আপনার অনুমতি</h2>
                <ul className="dash-cap-list">
                  {CAPABILITIES.map((item) => (
                    <li key={item}>
                      <FaCheck aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <p className="dash-settings-meta">
                  ভূমিকা পরিবর্তন, হিরো স্লাইডার ও ক্লাস রুটিন তৈরি শুধু
                  অ্যাডমিনের ক্ষমতা।
                </p>
              </div>
            </section>
          </aside>
        </div>
      )}

      <ConfirmDialog
        isOpen={resetOpen}
        onOpenChange={setResetOpen}
        status="warning"
        title="সব সেটিংস ডিফল্টে ফিরাবেন?"
        description="আপনার ল্যান্ডিং রুট ডিফল্ট হবে এবং বিভাগীয় নিবন্ধন ও রিপোর্ট বিরতি চালু থাকলে তুলে নেওয়া হবে। এই পরিবর্তন পুরো পোর্টালে প্রযোজ্য।"
        confirmLabel="ডিফল্টে ফিরুন"
        cancelLabel="বাতিল"
        pendingLabel="রিসেট হচ্ছে..."
        isPending={resetMutation.isPending}
        onConfirm={() => resetMutation.mutate()}
      />

      <ConfirmDialog
        isOpen={confirmSaveOpen}
        onOpenChange={setConfirmSaveOpen}
        status="warning"
        title="বিভাগীয় পরিবর্তন সংরক্ষণ করবেন?"
        description={
          globalChanges.length > 0
            ? `সংরক্ষণ করলে সাথে সাথে পুরো পোর্টালে প্রযোজ্য হবে: ${globalChanges.join(
                "; "
              )}।`
            : ""
        }
        confirmLabel="হ্যাঁ, সংরক্ষণ করুন"
        cancelLabel="বাতিল"
        pendingLabel="সংরক্ষণ হচ্ছে..."
        isPending={saveMutation.isPending}
        onConfirm={handleConfirmSave}
      />
    </>
  );
}
