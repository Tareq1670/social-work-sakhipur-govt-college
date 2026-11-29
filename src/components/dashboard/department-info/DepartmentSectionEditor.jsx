"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useMutation } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { Button } from "@heroui/react";
import {
  FaArrowLeft,
  FaArrowRight,
  FaCheckCircle,
  FaChevronDown,
  FaClock,
  FaExclamationCircle,
  FaExternalLinkAlt,
  FaEye,
  FaHistory,
  FaInfoCircle,
  FaLayerGroup,
  FaSave,
  FaUndo,
} from "react-icons/fa";
import DepartmentField from "@/components/dashboard/department-info/DepartmentField";
import PreviewModal from "@/components/dashboard/department-info/PreviewModal";
import LivePreview from "@/components/dashboard/department-info/LivePreview";
import {
  clearDraft,
  readDraft,
  useAutoSave,
} from "@/components/dashboard/department-info/AutoSaveManager";
import {
  flattenDoc,
  pickSectionValues,
  useDepartmentInfo,
} from "@/components/dashboard/department-info/DepartmentInfoProvider";
import { formatDate } from "@/components/portal/DepartmentSection";
import { apiFetchAuthed } from "@/utils/api";
import {
  DEPT_SECTIONS,
  countFieldValue,
  sectionFields,
  sectionStats,
} from "@/utils/departmentInfo";
import { ROLE_LABELS } from "@/utils/constants";
import { bn } from "@/utils/digits";

const PREVIEW_PREFERENCE_KEY = "dept-info-preview";

const sectionDirty = (section, values, baseline) =>
  sectionFields(section).some(
    (field) =>
      JSON.stringify(values?.[field.name]) !==
      JSON.stringify(baseline?.[field.name])
  );

const formatTime = (value) => {
  if (!value) return "";
  try {
    return new Intl.DateTimeFormat("bn-BD", {
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(value));
  } catch {
    return "";
  }
};

export default function DepartmentSectionEditor({ sectionId, basePath }) {
  const section = DEPT_SECTIONS.find((entry) => entry.id === sectionId);
  const { query } = useDepartmentInfo();

  if (!section) {
    return (
      <div className="rounded-2xl border border-[var(--c-line)] bg-white p-8 text-center shadow-sm">
        <FaInfoCircle className="mx-auto text-2xl text-[var(--c-muted)]" aria-hidden="true" />
        <p className="mt-3 text-sm font-bold text-[var(--c-primary)]">
          এই অংশটি পাওয়া যায়নি।
        </p>
        <Link
          className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-[var(--c-primary)] px-4 text-sm font-bold text-white transition hover:bg-[var(--c-primary-deep)]"
          href={`${basePath}/department-info`}
        >
          সব অংশ দেখুন
        </Link>
      </div>
    );
  }

  if (query.isPending) return <SectionSkeleton />;

  if (query.isError) {
    return (
      <div className="rounded-2xl border border-[var(--c-danger-line)] bg-white p-8 text-center shadow-sm">
        <p className="text-sm font-bold text-[var(--c-danger-text)]">
          {query.error?.message || "বিভাগ পরিচিতি লোড করা যায়নি।"}
        </p>
        <button
          type="button"
          className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-[var(--c-primary)] px-4 text-sm font-bold text-white"
          onClick={() => query.refetch()}
        >
          আবার চেষ্টা করুন
        </button>
      </div>
    );
  }

  return <SectionForm section={section} basePath={basePath} />;
}

function SectionSkeleton() {
  return (
    <div className="space-y-5" aria-hidden="true">
      <div className="h-32 animate-pulse rounded-2xl border border-[var(--c-line)] bg-white" />
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-5">
          {Array.from({ length: 2 }).map((_, index) => (
            <div
              key={index}
              className="h-64 animate-pulse rounded-2xl border border-[var(--c-line)] bg-white"
            />
          ))}
        </div>
        <div className="hidden h-96 animate-pulse rounded-2xl border border-[var(--c-line)] bg-white xl:block" />
      </div>
    </div>
  );
}

function SectionForm({ section, basePath }) {
  const { values, applyDoc, doc } = useDepartmentInfo();

  const incoming = useMemo(
    () => pickSectionValues(section, values),
    [section, values]
  );
  const incomingKey = JSON.stringify(incoming);

  const [form, setForm] = useState(incoming);
  const [baseline, setBaseline] = useState(incoming);
  const [seed, setSeed] = useState(incomingKey);
  const [draftRestored, setDraftRestored] = useState(false);

  // Recover a draft only after mount. The server has no localStorage, so
  // restoring it inside a state initializer would hydrate a different tree
  // (different field values plus an extra banner) than React rendered.
  useEffect(() => {
    const draft = readDraft(section.id);
    if (!draft?.data) return;
    if (JSON.stringify(draft.data) === incomingKey) {
      // Nothing to recover — drop the redundant copy.
      clearDraft(section.id);
      return;
    }
    // One-shot hand-off from browser storage into React state; there is no
    // render-time alternative that keeps SSR and hydration identical.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setForm(draft.data);
    setDraftRestored(true);
    // `incomingKey` is fixed for this mount: SectionForm only renders once the
    // provider has fetched the document.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [section.id]);

  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewEnabled, setPreviewEnabled] = useState(true);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [openGroups, setOpenGroups] = useState(() => {
    const initial = {};
    section.groups.forEach((group, index) => {
      initial[group.title] = index === 0;
    });
    return initial;
  });

  // The preview preference lives in this browser only, so it cannot be read
  // during SSR — apply it once the browser takes over.
  useEffect(() => {
    try {
      if (window.localStorage.getItem(PREVIEW_PREFERENCE_KEY) === "off") {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setPreviewEnabled(false);
      }
    } catch {
      // ignore unavailable storage
    }
  }, []);

  const dirty = useMemo(
    () => sectionDirty(section, form, baseline),
    [section, form, baseline]
  );

  const { savedAt, discardDraft } = useAutoSave(section.id, form, dirty);

  // Adopt a server-side update only while the page is clean. Unsaved local work
  // is never thrown away by a background refetch.
  if (incomingKey !== seed) {
    setSeed(incomingKey);
    if (!dirty) {
      setForm(incoming);
      setBaseline(incoming);
      setDraftRestored(false);
    }
  }

  useEffect(() => {
    if (!dirty) return;
    const warn = (event) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const mutation = useMutation({
    mutationFn: async (payload) => {
      const res = await apiFetchAuthed("/api/department-info", {
        method: "PUT",
        body: JSON.stringify(payload),
      });
      if (!res.success) throw new Error(res.message);
      return res;
    },
    onSuccess: (res) => {
      const saved = pickSectionValues(section, flattenDoc(res.data));
      setForm(saved);
      setBaseline(saved);
      setSeed(JSON.stringify(saved));
      setDraftRestored(false);
      applyDoc(res.data);
      discardDraft();
      toast.success(`${section.label} অংশ সংরক্ষণ করা হয়েছে।`, {
        icon: "✅",
        duration: 3000,
      });
    },
    onError: (err) =>
      toast.error(err?.message || "সংরক্ষণ করা যায়নি।", {
        icon: "❌",
        duration: 4000,
      }),
  });

  const setField = (name, value) =>
    setForm((prev) => ({ ...prev, [name]: value }));

  const handleSave = () => {
    const payload = {};
    for (const field of sectionFields(section)) {
      payload[field.name] = form[field.name];
    }
    mutation.mutate(payload);
  };

  const handleReset = () => setForm(baseline);

  const handleDiscardDraft = () => {
    discardDraft();
    clearDraft(section.id);
    setForm(incoming);
    setBaseline(incoming);
    setSeed(incomingKey);
    setDraftRestored(false);
    toast("খসড়া বাতিল করা হয়েছে। সার্ভারের সংরক্ষিত তথ্য দেখানো হচ্ছে।", {
      icon: "↩️",
      duration: 3500,
    });
  };

  const togglePreview = () => {
    setPreviewEnabled((previous) => {
      const next = !previous;
      try {
        window.localStorage.setItem(
          PREVIEW_PREFERENCE_KEY,
          next ? "on" : "off"
        );
      } catch {
        // ignore unavailable storage
      }
      return next;
    });
  };

  const toggleGroup = (title) =>
    setOpenGroups((previous) => ({
      ...previous,
      [title]: !previous[title],
    }));

  const allGroupsOpen = section.groups.every(
    (group) => openGroups[group.title]
  );

  const toggleAllGroups = () =>
    setOpenGroups(
      Object.fromEntries(
        section.groups.map((group) => [group.title, !allGroupsOpen])
      )
    );

  const groupStats = useMemo(
    () =>
      section.groups.map((group) => {
        let filled = 0;
        for (const field of group.fields) {
          if (countFieldValue(field, form[field.name]) > 0) filled += 1;
        }
        return { filled, total: group.fields.length };
      }),
    [section, form]
  );

  const stats = useMemo(() => sectionStats(section, form), [section, form]);
  const sectionIndex = DEPT_SECTIONS.findIndex(
    (entry) => entry.id === section.id
  );
  const previous = DEPT_SECTIONS[sectionIndex - 1];
  const next = DEPT_SECTIONS[sectionIndex + 1];
  const percent = stats.total
    ? Math.round((stats.filled / stats.total) * 100)
    : 0;
  const complete = stats.total > 0 && stats.filled === stats.total;
  const updatedBy = doc?.lastUpdatedBy;

  return (
    <div className="space-y-4 sm:space-y-5">
      <header className="dpi-section-hero" aria-labelledby="dpi-section-title">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0 max-w-2xl">
            <span className="dpi-step-pill">
              ধাপ {bn(sectionIndex + 1)} / {bn(DEPT_SECTIONS.length)}
            </span>
            <h2
              id="dpi-section-title"
              className="mt-2 text-[clamp(1.3rem,2.4vw,1.65rem)] font-extrabold leading-tight text-[var(--c-primary)]"
            >
              {section.label}
            </h2>
            <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--c-muted)]">
              {section.blurb}
            </p>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold ${
                  complete
                    ? "border-[var(--c-success-line)] bg-[var(--c-accent-soft)] text-[var(--c-success-text)]"
                    : "border-[var(--c-line)] bg-[var(--c-bg)] text-[var(--c-muted)]"
                }`}
              >
                {complete ? (
                  <FaCheckCircle aria-hidden="true" />
                ) : (
                  <FaExclamationCircle aria-hidden="true" />
                )}
                {bn(stats.filled)} / {bn(stats.total)} ঘর
              </span>
              <span className="text-[11px] font-bold text-[var(--c-muted)]">
                {bn(percent)}% সম্পূর্ণ
              </span>
              <button
                type="button"
                className="dpi-history-btn"
                aria-expanded={historyOpen}
                aria-controls="dpi-history-panel"
                onClick={() => setHistoryOpen((open) => !open)}
              >
                <FaHistory aria-hidden="true" />
                হালনাগাদের তথ্য
              </button>
            </div>

            {historyOpen ? (
              <div id="dpi-history-panel" className="dpi-history-panel" role="status">
                {updatedBy?.at ? (
                  <>
                    <p>
                      সর্বশেষ সংরক্ষণ: <b>{formatDate(updatedBy.at)}</b>
                      {formatTime(updatedBy.at) ? (
                        <span className="text-[var(--c-muted)]"> • {formatTime(updatedBy.at)}</span>
                      ) : null}
                    </p>
                    <p className="text-[var(--c-muted)]">
                      করেছেন {updatedBy.name || "একজন ব্যবহারকারী"}
                      {updatedBy.role ? ` (${ROLE_LABELS[updatedBy.role] ?? updatedBy.role})` : ""}
                    </p>
                    <p className="text-[var(--c-muted)]">
                      প্রতিটি সংরক্ষণ আগের সংস্করণটি প্রতিস্থাপন করে; অসম্পূর্ণ
                      খসড়া শুধু এই ব্রাউজারে জমা থাকে।
                    </p>
                  </>
                ) : (
                  <p className="text-[var(--c-muted)]">
                    এখনো কোনো তথ্য সংরক্ষণ করা হয়নি। প্রথম সংরক্ষণের পর এখানে
                    তারিখ, সময় ও ব্যক্তির নাম দেখা যাবে।
                  </p>
                )}
              </div>
            ) : null}
          </div>

          <div className="dpi-section-actions">
            <button
              type="button"
              role="switch"
              aria-checked={previewEnabled}
              onClick={togglePreview}
              className={`dpi-preview-toggle${previewEnabled ? " is-on" : ""}`}
            >
              <span className="dpi-switch-track" aria-hidden="true">
                <span className="dpi-switch-thumb" />
              </span>
              লাইভ প্রিভিউ
            </button>
            <span className="xl:hidden">
              <Button
                variant="tertiary"
                onPress={() => setPreviewOpen(true)}
                className="dpi-action-btn"
              >
                <FaEye aria-hidden="true" />
                প্রিভিউ
              </Button>
            </span>
            <a
              className="dpi-action-btn"
              href={`/department-info#${section.id}`}
              target="_blank"
              rel="noreferrer"
            >
              <FaExternalLinkAlt aria-hidden="true" />
              পাবলিক পাতায়
            </a>
          </div>
        </div>

        <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-[var(--c-line)]">
          <span
            className="block h-full rounded-full bg-[var(--c-accent)] transition-[width] duration-300"
            style={{ width: `${percent}%` }}
          />
        </div>
      </header>

      {draftRestored ? (
        <div className="dpi-draft-banner" role="status">
          <span className="dpi-draft-icon" aria-hidden="true">
            <FaHistory />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[12.5px] font-extrabold text-[var(--c-primary)]">
              আপনার আগের অসম্পূর্ণ সম্পাদনা একটি খসড়া হিসেবে পাওয়া গেছে
            </p>
            <p className="mt-0.5 text-[11.5px] leading-relaxed text-[var(--c-muted)]">
              এটি এখনো সার্ভারে সংরক্ষিত হয়নি — সংরক্ষণ করুন, নয়তো বাতিল করে
              সার্ভারের সর্বশেষ তথ্য দেখুন।
            </p>
          </div>
          <button
            type="button"
            className="dpi-draft-discard"
            onClick={handleDiscardDraft}
          >
            খসড়া বাতিল
          </button>
        </div>
      ) : null}

      <div
        className={`grid grid-cols-1 gap-4 sm:gap-5 ${
          previewEnabled ? "xl:grid-cols-[minmax(0,1fr)_360px]" : ""
        }`}
      >
        <main className="min-w-0 space-y-4 sm:space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="dpi-groups-label">
              <FaLayerGroup aria-hidden="true" />
              {bn(section.groups.length)}টি ভাগে সাজানো
            </p>
            <button
              type="button"
              className="dpi-groups-toggle"
              onClick={toggleAllGroups}
            >
              <FaChevronDown
                className={allGroupsOpen ? "rotate-180 transition-transform" : "transition-transform"}
                aria-hidden="true"
              />
              {allGroupsOpen ? "সব বন্ধ করুন" : "সব খুলুন"}
            </button>
          </div>

          {section.groups.map((group, groupIndex) => {
            const isOpen = Boolean(openGroups[group.title]);
            const stat = groupStats[groupIndex];
            const panelId = `dpi-group-${section.id}-${groupIndex}`;
            const groupComplete = stat.total > 0 && stat.filled === stat.total;

            return (
              <section
                key={group.title}
                className={`dpi-group${isOpen ? " is-open" : ""}`}
              >
                <h3>
                  <button
                    type="button"
                    className="dpi-group-head"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggleGroup(group.title)}
                  >
                    <span className="dpi-group-icon" aria-hidden="true">
                      <FaLayerGroup />
                    </span>
                    <span className="min-w-0 flex-1 text-left">
                      <span className="dpi-group-title">{group.title}</span>
                      {group.description ? (
                        <span className="dpi-group-desc">
                          {group.description}
                        </span>
                      ) : null}
                    </span>
                    <span
                      className={`dpi-group-chip${
                        groupComplete ? " is-complete" : ""
                      }`}
                    >
                      {bn(stat.filled)}/{bn(stat.total)}
                    </span>
                    <FaChevronDown
                      className={`dpi-group-chevron${isOpen ? " is-open" : ""}`}
                      aria-hidden="true"
                    />
                  </button>
                </h3>

                {isOpen ? (
                  <div id={panelId} className="dpi-group-body">
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      {group.fields.map((field) => (
                        <DepartmentField
                          key={field.name}
                          field={field}
                          value={form[field.name]}
                          onChange={(nextValue) =>
                            setField(field.name, nextValue)
                          }
                        />
                      ))}
                    </div>
                  </div>
                ) : null}
              </section>
            );
          })}

          <nav
            className="flex flex-wrap items-center justify-between gap-2"
            aria-label="অংশ পরিবর্তন"
          >
            {previous ? (
              <Link
                className="dpi-nav-link"
                href={`${basePath}/department-info/${previous.id}`}
              >
                <FaArrowLeft aria-hidden="true" />
                {previous.label}
              </Link>
            ) : (
              <span />
            )}
            {next ? (
              <Link
                className="dpi-nav-link"
                href={`${basePath}/department-info/${next.id}`}
              >
                {next.label}
                <FaArrowRight aria-hidden="true" />
              </Link>
            ) : (
              <span />
            )}
          </nav>
        </main>

        {previewEnabled ? (
          <aside className="hidden xl:block">
            <div className="sticky top-6 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 rounded-full bg-[var(--c-primary)] px-3 py-1.5 text-[11px] font-extrabold text-white">
                  <FaEye aria-hidden="true" />
                  লাইভ প্রিভিউ
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10.5px] font-bold ${
                    dirty
                      ? "bg-amber-50 text-amber-700"
                      : "bg-[var(--c-accent-soft)] text-[var(--c-success-text)]"
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      dirty ? "bg-amber-500" : "bg-[var(--c-accent)]"
                    }`}
                    aria-hidden="true"
                  />
                  {dirty ? "অসংরক্ষিত অবস্থা" : "সংরক্ষিত অবস্থা"}
                </span>
              </div>

              <div className="dpi-preview-frame max-h-[calc(100vh-7rem)] rounded-2xl border border-[var(--c-line)] shadow-md">
                <LivePreview sectionId={section.id} info={form} />
              </div>

              <a
                className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--c-line)] text-[12px] font-bold text-[var(--c-muted)] transition hover:border-[var(--c-accent)] hover:text-[var(--c-primary)]"
                href={`/department-info#${section.id}`}
                target="_blank"
                rel="noreferrer"
              >
                <FaExternalLinkAlt aria-hidden="true" />
                পাবলিক পাতায় এই অংশটি দেখুন
              </a>
            </div>
          </aside>
        ) : null}
      </div>

      <div className="dpi-savebar sticky bottom-2 z-30 rounded-2xl border border-[var(--c-line)] bg-white/95 p-2.5 shadow-[0_18px_50px_-24px_rgba(12,56,35,0.45)] backdrop-blur supports-[backdrop-filter]:bg-white/85 sm:p-3">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
          <p
            className={`flex min-w-0 items-center gap-2 text-[12px] font-bold ${
              dirty ? "text-amber-700" : "text-[var(--c-success-text)]"
            }`}
            aria-live="polite"
          >
            <span
              className={`h-2 w-2 shrink-0 rounded-full ${
                dirty ? "bg-amber-500" : "bg-[var(--c-accent)]"
              }`}
              aria-hidden="true"
            />
            <span className="min-w-0">
              {dirty
                ? savedAt
                  ? `অসংরক্ষিত পরিবর্তন • খসড়া স্বয়ংক্রিয়ভাবে সংরক্ষিত ${formatTime(savedAt)}`
                  : "অসংরক্ষিত পরিবর্তন আছে"
                : "সব পরিবর্তন সংরক্ষিত"}
            </span>
          </p>

          <div className="flex items-stretch gap-2">
            <Button
              variant="tertiary"
              isDisabled={!dirty || mutation.isPending}
              onPress={handleReset}
              className="min-h-11 flex-1 border border-[var(--c-line)] bg-white font-bold text-[var(--c-text)] sm:flex-none"
            >
              <FaUndo aria-hidden="true" />
              রিসেট
            </Button>
            <Button
              isDisabled={!dirty || mutation.isPending}
              isPending={mutation.isPending}
              onPress={handleSave}
              className="min-h-11 flex-1 bg-[var(--c-accent-strong)] px-4 font-extrabold text-white data-[hovered=true]:bg-[var(--c-primary)] sm:flex-none sm:px-5"
            >
              {mutation.isPending ? (
                "সংরক্ষণ হচ্ছে…"
              ) : (
                <>
                  <FaSave aria-hidden="true" />
                  সংরক্ষণ করুন
                </>
              )}
            </Button>
          </div>
        </div>
      </div>

      <button
        type="button"
        className="dpi-preview-fab xl:hidden"
        aria-label="লাইভ প্রিভিউ খুলুন"
        onClick={() => setPreviewOpen(true)}
      >
        <FaEye aria-hidden="true" />
      </button>

      <PreviewModal
        isOpen={previewOpen}
        onClose={() => setPreviewOpen(false)}
        sectionId={section.id}
        label={section.label}
        info={form}
      />
    </div>
  );
}
