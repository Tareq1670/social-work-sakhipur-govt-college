"use client";

import { memo, Suspense, useCallback, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@heroui/react";
import { FaChevronDown, FaFlag, FaSearch, FaUsers } from "react-icons/fa";
import { YEARS, YEAR_LABELS_BN } from "@/utils/constants";
import { bn } from "@/utils/digits";
import { useUrlListState } from "@/hooks/useUrlListState";
import LoadingSkeleton from "@/components/shared/LoadingSkeleton";
import StudentReportDialog from "./users/StudentReportDialog";
import { UserIdentity, UserStatusChips } from "./users/UserIdentity";
import { fetchStudentRoster } from "./users/userDirectory";

const UNKNOWN_YEAR = "unknown";
const YEAR_KEYS = [...YEARS, UNKNOWN_YEAR];
const YEAR_ITEMS = [
  { value: "all", label: "সকল বর্ষ" },
  ...YEARS.map((value) => ({ value, label: YEAR_LABELS_BN[value] ?? value })),
  { value: UNKNOWN_YEAR, label: "অনির্দিষ্ট বর্ষ" },
];

const yearLabel = (year) =>
  year === UNKNOWN_YEAR ? "অনির্দিষ্ট বর্ষ" : YEAR_LABELS_BN[year] ?? year;

const yearKeyOf = (student) =>
  YEARS.includes(student?.year) ? student.year : UNKNOWN_YEAR;

// A report is created per student row, so keep the row's props referentially
// stable and memoise it — expanding/collapsing a year never re-renders rows.
const YearwiseStudentRow = memo(function YearwiseStudentRow({ student, onReport }) {
  const details = [
    yearLabel(student.year),
    student.section,
    student.studentId ? `আইডি: ${student.studentId}` : null,
    student.phone,
  ].filter(Boolean);

  return (
    <li className="yearwise-student">
      <div className="yearwise-student-info">
        <UserIdentity user={student} size="sm" />
        <div className="yearwise-student-sub">
          <span className="yearwise-student-detail">{details.join(" · ")}</span>
          <UserStatusChips user={student} />
        </div>
      </div>
      <Button
        variant="tertiary"
        className="yearwise-report-btn"
        aria-label={`${student.name}-এর রিপোর্ট তৈরি করুন`}
        onPress={() => onReport(student)}
      >
        <FaFlag aria-hidden="true" />
        <span>রিপোর্ট দিন</span>
      </Button>
    </li>
  );
});

// URL-synced state needs a Suspense boundary (Next.js 16 requirement).
export default function YearwiseStudentReports() {
  return (
    <Suspense
      fallback={
        <div className="dash-card yearwise-report-card" aria-hidden="true">
          <LoadingSkeleton variant="text" />
        </div>
      }
    >
      <YearwiseStudentReportsPanel />
    </Suspense>
  );
}

function YearwiseStudentReportsPanel() {
  // Namespaced keys: the page's other lists own `search`, `page` and
  // `studentSearch`, so this section never fights them over the query string.
  const { values, set, searchInput, setSearchInput } = useUrlListState(
    { rosterSearch: "", rosterYear: "all" },
    { searchKey: "rosterSearch" }
  );
  const requestedYear = values.rosterYear;
  const activeYear = YEAR_KEYS.includes(requestedYear) ? requestedYear : "all";
  const search = values.rosterSearch;

  const [isOpen, setIsOpen] = useState(false);
  const [expanded, setExpanded] = useState({});
  const [reportTarget, setReportTarget] = useState(null);

  // Fetch only after the section is revealed; the roster is cached while the
  // user switches years (year filtering is local) and searches (server-side).
  const {
    data: students = [],
    isPending,
    isFetching,
    isError,
    error,
  } = useQuery({
    queryKey: ["yearwise-report-students", search],
    queryFn: ({ queryKey }) => fetchStudentRoster(queryKey[1] ?? ""),
    enabled: isOpen,
    staleTime: 60_000,
    refetchOnWindowFocus: false,
  });

  const counts = useMemo(() => {
    const result = new Map();
    for (const student of students) {
      const key = yearKeyOf(student);
      result.set(key, (result.get(key) ?? 0) + 1);
    }
    return result;
  }, [students]);

  const groups = useMemo(() => {
    const buckets = new Map();
    for (const student of students) {
      const key = yearKeyOf(student);
      if (activeYear !== "all" && activeYear !== key) continue;
      if (!buckets.has(key)) buckets.set(key, []);
      buckets.get(key).push(student);
    }
    return YEAR_KEYS.filter((key) => buckets.has(key)).map((key) => ({
      key,
      label: yearLabel(key),
      students: buckets.get(key),
    }));
  }, [students, activeYear]);

  const shownCount = groups.reduce((sum, group) => sum + group.students.length, 0);

  // First year starts open; a search or a single-year filter opens its matches.
  // An explicit click always wins over these defaults.
  const isGroupExpanded = (key, index) =>
    expanded[key] ??
    (Boolean(search.trim()) ||
      (activeYear !== "all" && activeYear === key) ||
      index === 0);

  const toggleGroup = (key, index) =>
    setExpanded((current) => ({
      ...current,
      [key]: !isGroupExpanded(key, index),
    }));

  const openReport = useCallback((student) => setReportTarget(student), []);

  return (
    <>
      <section
        className="dash-card yearwise-report-card"
        aria-labelledby="yearwise-reports-heading"
      >
        <button
          type="button"
          className="yearwise-reveal"
          aria-expanded={isOpen}
          aria-controls="yearwise-students-panel"
          onClick={() => setIsOpen((open) => !open)}
        >
          <span className="yearwise-reveal-icon" aria-hidden="true">
            <FaUsers />
          </span>
          <span className="yearwise-reveal-copy">
            <strong id="yearwise-reports-heading">বর্ষভিত্তিক শিক্ষার্থী তালিকা</strong>
            <span>
              বর্ষ বাছাই করে শিক্ষার্থী দেখুন এবং সরাসরি রিপোর্ট দাখিল করুন।
            </span>
          </span>
          <FaChevronDown className="yearwise-chevron" aria-hidden="true" />
        </button>

        {/* Always mounted so CSS can animate both directions; `inert` keeps
            collapsed controls out of the tab order and the a11y tree. */}
        <div
          id="yearwise-students-panel"
          className={`yearwise-panel${isOpen ? " is-open" : ""}`}
          aria-hidden={!isOpen}
          inert={!isOpen}
        >
          <div className="yearwise-panel-inner">
            <div className="yearwise-panel-body">
              <div className="dash-toolbar yearwise-toolbar">
                <label htmlFor="yearwise-roster-search" className="visually-hidden">
                  শিক্ষার্থী খুঁজুন
                </label>
                <div className="route-search">
                  <FaSearch aria-hidden="true" />
                  <input
                    id="yearwise-roster-search"
                    type="search"
                    placeholder="নাম বা শিক্ষার্থী আইডি দিয়ে খুঁজুন..."
                    value={searchInput}
                    onChange={(event) => setSearchInput(event.target.value)}
                  />
                </div>
                <span className="result-count" aria-live="polite">
                  {bn(shownCount)} জন শিক্ষার্থী
                </span>
              </div>

              <div
                className="yearwise-years"
                role="group"
                aria-label="বর্ষ অনুযায়ী শিক্ষার্থী ফিল্টার"
              >
                {YEAR_ITEMS.map((item) => {
                  const count =
                    item.value === "all"
                      ? students.length
                      : counts.get(item.value) ?? 0;
                  return (
                    <button
                      key={item.value}
                      type="button"
                      className="yearwise-year"
                      aria-pressed={activeYear === item.value}
                      onClick={() => set({ rosterYear: item.value })}
                    >
                      {item.label}
                      <span className="yearwise-year-count">{bn(count)}</span>
                    </button>
                  );
                })}
              </div>

              {isPending ? (
                <LoadingSkeleton variant="table" />
              ) : isError ? (
                <div role="alert" className="dash-empty dash-empty-error">
                  {error?.message || "শিক্ষার্থী তালিকা লোড করা যায়নি।"}
                </div>
              ) : groups.length === 0 ? (
                <div className="dash-empty">
                  <FaUsers className="dash-empty-ic" aria-hidden="true" />
                  <p>এই ফিল্টারে কোনো শিক্ষার্থী পাওয়া যায়নি।</p>
                </div>
              ) : (
                <div className={`yearwise-groups${isFetching ? " is-fetching" : ""}`}>
                  {groups.map((group, index) => {
                    const open = isGroupExpanded(group.key, index);
                    const panelId = `yearwise-group-panel-${index}`;
                    return (
                      <section className="yearwise-group" key={group.key}>
                        <button
                          type="button"
                          className="yearwise-group-toggle"
                          aria-expanded={open}
                          aria-controls={panelId}
                          onClick={() => toggleGroup(group.key, index)}
                        >
                          <span className="yearwise-group-label">{group.label}</span>
                          <span className="yearwise-group-count">
                            {bn(group.students.length)} জন
                          </span>
                          <FaChevronDown
                            className="yearwise-group-chevron"
                            aria-hidden="true"
                          />
                        </button>
                        <div
                          id={panelId}
                          className={`yearwise-group-panel${open ? " is-open" : ""}`}
                          aria-hidden={!open}
                          inert={!open}
                        >
                          <div className="yearwise-group-inner">
                            <ul className="yearwise-list">
                              {group.students.map((student) => (
                                <YearwiseStudentRow
                                  key={student._id}
                                  student={student}
                                  onReport={openReport}
                                />
                              ))}
                            </ul>
                          </div>
                        </div>
                      </section>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <StudentReportDialog
        isOpen={Boolean(reportTarget)}
        onOpenChange={(open) => {
          if (!open) setReportTarget(null);
        }}
        student={reportTarget}
      />
    </>
  );
}
