"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Pagination } from "@heroui/react";
import Reveal from "@/components/home/Reveal";
import {
  FaArchive,
  FaArrowRight,
  FaBell,
  FaBullhorn,
  FaCheck,
  FaCheckCircle,
  FaEye,
  FaLink,
  FaRedo,
  FaRegCalendarAlt,
  FaRegClock,
  FaRegFileAlt,
  FaSearch,
  FaTimes,
  FaUserCircle,
} from "react-icons/fa";
import AppSelect from "@/components/shared/AppSelect";
import PageHero from "@/components/portal/PageHero";
import EmptyState from "@/components/shared/EmptyState";
import LoadingSkeleton from "@/components/shared/LoadingSkeleton";
import { useUrlListState } from "@/hooks/useUrlListState";
import { apiFetch } from "@/utils/api";
import { ROLE_LABELS_BN, YEARS } from "@/utils/constants";
import { bn } from "@/utils/digits";
import { optimizedImageUrl } from "@/utils/image";
import { noticeReference } from "@/utils/notice";
import { getTimeAgo } from "@/utils/timeAgo";
import "./notices.css";

const LIMIT = 6;

const MONTHS_SHORT = [
  "জানু", "ফেব", "মার্চ", "এপ্রি", "মে", "জুন",
  "জুলাই", "আগ", "সেপ্টে", "অক্টো", "নভে", "ডিসে",
];

const MONTHS_LONG = [
  "জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন",
  "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর",
];

const YEAR_LABELS = {
  all: "সকল বর্ষ",
  "1st": "১ম বর্ষ",
  "2nd": "২য় বর্ষ",
  "3rd": "৩য় বর্ষ",
  "4th/final": "৪র্থ বর্ষ",
  "প্রাক্তন": "প্রাক্তন শিক্ষার্থী",
};

const SORT_OPTIONS = [
  { value: "latest", label: "সর্বশেষ প্রথম" },
  { value: "oldest", label: "পুরাতন প্রথম" },
  { value: "title", label: "শিরোনাম অনুযায়ী" },
];

const SORT_LABELS = Object.fromEntries(
  SORT_OPTIONS.map((option) => [option.value, option.label])
);

// Category tones reuse the portal badge palette from portal.css so the cards
// match every other list page: exam dispatches read red, fieldwork and
// scholarships gold, academic notices green and routine updates neutral.
const CATEGORY_TONES = [
  { pattern: /পরীক্ষা|ভাইভা|ফলাফল|নির্বাচনী/, tone: "badge-red" },
  { pattern: /মাঠকর্ম|ইন্টার্নশিপ|উপবৃত্তি|বৃত্তি|ট্রাস্ট/, tone: "badge-gold" },
  { pattern: /অ্যাসাইনমেন্ট|সেমিনার|মনোগ্রাফ|গবেষণা|প্রজেক্ট/, tone: "badge-green" },
  { pattern: /রুটিন|ক্লাস|সময়সূচি/, tone: "badge-gray" },
];

function toneFor(category = "") {
  return CATEGORY_TONES.find(({ pattern }) => pattern.test(category))?.tone ?? "badge-green";
}

function parseDate(iso) {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? null : date;
}

function dateParts(iso) {
  const date = parseDate(iso);
  if (!date) {
    return { day: "--", monthShort: "", monthLong: "", year: "" };
  }
  return {
    day: bn(date.getDate()),
    monthShort: MONTHS_SHORT[date.getMonth()],
    monthLong: MONTHS_LONG[date.getMonth()],
    year: bn(date.getFullYear()),
  };
}

function fullDate(iso) {
  const parts = dateParts(iso);
  return parts.day === "--" ? "—" : `${parts.day} ${parts.monthLong}, ${parts.year}`;
}

const plainText = (text = "") => String(text).replace(/\s+/g, " ").trim();

function excerpt(text = "", max = 170) {
  const value = plainText(text);
  return value.length > max ? `${value.slice(0, max).trimEnd()}…` : value;
}

function pageItems(current, total) {
  if (total <= 7) {
    return Array.from({ length: total }, (_, index) => index + 1);
  }

  const pages = [1];
  for (let page = current - 1; page <= current + 1; page += 1) {
    if (page > 1 && page < total) pages.push(page);
  }
  pages.push(total);

  const unique = [...new Set(pages)].sort((a, b) => a - b);
  const result = [];
  unique.forEach((page, index) => {
    if (index > 0 && page - unique[index - 1] > 1) result.push("gap");
    result.push(page);
  });
  return result;
}

async function fetchNotices({ queryKey }) {
  const [, params] = queryKey;
  const query = new URLSearchParams();
  if (params.search) query.set("search", params.search);
  if (params.year && params.year !== "all") query.set("year", params.year);
  if (params.sort === "oldest") query.set("sort", "publishDate");
  else if (params.sort === "title") query.set("sort", "title");
  query.set("page", String(params.page));
  query.set("limit", String(params.limit));

  const res = await apiFetch(`/api/notices?${query.toString()}`);
  if (!res?.success) throw new Error(res?.message || "নোটিশ লোড করা যায়নি");
  return res;
}

function NoticesContent() {
  // search / year / sort / page all live in the URL (?search=&year=&sort=&page=)
  const { values, set, searchInput, setSearchInput } = useUrlListState({
    search: "",
    year: "all",
    sort: "latest",
    page: 1,
  });
  const { search, year, sort, page } = values;

  const [selectedId, setSelectedId] = useState(null);
  const [copied, setCopied] = useState(false);
  const detailRef = useRef(null);
  const detailCardRef = useRef(null);
  const copyTimer = useRef(null);

  useEffect(() => () => clearTimeout(copyTimer.current), []);

  const { data, isPending, isFetching, isError, error } = useQuery({
    queryKey: ["notices", { search, year, sort, page, limit: LIMIT }],
    queryFn: fetchNotices,
  });

  const notices = data?.data ?? [];
  const total = data?.pagination?.total ?? 0;
  const totalPages = data?.pagination?.totalPages ?? 1;
  const selected = notices.find((notice) => notice._id === selectedId) ?? notices[0] ?? null;

  // Reset the detail pane's own scroll position when the preview changes.
  useEffect(() => {
    if (detailCardRef.current) detailCardRef.current.scrollTop = 0;
  }, [selected?._id]);

  const isDefaultView =
    !search && year === "all" && sort === "latest" && page === 1;
  const pinned = isDefaultView
    ? notices.find((notice) => notice.important) ?? notices[0] ?? null
    : null;

  const activeFilters = [];
  if (search) {
    activeFilters.push({
      key: "search",
      label: `“${search}”`,
      clear: () => {
        setSearchInput("");
        set({ search: "" });
      },
    });
  }
  if (year !== "all") {
    activeFilters.push({
      key: "year",
      label: YEAR_LABELS[year] ?? year,
      clear: () => set({ year: "all" }),
    });
  }
  if (sort !== "latest") {
    activeFilters.push({
      key: "sort",
      label: SORT_LABELS[sort] ?? sort,
      clear: () => set({ sort: "latest" }),
    });
  }

  const from = total === 0 ? 0 : (page - 1) * LIMIT + 1;
  const to = Math.min(page * LIMIT, total);

  const selectNotice = (id) => {
    setSelectedId(id);
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(max-width: 1023px)").matches
    ) {
      window.requestAnimationFrame(() =>
        detailRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
      );
    }
  };

  const resetFilters = () => {
    setSearchInput("");
    set({ search: "", year: "all", sort: "latest" });
  };

  const copyLink = async (id) => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/notices/${id}`);
      setCopied(true);
      clearTimeout(copyTimer.current);
      copyTimer.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable — nothing to report */
    }
  };

  const selectedParagraphs = selected
    ? String(selected.description ?? "")
        .split(/\n{2,}/)
        .map((paragraph) => paragraph.trim())
        .filter(Boolean)
    : [];
  const selectedIsLong = selected
    ? String(selected.description ?? "").length > 700
    : false;
  const related = selected
    ? notices.filter((notice) => notice._id !== selected._id).slice(0, 3)
    : [];

  return (
    <Reveal className="notices-page page-width" y={14}>
      {pinned && (
        <section className="ntc-urgent" aria-labelledby="ntc-urgent-title">
          <div className="ntc-urgent-main">
            <div className="ntc-urgent-tags">
              <span
                className={`badge ${pinned.important ? "badge-red" : "badge-green"}`}
              >
                <FaBullhorn aria-hidden="true" />
                {pinned.important ? "জরুরি বিজ্ঞপ্তি" : "সর্বশেষ বিজ্ঞপ্তি"}
              </span>
              <span className="badge badge-gray">স্মারক: {noticeReference(pinned)}</span>
              <span className="badge badge-gray">
                <FaRegClock aria-hidden="true" />
                {getTimeAgo(pinned.publishDate ?? pinned.createdAt)}
              </span>
            </div>
            <h2 id="ntc-urgent-title">
              <Link href={`/notices/${pinned._id}`}>{pinned.title}</Link>
            </h2>
            <p className="ntc-urgent-excerpt">{excerpt(pinned.description, 260)}</p>
            <div className="ntc-urgent-meta">
              <FaUserCircle aria-hidden="true" />
              <strong>{pinned.publishedBy?.name ?? "সমাজকর্ম বিভাগ"}</strong>
              <span className="ntc-dot" aria-hidden="true">•</span>
              <span>
                {pinned.category} · {YEAR_LABELS[pinned.year] ?? "সকল বর্ষ"}
              </span>
            </div>
          </div>
          <div className="ntc-urgent-actions">
            <Link href={`/notices/${pinned._id}`} className="btn btn-primary">
              <FaRegFileAlt aria-hidden="true" /> বিস্তারিত দেখুন
            </Link>
            <Link href={`/notices/${pinned._id}`} className="btn btn-outline">
              সম্পূর্ণ বিজ্ঞপ্তি
            </Link>
          </div>
        </section>
      )}

      <section className="ntc-toolbar" aria-label="নোটিশ ফিল্টার ও অনুসন্ধান">
        <div className="route-toolbar">
          <div className="route-search">
            <FaSearch aria-hidden="true" />
            <label htmlFor="ntc-search" className="visually-hidden">
              নোটিশের শিরোনাম বা বিষয়বস্তু খুঁজুন
            </label>
            <input
              id="ntc-search"
              type="search"
              placeholder="নোটিশের শিরোনাম বা বিষয়বস্তু খুঁজুন..."
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
            />
          </div>

          <AppSelect
            className="filter-select"
            ariaLabel="বর্ষ অনুযায়ী ফিল্টার"
            value={year}
            onChange={(key) => key != null && set({ year: String(key) })}
            items={["all", ...YEARS].map((value) => ({
              value,
              label: YEAR_LABELS[value] ?? value,
            }))}
          />

          <AppSelect
            className="filter-select"
            ariaLabel="ক্রম অনুযায়ী সাজান"
            value={sort}
            onChange={(key) => key != null && set({ sort: String(key) })}
            items={SORT_OPTIONS}
          />

          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={resetFilters}
            title="ফিল্টার রিসেট করুন"
          >
            <FaRedo aria-hidden="true" /> রিসেট
          </button>
        </div>

        <div className="ntc-filter-foot">
          {activeFilters.length > 0 ? (
            <div className="ntc-active-filters">
              <span className="ntc-active-label">ফিল্টার সক্রিয়:</span>
              {activeFilters.map((filter) => (
                <span className="ntc-filter-tag" key={filter.key}>
                  {filter.label}
                  <button
                    type="button"
                    aria-label={`${filter.label} ফিল্টার সরান`}
                    onClick={filter.clear}
                  >
                    <FaTimes aria-hidden="true" />
                  </button>
                </span>
              ))}
            </div>
          ) : (
            <span className="ntc-filter-hint">
              বর্ষ বাছাই করুন অথবা শিরোনাম দিয়ে খুঁজুন — ফলাফল সাথে সাথে হালনাগাদ হবে।
            </span>
          )}
        </div>
      </section>

      <div className={`ntc-grid${selected ? "" : " is-single"}`}>
        <div className="ntc-list-col">
          {isPending ? (
            <div aria-busy="true" aria-live="polite">
              <LoadingSkeleton variant="notice" count={LIMIT} />
            </div>
          ) : isError ? (
            <EmptyState
              icon="⚠️"
              title="নোটিশ লোড করা যায়নি"
              text={error?.message || "সার্ভারে সমস্যা হয়েছে, আবার চেষ্টা করুন।"}
              actionLabel="আবার চেষ্টা করুন"
              actionHref="/notices"
            />
          ) : notices.length === 0 ? (
            <EmptyState
              icon="🗒️"
              title="কোনো নোটিশ পাওয়া যায়নি"
              text="সার্চ টার্ম বা বর্ষ পরিবর্তন করে আবার চেষ্টা করুন, অথবা বিভাগীয় কার্যালয়ে যোগাযোগ করুন।"
              actionLabel="সব নোটিশ দেখুন"
              onAction={resetFilters}
            />
          ) : (
            <ul
              className="ntc-list"
              aria-label="নোটিশ সমূহ"
              aria-busy={isFetching}
            >
              {notices.map((notice) => {
                const parts = dateParts(notice.publishDate ?? notice.createdAt);
                const active = selected?._id === notice._id;
                return (
                  <li key={notice._id}>
                    <div className={`ntc-card${active ? " is-active" : ""}`}>
                      {/* The whole card is a real link to the detail route.
                          Preview and CTA controls sit above it with their own
                          z-index so they stay independently clickable. */}
                      <Link
                        href={`/notices/${notice._id}`}
                        className="ntc-card-hit"
                        aria-label={`${notice.title} — বিস্তারিত দেখুন`}
                      />

                      <time
                        className="ntc-date"
                        dateTime={notice.publishDate ?? notice.createdAt}
                      >
                        <span className="ntc-date-month">{parts.monthShort}</span>
                        <b>{parts.day}</b>
                        <span className="ntc-date-year">{parts.year}</span>
                      </time>

                      <div className="ntc-card-body">
                        <div className="ntc-card-tags">
                          <span className={`badge ${toneFor(notice.category)}`}>
                            {notice.category}
                          </span>
                          <span className="pill">
                            {YEAR_LABELS[notice.year] ?? "সকল বর্ষ"}
                          </span>
                          {notice.important && (
                            <span className="badge badge-red">
                              গুরুত্বপূর্ণ
                            </span>
                          )}
                        </div>

                        <h3 className="ntc-card-title">{notice.title}</h3>
                        <p className="ntc-card-excerpt">
                          {excerpt(notice.description, 160)}
                        </p>

                        <div className="ntc-card-foot">
                          <span className="ntc-card-meta">
                            <FaUserCircle aria-hidden="true" />
                            <span className="ntc-card-author">
                              {notice.publishedBy?.name ?? "সমাজকর্ম বিভাগ"}
                            </span>
                            <span className="ntc-dot is-time" aria-hidden="true">
                              •
                            </span>
                            <span className="ntc-card-time">
                              {getTimeAgo(notice.publishDate ?? notice.createdAt)}
                            </span>
                          </span>
                          <span className="ntc-card-actions">
                            <button
                              type="button"
                              className="ntc-card-preview"
                              aria-label={`${notice.title} — এখানেই প্রিভিউ দেখুন`}
                              onClick={() => selectNotice(notice._id)}
                            >
                              <FaEye aria-hidden="true" /> প্রিভিউ
                            </button>
                            <Link
                              href={`/notices/${notice._id}`}
                              className="ntc-card-cta"
                            >
                              বিস্তারিত <FaArrowRight aria-hidden="true" />
                            </Link>
                          </span>
                        </div>
                      </div>

                      {notice.images?.[0] && (
                        <span className="ntc-card-thumb" aria-hidden="true">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={optimizedImageUrl(notice.images[0], 256)}
                            alt=""
                            loading="lazy"
                            decoding="async"
                          />
                        </span>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          {!isPending && !isError && notices.length > 0 && (
            <div className="ntc-pager">
              <p className="ntc-pager-summary">
                মোট <b>{bn(total)}</b>টি বিজ্ঞপ্তির মধ্যে <b>{bn(from)}–{bn(to)}</b>{" "}
                প্রদর্শিত হচ্ছে
              </p>

              {totalPages > 1 && (
                <Pagination.Root
                  aria-label="নোটিশ পেজিনেশন"
                  className="ntc-pagination"
                >
                  <Pagination.Content>
                    <Pagination.Item>
                      <Pagination.Previous
                        aria-label="পূর্ববর্তী পৃষ্ঠা"
                        isDisabled={page === 1}
                        onPress={() => set({ page: (value) => Math.max(1, value - 1) })}
                      >
                        <Pagination.PreviousIcon />
                      </Pagination.Previous>
                    </Pagination.Item>

                    {pageItems(page, totalPages).map((item, index) =>
                      item === "gap" ? (
                        <Pagination.Item key={`gap-${index}`}>
                          <Pagination.Ellipsis />
                        </Pagination.Item>
                      ) : (
                        <Pagination.Item key={item}>
                          <Pagination.Link
                            isActive={item === page}
                            onPress={() => set({ page: item })}
                          >
                            {bn(item)}
                          </Pagination.Link>
                        </Pagination.Item>
                      )
                    )}

                    <Pagination.Item>
                      <Pagination.Next
                        aria-label="পরবর্তী পৃষ্ঠা"
                        isDisabled={page === totalPages}
                        onPress={() =>
                          set({ page: (value) => Math.min(totalPages, value + 1) })
                        }
                      >
                        <Pagination.NextIcon />
                      </Pagination.Next>
                    </Pagination.Item>
                  </Pagination.Content>
                </Pagination.Root>
              )}
            </div>
          )}
        </div>

        {selected && (
          <aside
            className="ntc-detail-col"
            ref={detailRef}
            aria-labelledby="ntc-preview-title"
          >
            <div className="ntc-detail-card" ref={detailCardRef}>
              <span className="ntc-watermark" aria-hidden="true">
                <FaCheckCircle />
              </span>

              <div className="ntc-detail-head">
                <span className="badge badge-green">
                  <FaCheckCircle aria-hidden="true" /> প্রাতিষ্ঠানিক প্রজ্ঞাপন
                </span>
                <div className="ntc-tools">
                  <button
                    type="button"
                    className={`ntc-tool${copied ? " is-copied" : ""}`}
                    title={copied ? "লিংক কপি হয়েছে" : "লিংক কপি করুন"}
                    aria-label={copied ? "লিংক কপি হয়েছে" : "নোটিশের লিংক কপি করুন"}
                    onClick={() => copyLink(selected._id)}
                  >
                    {copied ? <FaCheck aria-hidden="true" /> : <FaLink aria-hidden="true" />}
                  </button>
                </div>
              </div>

              <div className="ntc-letterhead">
                <span>গণপ্রজাতন্ত্রী বাংলাদেশ সরকার</span>
                <p className="ntc-letterhead-dept">সমাজকর্ম বিভাগ — সখিপুর সরকারি কলেজ</p>
                <p>সখিপুর, টাঙ্গাইল | জাতীয় বিশ্ববিদ্যালয় কোড: ৫৩১০</p>
                <div className="ntc-letterhead-meta">
                  <span>স্মারক নং: {noticeReference(selected)}</span>
                  <span>তারিখ: {fullDate(selected.publishDate ?? selected.createdAt)}</span>
                </div>
              </div>

              <div className="ntc-detail-body">
                <h2 className="ntc-detail-title" id="ntc-preview-title">
                  {selected.title}
                </h2>

                <div className="ntc-note">
                  <FaRegCalendarAlt aria-hidden="true" />
                  <div>
                    <b>প্রকাশের তারিখ</b>
                    <span>
                      {fullDate(selected.publishDate ?? selected.createdAt)} ·{" "}
                      {getTimeAgo(selected.publishDate ?? selected.createdAt)}
                    </span>
                  </div>
                </div>

                <div className="ntc-prose-wrap">
                  <div className={`ntc-prose${selectedIsLong ? " is-clipped" : ""}`}>
                    {selectedParagraphs.map((paragraph, index) => (
                      <p key={index}>{paragraph}</p>
                    ))}
                  </div>
                  {selectedIsLong && <span className="ntc-prose-fade" aria-hidden="true" />}
                </div>

                {selectedIsLong && (
                  <Link
                    href={`/notices/${selected._id}`}
                    className="ntc-readmore"
                  >
                    সম্পূর্ণ বিজ্ঞপ্তিটি পড়ুন <FaArrowRight aria-hidden="true" />
                  </Link>
                )}

                {selected.images?.length > 0 && (
                  <div className="ntc-detail-media">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={optimizedImageUrl(selected.images[0], 640)}
                      alt={`${selected.title} — সংযুক্ত ছবি`}
                      loading="lazy"
                      decoding="async"
                    />
                    {selected.images.length > 1 && (
                      <span className="ntc-media-count">
                        +{bn(selected.images.length - 1)}টি ছবি
                      </span>
                    )}
                  </div>
                )}

                <div className="ntc-sign">
                  <span className="ntc-stamp" aria-hidden="true">
                    <b>OFFICIAL SEAL</b>
                    <span>সমাজকর্ম বিভাগ</span>
                    <span>সখিপুর কলেজ</span>
                  </span>
                  <div className="ntc-sign-copy">
                    <p className="ntc-sign-name">
                      {selected.publishedBy?.name ?? "সমাজকর্ম বিভাগ"}
                    </p>
                    <p className="ntc-sign-role">
                      {ROLE_LABELS_BN[selected.publishedBy?.role] ?? "বিভাগীয় অফিস"} ·
                      সমাজকর্ম বিভাগ
                    </p>
                    <p className="ntc-sign-role">সখিপুর সরকারি কলেজ</p>
                  </div>
                </div>
              </div>

              <div className="ntc-detail-actions">
                <Link
                  href={`/notices/${selected._id}`}
                  className="btn btn-primary"
                >
                  <FaRegFileAlt aria-hidden="true" /> সম্পূর্ণ বিজ্ঞপ্তি দেখুন
                </Link>
              </div>

              {related.length > 0 && (
                <div className="ntc-related">
                  <h3>
                    <FaArchive aria-hidden="true" /> সম্পর্কিত নোটিশ
                  </h3>
                  <div className="ntc-related-list">
                    {related.map((notice) => {
                      const parts = dateParts(notice.publishDate ?? notice.createdAt);
                      return (
                        <Link
                          key={notice._id}
                          href={`/notices/${notice._id}`}
                          className="ntc-related-item"
                        >
                          <span className="ntc-related-date">
                            {parts.day} {parts.monthShort}, {parts.year}
                          </span>
                          <span className="ntc-related-title">{notice.title}</span>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}

              <span className="visually-hidden" aria-live="polite">
                {copied ? "নোটিশের লিংক কপি হয়েছে" : ""}
              </span>
            </div>
          </aside>
        )}
      </div>

      <section className="ntc-bottom" aria-label="নোটিশ সহায়তা ও আর্কাইভ">
        <Link href="/notices?sort=oldest" className="ntc-bottom-item">
          <span className="ntc-bottom-icon" aria-hidden="true">
            <FaArchive />
          </span>
          <span className="ntc-bottom-copy">
            <strong>নোটিশ আর্কাইভ</strong>
            <small>পুরাতন থেকে নতুন ক্রমে সব প্রজ্ঞাপন দেখুন।</small>
          </span>
        </Link>

        <Link href="/profile" className="ntc-bottom-item">
          <span className="ntc-bottom-icon" aria-hidden="true">
            <FaBell />
          </span>
          <span className="ntc-bottom-copy">
            <strong>প্রোফাইল ও নোটিফিকেশন</strong>
            <small>আমার প্রোফাইল ও নোটিফিকেশন দেখুন।</small>
          </span>
        </Link>

        <button
          type="button"
          className="btn btn-primary ntc-bottom-cta"
          onClick={resetFilters}
        >
          <FaRegFileAlt aria-hidden="true" /> সব নোটিশ দেখুন
        </button>
    </section>
    </Reveal>
  );
}

export default function NoticesPage() {
  return (
    <>
      <PageHero eyebrow="বিভাগীয় তথ্য" title="নোটিশ বোর্ড">
        <p>সমাজকর্ম বিভাগ, সখিপুর সরকারি কলেজের সর্বশেষ বিজ্ঞপ্তি ও একাডেমিক আপডেট।</p>
      </PageHero>
      <Suspense
        fallback={
          <div className="page-width">
            <LoadingSkeleton variant="table" />
          </div>
        }
      >
        <NoticesContent />
      </Suspense>
    </>
  );
}
