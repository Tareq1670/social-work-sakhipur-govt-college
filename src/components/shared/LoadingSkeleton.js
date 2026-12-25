"use client";

import { Skeleton } from "@heroui/react";

/**
 * Shared loading placeholders (plan.md TASK 6.6).
 *
 * Uses HeroUI <Skeleton> for a consistent shimmer across all data-fetching
 * surfaces. Each variant mirrors the layout of the data it stands in for so
 * nothing jumps when the response arrives.
 *
 * Variants that return only placeholder *items* (notice/blog/assignment/home-*)
 * let the caller keep its own list/grid wrapper so spacing matches the loaded
 * state. Container-style variants (table/text/profile) render their own wrapper.
 */
function Sk({ className = "", animationType = "shimmer" }) {
  return <Skeleton animationType={animationType} className={className} />;
}

function NoticeRow() {
  return (
    <div className="ntc-skeleton" aria-hidden="true">
      <Sk className="ntc-sk-date" />
      <div className="ntc-sk-body">
        <Sk className="ntc-sk-line is-tag" />
        <Sk className="ntc-sk-line is-title" />
        <Sk className="ntc-sk-line is-full" />
        <Sk className="ntc-sk-line is-short" />
      </div>
    </div>
  );
}

function BlogCard() {
  return (
    <div className="dynamic-blog-card" aria-hidden="true">
      <Sk className="h-[210px] w-full rounded-none" />
      <div className="dynamic-blog-card-body">
        <Sk className="h-3 w-16 rounded" />
        <Sk className="mt-2 h-5 w-3/4 rounded" />
        <Sk className="mt-2 h-3 w-full rounded" />
        <Sk className="mt-1 h-3 w-full rounded" />
        <div className="mt-4 flex items-center justify-between gap-3">
          <Sk className="h-3 w-28 rounded" />
          <Sk className="h-3 w-14 rounded" />
        </div>
      </div>
    </div>
  );
}

function AssignmentCard() {
  return (
    <article aria-hidden="true">
      <div className="assignment-top">
        <Sk className="h-4 w-20 rounded" />
        <Sk className="h-4 w-12 rounded" />
      </div>
      <Sk className="mt-3 h-4 w-24 rounded" />
      <Sk className="mt-3 h-6 w-3/4 rounded" />
      <Sk className="mt-2 h-3 w-full rounded" />
      <Sk className="mt-2 h-3 w-5/6 rounded" />
      <div className="mt-4 space-y-2">
        <Sk className="h-3 w-40 rounded" />
        <Sk className="h-3 w-32 rounded" />
      </div>
      <Sk className="mt-5 h-4 w-28 rounded" />
    </article>
  );
}

function TableRow() {
  return (
    <div
      className="flex items-center gap-4 border-b border-border py-4 last:border-b-0"
      aria-hidden="true"
    >
      <Sk className="h-9 w-9 shrink-0 rounded-full" />
      <Sk className="h-4 w-40 rounded" />
      <Sk className="h-4 w-24 rounded" />
      <Sk className="ml-auto h-4 w-20 rounded" />
    </div>
  );
}

function TextLine({ className = "w-full" }) {
  return <Sk className={`h-3 rounded ${className}`.trim()} />;
}

function ProfileShell() {
  return (
    <div className="profile-page" aria-hidden="true">
      <div className="profile-identity">
        <div className="profile-identity-main">
          <Sk className="h-[92px] w-[92px] shrink-0 rounded-full" />
          <div className="w-full max-w-xs">
            <Sk className="h-6 w-40 rounded" />
            <Sk className="mt-3 h-4 w-52 rounded" />
            <Sk className="mt-3 h-3 w-32 rounded" />
          </div>
        </div>
      </div>
      <div className="profile-layout">
        <div className="profile-side">
          <div className="profile-panel">
            <Sk className="h-5 w-32 rounded" />
            <div className="mt-5 space-y-4">
              <TextLine className="w-full" />
              <TextLine className="w-full" />
              <TextLine className="w-full" />
              <TextLine className="w-full" />
              <TextLine className="w-full" />
            </div>
          </div>
        </div>
        <div className="profile-main">
          {[0, 1].map((i) => (
            <div key={i} className="profile-post">
              <div className="profile-post-head">
                <Sk className="h-11 w-11 shrink-0 rounded-full" />
                <div className="flex-1">
                  <Sk className="h-4 w-32 rounded" />
                  <Sk className="mt-2 h-3 w-24 rounded" />
                </div>
              </div>
              <div className="profile-post-body">
                <Sk className="h-5 w-2/3 rounded" />
                <Sk className="mt-3 h-3 w-full rounded" />
                <Sk className="mt-2 h-3 w-4/5 rounded" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function HomeBlogCard() {
  return (
    <article className="blog-card" aria-hidden="true">
      <div className="blog-image">
        <Sk className="absolute inset-0 h-full w-full rounded-none" />
      </div>
      <div className="blog-content">
        <Sk className="h-3 w-24 rounded" />
        <Sk className="mt-3 h-5 w-full rounded" />
        <Sk className="mt-2 h-5 w-4/5 rounded" />
        <div className="blog-footer">
          <div className="flex items-center gap-2">
            <Sk className="h-[30px] w-[30px] rounded-full" />
            <Sk className="h-3 w-24 rounded" />
          </div>
          <Sk className="h-8 w-8 rounded-full" />
        </div>
      </div>
    </article>
  );
}

function HomeNoticeCard() {
  return (
    <div className="notice-card" aria-hidden="true">
      <div className="notice-date">
        <Sk className="h-7 w-10 rounded" />
        <Sk className="mt-2 h-3 w-12 rounded" />
      </div>
      <div className="notice-body" style={{ width: "100%" }}>
        <Sk className="h-5 w-20 rounded-full" />
        <Sk className="mt-3 h-5 w-full rounded" />
        <Sk className="mt-2 h-5 w-5/6 rounded" />
        <Sk className="mt-3 h-3 w-full rounded" />
        <Sk className="mt-2 h-3 w-4/5 rounded" />
        <Sk className="mt-4 h-4 w-24 rounded" />
      </div>
    </div>
  );
}

// Default item counts track the page's own LIMIT where one exists.
const DEFAULT_COUNT = {
  notice: 4,
  blog: 3,
  assignment: 6,
  table: 6,
  text: 4,
  "home-blog": 3,
  "home-notice": 3,
};

export default function LoadingSkeleton({ variant = "text", count, className = "" }) {
  if (variant === "profile") {
    return <ProfileShell />;
  }

  const items = Array.from({ length: count ?? DEFAULT_COUNT[variant] ?? 4 });

  switch (variant) {
    case "notice":
      return <>{items.map((_, i) => <NoticeRow key={i} />)}</>;
    case "blog":
      return <>{items.map((_, i) => <BlogCard key={i} />)}</>;
    case "assignment":
      return <>{items.map((_, i) => <AssignmentCard key={i} />)}</>;
    case "home-blog":
      return <>{items.map((_, i) => <HomeBlogCard key={i} />)}</>;
    case "home-notice":
      return <>{items.map((_, i) => <HomeNoticeCard key={i} />)}</>;
    case "table":
      return (
        <div className={`px-6 py-2 ${className}`.trim()} aria-hidden="true">
          {items.map((_, i) => (
            <TableRow key={i} />
          ))}
        </div>
      );
    case "text":
    default:
      return (
        <div className={`space-y-3 ${className}`.trim()} aria-hidden="true">
          {items.map((_, i) => (
            <TextLine key={i} className="w-full" />
          ))}
        </div>
      );
  }
}
