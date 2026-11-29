"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FaCheckCircle,
  FaClock,
  FaExclamationCircle,
  FaExternalLinkAlt,
  FaRegCircle,
  FaUniversity,
} from "react-icons/fa";
import {
  DepartmentInfoProvider,
  useDepartmentInfo,
} from "@/components/dashboard/department-info/DepartmentInfoProvider";
import {
  FACULTY_ICON,
  navItems,
} from "@/components/dashboard/department-info/sectionMeta";
import { formatDate } from "@/components/portal/DepartmentSection";
import { DEPT_SECTIONS, sectionState } from "@/utils/departmentInfo";
import { ROLE_LABELS } from "@/utils/constants";
import { bn } from "@/utils/digits";
import "./department-info-dashboard.css";

// The layout owns one big "page hero" for the hub only. Section pages already
// carry the section hero inside DepartmentSectionEditor, so printing the dark
// hero again there would stack two headings on one page (the duplicate-hero
// bug). On those pages this shell renders a slim context bar instead.

function DepartmentInfoShellContent({ basePath, children }) {
  const pathname = usePathname();
  const { doc, stats, totals, query } = useDepartmentInfo();
  const tabListRef = useRef(null);

  const sectionPrefix = `${basePath}/department-info/`;
  const rest = pathname.startsWith(sectionPrefix)
    ? pathname.slice(sectionPrefix.length)
    : "";
  const activeId = rest ? rest.split("/")[0] : "hub";
  const activeSection = DEPT_SECTIONS.find((entry) => entry.id === activeId);
  const isHub = !activeSection;

  const role = basePath.split("/").pop();
  const roleLabel = ROLE_LABELS[role] ?? "ড্যাশবোর্ড";
  const updatedBy = doc?.lastUpdatedBy;

  const counts = { complete: 0, partial: 0, empty: 0 };
  for (const section of DEPT_SECTIONS) {
    counts[sectionState(stats[section.id])] += 1;
  }

  // Keep the active tab visible in the horizontally scrolling mobile rail
  // without scrolling the window itself. `offsetLeft` is measured against the
  // nearest positioned ancestor, not the scroll container, so it drifts once
  // the rail has been scrolled; measure the on-screen delta instead and add it
  // to the current scroll offset.
  useEffect(() => {
    const list = tabListRef.current;
    const active = list?.querySelector('[aria-current="page"]');
    if (!list || !active || list.scrollWidth <= list.clientWidth) return;

    const listRect = list.getBoundingClientRect();
    const activeRect = active.getBoundingClientRect();
    const delta = activeRect.left - listRect.left;
    const centred =
      list.scrollLeft + delta - (list.clientWidth - active.offsetWidth) / 2;
    const maxLeft = list.scrollWidth - list.clientWidth;
    const target = Math.min(Math.max(0, centred), maxLeft);
    if (Math.abs(target - list.scrollLeft) < 2) return;

    const reduced = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)"
    )?.matches;
    list.scrollTo({ left: target, behavior: reduced ? "auto" : "smooth" });
  }, [activeId]);

  return (
    <div className="dpi-shell space-y-4 sm:space-y-5">
      {isHub ? (
        <section className="dpi-hero" aria-labelledby="dpi-hero-title">
          <div className="relative z-10 flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
            <div className="min-w-0 max-w-3xl">
              <nav
                className="mb-3 flex flex-wrap items-center gap-1.5 text-[12px] font-medium text-white/65"
                aria-label="ব্রেডক্রাম্ব"
              >
                <Link
                  className="transition hover:text-white"
                  href={`${basePath}/overview`}
                >
                  {roleLabel} ড্যাশবোর্ড
                </Link>
                <span aria-hidden="true">/</span>
                <span className="text-white">বিভাগ পরিচিতি</span>
              </nav>

              <span className="dpi-eyebrow">
                <FaUniversity aria-hidden="true" />
                বিভাগ পরিচিতি ব্যবস্থাপনা
              </span>
              <h1
                id="dpi-hero-title"
                className="mt-2 text-[clamp(1.4rem,3vw,2.1rem)] font-extrabold leading-tight tracking-tight text-white"
              >
                পাবলিক পাতাটি ধাপে ধাপে সাজান
              </h1>
              <p className="mt-2 max-w-2xl text-[13px] leading-relaxed text-white/72 sm:text-[13.5px]">
                পরিচিতি পাতার আটটি অংশ আলাদা পাতা হিসেবে সম্পাদনা করুন। এক অংশের
                পরিবর্তন অন্য অংশকে স্পর্শ করে না, আর প্রতিটি সংরক্ষণ সঙ্গে সঙ্গে
                পাবলিক পাতায় দেখা যায়।
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="dpi-status-pill is-complete">
                  <FaCheckCircle aria-hidden="true" />
                  সম্পূর্ণ {bn(counts.complete)}
                </span>
                <span className="dpi-status-pill is-partial">
                  <FaExclamationCircle aria-hidden="true" />
                  আংশিক {bn(counts.partial)}
                </span>
                <span className="dpi-status-pill is-empty">
                  <FaRegCircle aria-hidden="true" />
                  খালি {bn(counts.empty)}
                </span>
              </div>
            </div>

            <div className="dpi-progress-card">
              <div className="dpi-ring" style={{ "--dpi-percent": totals.percent }}>
                <svg viewBox="0 0 100 100" aria-hidden="true">
                  <circle className="dpi-ring-track" cx="50" cy="50" r="42" />
                  <circle
                    className="dpi-ring-fill"
                    cx="50"
                    cy="50"
                    r="42"
                    pathLength="100"
                    strokeDasharray={`${totals.percent} 100`}
                  />
                </svg>
                <span>
                  <strong>{bn(totals.percent)}%</strong>
                  <small>সম্পূর্ণ</small>
                </span>
              </div>

              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-white/55">
                  সামগ্রিক অগ্রগতি
                </p>
                <p className="mt-1 text-sm font-semibold text-white">
                  {bn(totals.filled)} / {bn(totals.total)} ঘর পূরণ হয়েছে
                </p>
                <p className="mt-2 flex items-start gap-1.5 text-[11.5px] leading-relaxed text-white/60">
                  <FaClock className="mt-0.5 shrink-0" aria-hidden="true" />
                  <span>
                    {updatedBy?.at ? (
                      <>
                        সর্বশেষ হালনাগাদ: {formatDate(updatedBy.at)}
                        {updatedBy.name ? ` • ${updatedBy.name}` : ""}
                      </>
                    ) : (
                      "এখনো কোনো তথ্য সংরক্ষণ করা হয়নি।"
                    )}
                  </span>
                </p>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row xl:flex-col">
                <a
                  className="dpi-hero-action is-primary"
                  href="/department-info"
                  target="_blank"
                  rel="noreferrer"
                >
                  <FaExternalLinkAlt aria-hidden="true" />
                  পাবলিক পাতা
                </a>
                <Link
                  className="dpi-hero-action"
                  href={`${basePath}/faculty-management`}
                >
                  <FACULTY_ICON aria-hidden="true" />
                  শিক্ষক পরিচিতি
                </Link>
              </div>
            </div>
          </div>
        </section>
      ) : (
        <section className="dpi-context" aria-label="বিভাগ পরিচিতি প্রসঙ্গ">
          <div className="flex min-w-0 flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <nav
                className="dpi-crumb flex flex-wrap items-center gap-1.5 text-[11.5px] font-semibold text-[var(--c-muted)]"
                aria-label="ব্রেডক্রাম্ব"
              >
                <Link
                  className="transition hover:text-[var(--c-primary)]"
                  href={`${basePath}/overview`}
                >
                  {roleLabel} ড্যাশবোর্ড
                </Link>
                <span aria-hidden="true">/</span>
                <Link
                  className="transition hover:text-[var(--c-primary)]"
                  href={`${basePath}/department-info`}
                >
                  বিভাগ পরিচিতি
                </Link>
                <span aria-hidden="true">/</span>
                <span className="text-[var(--c-primary)]" aria-current="page">
                  {activeSection.label}
                </span>
              </nav>

              <div className="mt-1.5 flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-semibold text-[var(--c-muted)]">
                <span className="inline-flex items-center gap-1.5">
                  <FaCheckCircle
                    className="text-[var(--c-accent-strong)]"
                    aria-hidden="true"
                  />
                  সামগ্রিক {bn(totals.percent)}% সম্পূর্ণ
                </span>
                <span className="hidden h-1 w-1 rounded-full bg-[var(--c-line)] sm:block" aria-hidden="true" />
                <span className="inline-flex min-w-0 items-center gap-1.5">
                  <FaClock aria-hidden="true" />
                  <span className="truncate">
                    {updatedBy?.at
                      ? `সর্বশেষ ${formatDate(updatedBy.at)}${
                          updatedBy.name ? ` • ${updatedBy.name}` : ""
                        }`
                      : "এখনো কোনো তথ্য সংরক্ষণ করা হয়নি"}
                  </span>
                </span>
              </div>
            </div>

            <div className="flex w-full items-center gap-2 sm:w-auto">
              <span
                className="dpi-mini-progress"
                role="progressbar"
                aria-valuenow={totals.percent}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="সামগ্রিক অগ্রগতি"
              >
                <span style={{ width: `${totals.percent}%` }} />
              </span>
              <a
                className="dpi-context-link"
                href="/department-info"
                target="_blank"
                rel="noreferrer"
              >
                <FaExternalLinkAlt aria-hidden="true" />
                পাবলিক পাতা
              </a>
            </div>
          </div>
        </section>
      )}

      <nav
        ref={tabListRef}
        className="dpi-tab-scroll"
        aria-label="বিভাগ পরিচিতির অংশসমূহ"
      >
        {navItems(DEPT_SECTIONS, basePath).map((item) => {
          const isActive = item.id === activeId;
          const stat = item.isHub
            ? totals
            : stats[item.id] ?? { filled: 0, total: 0 };
          const percent = stat.total
            ? Math.round((stat.filled / stat.total) * 100)
            : 0;
          const Icon = item.icon;

          return (
            <Link
              key={item.id}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={`dpi-tab${isActive ? " is-active" : ""}`}
            >
              <span className="dpi-tab-icon">
                <Icon aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="dpi-tab-label">{item.label}</span>
                <span className="dpi-tab-meta">
                  {bn(stat.filled)}/{bn(stat.total)} ঘর
                </span>
                <span className="dpi-tab-bar" aria-hidden="true">
                  <span style={{ width: `${percent}%` }} />
                </span>
              </span>
            </Link>
          );
        })}
      </nav>

      {query.isError ? (
        <div className="rounded-2xl border border-[var(--c-danger-line)] bg-[var(--c-danger-bg)] px-5 py-4 text-sm text-[var(--c-danger-text)]">
          {query.error?.message || "বিভাগ পরিচিতি লোড করা যায়নি।"}
        </div>
      ) : null}

      {children}
    </div>
  );
}

export default function DepartmentInfoShell({ basePath, children }) {
  return (
    <DepartmentInfoProvider>
      <DepartmentInfoShellContent basePath={basePath}>
        {children}
      </DepartmentInfoShellContent>
    </DepartmentInfoProvider>
  );
}
