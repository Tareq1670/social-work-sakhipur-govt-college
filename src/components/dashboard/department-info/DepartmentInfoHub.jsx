"use client";

import Link from "next/link";
import {
  FaArrowRight,
  FaCheckCircle,
  FaExclamationCircle,
  FaExternalLinkAlt,
  FaRegCircle,
  FaUserTie,
} from "react-icons/fa";
import { useDepartmentInfo } from "@/components/dashboard/department-info/DepartmentInfoProvider";
import { sectionIcon } from "@/components/dashboard/department-info/sectionMeta";
import {
  DEPT_SECTIONS,
  SECTION_STATE_LABELS,
  sectionState,
} from "@/utils/departmentInfo";
import { bn } from "@/utils/digits";

const STATE_ICONS = {
  complete: FaCheckCircle,
  partial: FaExclamationCircle,
  empty: FaRegCircle,
};

const STATE_CHIP = {
  complete:
    "border-[var(--c-success-line)] bg-[var(--c-accent-soft)] text-[var(--c-success-text)]",
  partial: "border-amber-200 bg-amber-50 text-amber-700",
  empty: "border-[var(--c-line)] bg-[var(--c-bg)] text-[var(--c-muted)]",
};

const STATE_BAR = {
  complete: "bg-[var(--c-accent)]",
  partial: "bg-amber-400",
  empty: "bg-slate-300",
};

function HubSkeleton() {
  return (
    <div className="space-y-5" aria-hidden="true">
      <div className="h-24 animate-pulse rounded-2xl border border-[var(--c-line)] bg-white" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="h-48 animate-pulse rounded-2xl border border-[var(--c-line)] bg-white"
          />
        ))}
      </div>
    </div>
  );
}

export default function DepartmentInfoHub({ basePath }) {
  const { query, stats, totals, doc } = useDepartmentInfo();

  if (query.isPending) return <HubSkeleton />;

  if (query.isError) {
    return (
      <div className="rounded-2xl border border-[var(--c-danger-line)] bg-white p-6 text-center shadow-sm">
        <p className="text-sm font-semibold text-[var(--c-danger-text)]">
          {query.error?.message || "বিভাগ পরিচিতি লোড করা যায়নি।"}
        </p>
        <button
          type="button"
          className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-[var(--c-primary)] px-4 text-sm font-bold text-white transition hover:bg-[var(--c-primary-deep)]"
          onClick={() => query.refetch()}
        >
          আবার চেষ্টা করুন
        </button>
      </div>
    );
  }

  const nextSection =
    DEPT_SECTIONS.find((section) => sectionState(stats[section.id]) !== "complete") ??
    DEPT_SECTIONS[0];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="text-[11px] font-extrabold uppercase tracking-[0.1em] text-[var(--c-accent-strong)]">
            সম্পাদনার হাব
          </span>
          <h2 className="mt-1 text-xl font-extrabold text-[var(--c-primary)]">
            পাতার অংশসমূহ
          </h2>
          <p className="mt-1 text-[13px] leading-relaxed text-[var(--c-muted)]">
            প্রতিটি কার্ড একটি আলাদা সম্পাদনা পাতা — যা বদলাবেন, ঠিক সেই অংশটুকুই
            সংরক্ষিত হবে।
          </p>
        </div>
        <span className="inline-flex items-center gap-2 rounded-full border border-[var(--c-line)] bg-white px-3 py-1.5 text-[11.5px] font-bold text-[var(--c-muted)]">
          {bn(DEPT_SECTIONS.length)}টি অংশ
          <span className="h-1 w-1 rounded-full bg-[var(--c-line)]" aria-hidden="true" />
          {bn(totals.filled)}/{bn(totals.total)} ঘর
        </span>
      </div>

      {totals.percent < 100 ? (
        <div className="flex flex-col gap-3 rounded-2xl border border-[var(--c-success-line)] bg-[linear-gradient(115deg,#f1faf5,#ffffff)] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-start gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--c-accent-soft)] text-[var(--c-accent-strong)]">
              <FaArrowRight aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[var(--c-accent-strong)]">
                পরবর্তী কাজ
              </p>
              <p className="truncate text-sm font-bold text-[var(--c-primary)]">
                {nextSection.label} অংশটি সম্পূর্ণ করুন
              </p>
            </div>
          </div>
          <Link
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[var(--c-primary)] px-4 text-[13px] font-bold text-white transition hover:bg-[var(--c-primary-deep)]"
            href={`${basePath}/department-info/${nextSection.id}`}
          >
            সম্পাদনা শুরু করুন
            <FaArrowRight aria-hidden="true" />
          </Link>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {DEPT_SECTIONS.map((section, index) => {
          const Icon = sectionIcon(section);
          const stat = stats[section.id];
          const state = sectionState(stat);
          const StateIcon = STATE_ICONS[state];
          const percent = stat.total
            ? Math.round((stat.filled / stat.total) * 100)
            : 0;

          return (
            <Link
              key={section.id}
              href={`${basePath}/department-info/${section.id}`}
              className="group flex min-h-full flex-col gap-3 rounded-2xl border border-[var(--c-line)] bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-[var(--c-accent)]/40 hover:shadow-lg focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[rgba(22,163,74,0.16)] sm:p-5"
            >
              <div className="flex items-center gap-2.5">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[var(--c-accent-soft)] text-[var(--c-accent-strong)]">
                  <Icon aria-hidden="true" />
                </span>
                <span className="text-[11px] font-extrabold tabular-nums text-[var(--c-muted)]">
                  {bn(index + 1).padStart(2, "০")}
                </span>
                <span
                  className={`ml-auto inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10.5px] font-bold ${STATE_CHIP[state]}`}
                >
                  <StateIcon aria-hidden="true" />
                  {SECTION_STATE_LABELS[state]}
                </span>
              </div>

              <div className="min-w-0">
                <h3 className="text-[15px] font-extrabold text-[var(--c-primary)]">
                  {section.label}
                </h3>
                <p className="mt-1 line-clamp-2 text-[12px] leading-relaxed text-[var(--c-muted)]">
                  {section.blurb}
                </p>
              </div>

              <div className="mt-auto space-y-2">
                <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-[var(--c-muted)]">
                  <span>
                    {bn(stat.filled)} / {bn(stat.total)} ঘর
                  </span>
                  <span>{bn(percent)}%</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-[var(--c-line)]">
                  <span
                    className={`block h-full rounded-full transition-[width] duration-300 ${STATE_BAR[state]}`}
                    style={{ width: `${percent}%` }}
                  />
                </div>
                <span className="flex items-center justify-between gap-2 border-t border-[var(--c-line)] pt-2.5 text-[12px] font-extrabold text-[var(--c-accent-strong)]">
                  সম্পাদনা করুন
                  <FaArrowRight className="transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </span>
              </div>
            </Link>
          );
        })}
      </div>

      <section className="flex flex-col gap-4 rounded-2xl border border-[var(--c-line)] bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[var(--c-primary)] text-[var(--gold)]">
            <FaUserTie aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h3 className="text-sm font-extrabold text-[var(--c-primary)]">
              শিক্ষক পরিচিতি আলাদাভাবে সাজান
            </h3>
            <p className="mt-1 max-w-2xl text-[12.5px] leading-relaxed text-[var(--c-muted)]">
              শিক্ষকদের কার্ড, ক্রম, প্রধান শিক্ষক ও প্রকাশ/লুকানো অবস্থা
              «শিক্ষক পরিচিতি» পাতায় নিয়ন্ত্রণ করুন। এখানে যোগ করা কার্ড
              পাবলিক পাতার শিক্ষকমণ্ডলী অংশে স্বয়ংক্রিয়ভাবে দেখা যাবে।
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[var(--c-primary)] px-4 text-[12.5px] font-bold text-white transition hover:bg-[var(--c-primary-deep)]"
            href={`${basePath}/faculty-management`}
          >
            শিক্ষক পরিচিতি
            <FaArrowRight aria-hidden="true" />
          </Link>
          <a
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[var(--c-line)] px-4 text-[12.5px] font-bold text-[var(--c-primary)] transition hover:bg-[var(--c-bg)]"
            href="/department-info"
            target="_blank"
            rel="noreferrer"
          >
            <FaExternalLinkAlt aria-hidden="true" />
            পাবলিক পাতা
          </a>
        </div>
      </section>

      {doc?.lastUpdatedBy?.name ? (
        <p className="px-1 text-[11.5px] text-[var(--c-muted)]">
          সর্বশেষ সংরক্ষণ করেছেন {doc.lastUpdatedBy.name}
          {doc.lastUpdatedBy.role ? ` • ${doc.lastUpdatedBy.role}` : ""}
        </p>
      ) : null}
    </div>
  );
}
