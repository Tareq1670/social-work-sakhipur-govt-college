"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { FaSearch } from "react-icons/fa";
import { Pagination } from "@heroui/react";
import PageHero from "@/components/portal/PageHero";
import EmptyState from "@/components/shared/EmptyState";
import LoadingSkeleton from "@/components/shared/LoadingSkeleton";
import AppSelect from "@/components/shared/AppSelect";
import { useUrlListState } from "@/hooks/useUrlListState";
import { apiFetch } from "@/utils/api";
import { getTimeAgo } from "@/utils/timeAgo";

const LIMIT = 9;

import { bn } from "@/utils/digits";

const YEAR_LABELS = {
  "1st": "১ম বর্ষ",
  "2nd": "২য় বর্ষ",
  "3rd": "৩য় বর্ষ",
  "4th/final": "৪র্থ বর্ষ",
  "প্রাক্তন": "প্রাক্তন শিক্ষার্থী",
};

const YEARS = ["1st", "2nd", "3rd", "4th/final", "প্রাক্তন"];

const SORT_OPTIONS = [
  { value: "-createdAt", label: "নতুন প্রথমে" },
  { value: "deadline", label: "সময়সীমা কাছে" },
  { value: "title", label: "শিরোনাম (A-Z)" },
];

const STATUS_OPTIONS = [
  { value: "all", label: "সকল অবস্থা" },
  { value: "active", label: "সক্রিয়" },
  { value: "expired", label: "মেয়াদোত্তীর্ণ" },
];

function formatDeadline(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("bn-BD", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

async function fetchAssignments({ queryKey }) {
  const [, params] = queryKey;
  const qs = new URLSearchParams();
  if (params.search) qs.set("search", params.search);
  if (params.year && params.year !== "all") qs.set("year", params.year);
  if (params.status && params.status !== "all") qs.set("status", params.status);
  if (params.sort) qs.set("sort", params.sort);
  qs.set("page", String(params.page));
  qs.set("limit", String(params.limit));
  const res = await apiFetch(`/api/assignments?${qs.toString()}`);
  if (!res.success) throw new Error(res.message || "অ্যাসাইনমেন্ট লোড করা যায়নি");
  return res;
}

function AssignmentsContent() {
  // search / year / status / sort / page all live in the URL
  const { values, set, searchInput, setSearchInput } = useUrlListState({
    search: "",
    year: "all",
    status: "all",
    sort: "-createdAt",
    page: 1,
  });
  const { search, year, status, sort, page } = values;

  const { data, isPending, isFetching, isError, error } = useQuery({
    queryKey: ["assignments", { search, year, status, sort, page, limit: LIMIT }],
    queryFn: fetchAssignments,
  });

  const assignments = data?.data ?? [];
  const totalPages = data?.pagination?.totalPages ?? 1;

  return (
    <section
        className="portal-section page-width assignments-page"
        aria-labelledby="assignments-heading"
      >
        <h2 id="assignments-heading" className="visually-hidden">
          অ্যাসাইনমেন্ট তালিকা
        </h2>

        <div className="route-toolbar">
          <label htmlFor="assignment-search" className="visually-hidden">
            অ্যাসাইনমেন্ট খুঁজুন
          </label>
          <div className="route-search">
            <FaSearch aria-hidden="true" />
            <input
              id="assignment-search"
              type="search"
              placeholder="অ্যাসাইনমেন্ট খুঁজুন..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
          </div>
          <AppSelect
            className="filter-select"
            ariaLabel="বর্ষ অনুযায়ী ফিল্টার"
            value={year}
            onChange={(key) => set({ year: key })}
            items={[
              { value: "all", label: "সকল বর্ষ" },
              ...YEARS.map((y) => ({ value: y, label: YEAR_LABELS[y] ?? y })),
            ]}
          />
          <AppSelect
            className="filter-select"
            ariaLabel="অবস্থা অনুযায়ী ফিল্টার"
            value={status}
            onChange={(key) => set({ status: key })}
            items={STATUS_OPTIONS}
          />
          <AppSelect
            className="filter-select"
            ariaLabel="সাজানোর ধরন"
            value={sort}
            onChange={(key) => set({ sort: key })}
            items={SORT_OPTIONS}
          />
        </div>

        {isPending ? (
          <div className="assignment-grid" aria-busy="true" aria-live="polite">
            <LoadingSkeleton variant="assignment" />
          </div>
        ) : isError ? (
          <EmptyState
            icon="⚠️"
            title="অ্যাসাইনমেন্ট লোড করা যায়নি"
            text={error?.message || "সার্ভারে সমস্যা হয়েছে, আবার চেষ্টা করুন।"}
            actionLabel="আবার চেষ্টা করুন"
            actionHref="/assignments"
          />
        ) : assignments.length === 0 ? (
          <EmptyState
            icon="📄"
            title="কোনো অ্যাসাইনমেন্ট নেই"
            text="সার্চ টার্ম বা বর্ষ পরিবর্তন করে আবার চেষ্টা করুন, অথবা পরে আবার দেখুন।"
            actionLabel="সব অ্যাসাইনমেন্ট দেখুন"
            actionHref="/assignments"
          />
        ) : (
          <div
            className={`assignment-grid${isFetching ? " opacity-60" : ""}`}
            aria-busy={isFetching}
          >
            {assignments.map((ass) => (
              <article key={ass._id}>
                <div className="assignment-top">
                  <span className="assignment-year">
                    {YEAR_LABELS[ass.targetYear] ?? ass.targetYear}
                  </span>
                  <span
                    className={`assignment-status ${
                      ass.status === "expired" ? "is-ended" : "is-active"
                    }`}
                  >
                    {ass.status === "expired" ? "মেয়াদোত্তীর্ণ" : "সক্রিয়"}
                  </span>
                </div>

                <p className="assignment-author">{ass.createdBy?.name}</p>
                <h3 className="line-clamp-2 overflow-hidden text-ellipsis">
                  {ass.title}
                </h3>
                <p className="assignment-desc line-clamp-5 overflow-hidden text-ellipsis">
                  {ass.description}
                </p>

                <div className="assignment-info">
                  <span>
                    জমার শেষ তারিখ:{" "}
                    <strong>
                      <time dateTime={ass.deadline}>
                        {formatDeadline(ass.deadline)}
                      </time>
                    </strong>
                  </span>
                  <span>
                    প্রকাশিত:{" "}
                    <strong>
                      <time dateTime={ass.createdAt}>
                        {getTimeAgo(ass.createdAt)}
                      </time>
                    </strong>
                  </span>
                </div>

                <Link
                  className="assignment-card-link"
                  href={`/assignments/${ass._id}`}
                >
                  বিস্তারিত ও নির্দেশনা <span aria-hidden="true">→</span>
                </Link>
              </article>
            ))}
          </div>
        )}

        {!isPending && totalPages > 1 && (
          <nav className="pagination-wrap" aria-label="অ্যাসাইনমেন্ট পেজিনেশন">
            <Pagination.Root aria-label="অ্যাসাইনমেন্ট পেজিনেশন">
              <Pagination.Content>
                <Pagination.Item>
                  <Pagination.Previous
                    aria-label="পূর্ববর্তী পৃষ্ঠা"
                    isDisabled={page === 1}
                    onPress={() => set({ page: (p) => Math.max(1, p - 1) })}
                  >
                    <Pagination.PreviousIcon />
                  </Pagination.Previous>
                </Pagination.Item>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                  <Pagination.Item key={p}>
                    <Pagination.Link isActive={p === page} onPress={() => set({ page: p })}>
                      {bn(p)}
                    </Pagination.Link>
                  </Pagination.Item>
                ))}
                <Pagination.Item>
                  <Pagination.Next
                    aria-label="পরবর্তী পৃষ্ঠা"
                    isDisabled={page === totalPages}
                    onPress={() => set({ page: (p) => Math.min(totalPages, p + 1) })}
                  >
                    <Pagination.NextIcon />
                  </Pagination.Next>
                </Pagination.Item>
              </Pagination.Content>
            </Pagination.Root>
          </nav>
        )}
    </section>
  );
}

export default function AssignmentsPage() {
  return (
    <>
      <PageHero eyebrow="একাডেমিক কার্যক্রম" title="অ্যাসাইনমেন্ট">
        <p>বর্ষভিত্তিক চলমান ও সম্পন্ন অ্যাসাইনমেন্টসমূহ।</p>
      </PageHero>
      <Suspense fallback={<div className="page-width"><LoadingSkeleton variant="table" /></div>}>
        <AssignmentsContent />
      </Suspense>
    </>
  );
}
