"use client";

import { Suspense, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import PageHero from "@/components/portal/PageHero";
import EmptyState from "@/components/shared/EmptyState";
import LoadingSkeleton from "@/components/shared/LoadingSkeleton";
import AppSelect from "@/components/shared/AppSelect";
import { useUrlListState } from "@/hooks/useUrlListState";
import { apiFetch } from "@/utils/api";
import { DAYS } from "@/utils/constants";
import { authClient } from "@/lib/auth-client";

const YEAR_LABELS = {
  "1st": "১ম বর্ষ",
  "2nd": "২য় বর্ষ",
  "3rd": "৩য় বর্ষ",
  "4th/final": "৪র্থ বর্ষ",
};

const DAY_LABELS = {
  Saturday: "শনিবার",
  Sunday: "রবিবার",
  Monday: "সোমবার",
  Tuesday: "মঙ্গলবার",
  Wednesday: "বুধবার",
  Thursday: "বৃহস্পতিবার",
};

const YEARS = ["1st", "2nd", "3rd", "4th/final"];

import { bn } from "@/utils/digits";

async function fetchRoutines({ queryKey }) {
  const [, year] = queryKey;
  const qs = new URLSearchParams({ year, limit: "200" });
  const res = await apiFetch(`/api/routines?${qs.toString()}`);
  if (!res.success) throw new Error(res.message || "রুটিন লোড করা যায়নি");
  return res.data;
}

// URL-synced filter state requires a Suspense boundary (see hooks/useUrlListState.js).
export default function RoutinePage() {
  return (
    <>
      <PageHero eyebrow="সময়সূচি" title="ক্লাস রুটিন">
        <p>নিয়মিত শ্রেণি কার্যক্রমের সাপ্তাহিক সময়সূচি।</p>
      </PageHero>
      <Suspense
        fallback={
          <div className="page-width">
            <LoadingSkeleton variant="table" />
          </div>
        }
      >
        <RoutineContent />
      </Suspense>
    </>
  );
}

function RoutineContent() {
  const { data: session } = authClient.useSession();
  const user = session?.user;

  // A logged-in student starts on their own year/section; those are the
  // *defaults*, so an explicit choice (or a shared link) still wins.
  const defaultYear =
    user?.role === "student" && YEAR_LABELS[user.year] ? user.year : "1st";
  const defaultSection =
    user?.role === "student" && user.section ? user.section : "all";

  // year / section live in the URL (?year=&section=) so the view is shareable.
  // The year filter is sent to the API; section narrows that response locally
  // because the section dropdown is built from every section of the year —
  // asking the API for one section would collapse the dropdown to that section.
  const { values, set } = useUrlListState({
    year: defaultYear,
    section: defaultSection,
  });
  const { year, section } = values;

  const { data, isPending, isError, error } = useQuery({
    queryKey: ["routines", year],
    queryFn: fetchRoutines,
  });

  const entries = data ?? [];

  const sectionSet = new Set(entries.map((e) => e.section).filter(Boolean));
  if (user?.section) sectionSet.add(user.section);
  const sections = [...sectionSet].sort();

  // A shared/stale link can name a section the loaded year doesn't have
  // (?year=2nd&section=A): the dropdown hides at <=1 section, so nothing on
  // screen could clear it. Once the data proves it dead, fall back to the
  // default — never on pending or error, where an empty list proves nothing.
  const sectionMissing = section !== "all" && !sections.includes(section);
  useEffect(() => {
    if (isPending || isError || !sectionMissing) return;
    set({ section: defaultSection });
  }, [isPending, isError, sectionMissing, defaultSection, set]);

  const visible = entries.filter(
    (e) => section === "all" || e.section === section
  );

  const order = [];
  const bySlot = new Map();
  for (const entry of visible) {
    const key = `${entry.startTime}–${entry.endTime}`;
    if (!bySlot.has(key)) {
      bySlot.set(key, { time: key, cells: {} });
      order.push(key);
    }
    bySlot.get(key).cells[entry.day] = entry;
  }
  const rows = order.map((key) => bySlot.get(key));

  return (
    <section className="portal-section page-width">
        <div className="routine-heading">
          <div className="filter-pills">
            {YEARS.map((value) => (
              <button
                key={value}
                type="button"
                className={year === value ? "active" : ""}
                // section is per-year: carrying it across leaves an invisible
                // filter (the dropdown hides when the new year has <=1 section).
                onClick={() => set({ year: value, section: defaultSection })}
              >
                {YEAR_LABELS[value]}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="print-action"
            onClick={() => window.print()}
          >
            প্রিন্ট
          </button>
        </div>

        {sections.length > 1 && (
          <div className="route-toolbar">
            <AppSelect
              className="filter-select"
              ariaLabel="শাখা অনুযায়ী ফিল্টার"
              value={section}
              onChange={(key) => set({ section: key })}
              items={[
                { value: "all", label: "সকল শাখা" },
                ...sections.map((s) => ({ value: s, label: `শাখা ${bn(s)}` })),
              ]}
            />
          </div>
        )}

        <div className="routine-note">
          <strong>{YEAR_LABELS[year]}</strong>
          <span>{section === "all" ? "সকল শাখা" : `শাখা ${bn(section)}`}</span>
        </div>

        {isPending ? (
          <div className="routine-table-wrap">
            <div className="h-64 w-full animate-pulse rounded bg-gray-100" />
          </div>
        ) : isError ? (
          <EmptyState
            icon="⚠️"
            title="রুটিন লোড করা যায়নি"
            text={error?.message || "সার্ভারে সমস্যা হয়েছে, আবার চেষ্টা করুন।"}
            actionLabel="আবার চেষ্টা করুন"
            actionHref="/routine"
          />
        ) : rows.length > 0 ? (
          <div className="routine-table-wrap">
            <table className="routine-table">
              <thead>
                <tr>
                  <th>সময়</th>
                  {DAYS.map((day) => (
                    <th key={day}>{DAY_LABELS[day]}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.time}>
                    <th>{bn(row.time)}</th>
                    {DAYS.map((day) => {
                      const cell = row.cells[day];
                      return (
                        <td key={day}>
                          {cell ? (
                            <>
                              <span>{cell.subjectName}</span>
                              <span>{cell.roomNo}</span>
                              {cell.teacherName && <span>{cell.teacherName}</span>}
                            </>
                          ) : (
                            <span>—</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="routine-empty">
            এই বর্ষের রুটিন এখনো প্রকাশ করা হয়নি।
          </div>
        )}
    </section>
  );
}
