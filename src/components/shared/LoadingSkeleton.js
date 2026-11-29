/**
 * Shared loading placeholders (plan.md TASK 6.6 — "shared across all data fetching").
 *
 * Every data-bound view renders one of these while TanStack Query reports
 * `isPending`, so the app has one skeleton language instead of a bespoke
 * pulsing block per page.
 *
 * Each variant mirrors the layout of the data it stands in for, so nothing
 * jumps when the response arrives. The component returns only the placeholder
 * *items* (variants `notice` / `blog` / `assignment`) — the caller keeps its own
 * list/grid wrapper so spacing matches the loaded state. Container-style
 * variants (`table`, `text`, `profile`) render their own wrapper.
 *
 *   notice       `.ntc-skeleton` rows: date block + title + excerpt
 *   blog         `.dynamic-blog-card` — image, badge, title, lines
 *   assignment   assignment-grid `<article>` — year/status + title + meta
 *   table        dashboard `.dash-card` rows (avatar + columns)
 *   text         N plain lines for generic panels
 *   profile      the full profile-page shell
 *
 * Only literal Tailwind classes are used so Tailwind v4's scanner can see them.
 */

function NoticeRow() {
  return (
    <div className="ntc-skeleton" aria-hidden="true">
      <div className="ntc-sk-date" />
      <div className="ntc-sk-body">
        <div className="ntc-sk-line is-tag" />
        <div className="ntc-sk-line is-title" />
        <div className="ntc-sk-line is-full" />
        <div className="ntc-sk-line is-short" />
      </div>
    </div>
  );
}

function BlogCard() {
  return (
    <div className="dynamic-blog-card" aria-hidden="true">
      <div className="h-[210px] w-full animate-pulse bg-gray-200" />
      <div className="dynamic-blog-card-body">
        <div className="h-3 w-16 animate-pulse rounded bg-gray-200" />
        <div className="mt-2 h-5 w-3/4 animate-pulse rounded bg-gray-200" />
        <div className="mt-2 h-3 w-full animate-pulse rounded bg-gray-100" />
        <div className="mt-1 h-3 w-full animate-pulse rounded bg-gray-100" />
      </div>
    </div>
  );
}

function AssignmentCard() {
  return (
    <article aria-hidden="true">
      <div className="assignment-top">
        <span className="block h-4 w-20 animate-pulse rounded bg-gray-200" />
        <small className="block h-4 w-12 animate-pulse rounded bg-gray-100" />
      </div>
      <div className="mt-3 h-4 w-24 animate-pulse rounded bg-gray-100" />
      <div className="mt-3 h-6 w-3/4 animate-pulse rounded bg-gray-200" />
      <div className="mt-2 h-3 w-full animate-pulse rounded bg-gray-100" />
      <div className="mt-2 h-3 w-5/6 animate-pulse rounded bg-gray-100" />
    </article>
  );
}

function TableRow() {
  return (
    <div
      className="flex items-center gap-4 border-b border-border py-4 last:border-b-0"
      aria-hidden="true"
    >
      <span className="block h-9 w-9 shrink-0 animate-pulse rounded-full bg-border" />
      <span className="block h-4 w-40 animate-pulse rounded bg-border" />
      <span className="block h-4 w-24 animate-pulse rounded bg-default" />
      <span className="ml-auto block h-4 w-20 animate-pulse rounded bg-default" />
    </div>
  );
}

function TextLine({ className }) {
  return <div className={`h-3 animate-pulse rounded bg-gray-100 ${className}`} />;
}

function ProfileShell() {
  return (
    <div className="profile-page" aria-hidden="true">
      <div className="profile-identity">
        <div className="profile-identity-main">
          <div className="h-[92px] w-[92px] shrink-0 animate-pulse rounded-full bg-gray-200" />
          <div className="w-full max-w-xs">
            <div className="h-6 w-40 animate-pulse rounded bg-gray-200" />
            <div className="mt-3 h-4 w-52 animate-pulse rounded bg-gray-100" />
            <div className="mt-3 h-3 w-32 animate-pulse rounded bg-gray-100" />
          </div>
        </div>
      </div>
      <div className="profile-layout">
        <div className="profile-side">
          <div className="profile-panel">
            <div className="h-5 w-32 animate-pulse rounded bg-gray-200" />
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
                <div className="h-11 w-11 shrink-0 animate-pulse rounded-full bg-gray-200" />
                <div className="flex-1">
                  <div className="h-4 w-32 animate-pulse rounded bg-gray-200" />
                  <div className="mt-2 h-3 w-24 animate-pulse rounded bg-gray-100" />
                </div>
              </div>
              <div className="profile-post-body">
                <div className="h-5 w-2/3 animate-pulse rounded bg-gray-200" />
                <div className="mt-3 h-3 w-full animate-pulse rounded bg-gray-100" />
                <div className="mt-2 h-3 w-4/5 animate-pulse rounded bg-gray-100" />
              </div>
            </div>
          ))}
        </div>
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
