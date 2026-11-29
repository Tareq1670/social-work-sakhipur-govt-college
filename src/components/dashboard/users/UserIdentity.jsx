"use client";

import { optimizedImageUrl } from "@/utils/image";

// Shared identity primitives for the user directory. Every surface (table row,
// detail drawer, report dialog) renders the same avatar, status chips and
// label/value rhythm so a user never looks different in two places.

const AVATAR_SIZES = {
  sm: "size-9 text-sm",
  md: "size-11 text-base",
  lg: "size-14 text-lg",
};

export function UserAvatar({ user, size = "sm" }) {
  const initial = (user?.name ?? "?").trim().charAt(0) || "?";
  const sizeClass = AVATAR_SIZES[size] ?? AVATAR_SIZES.sm;

  if (user?.avatar) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        className={`${sizeClass} shrink-0 rounded-full object-cover`}
        src={optimizedImageUrl(user.avatar, 128)}
        alt=""
        loading="lazy"
        decoding="async"
      />
    );
  }

  return (
    <span
      className={`${sizeClass} grid shrink-0 place-items-center rounded-full bg-accent font-bold leading-none text-accent-foreground`}
      aria-hidden="true"
    >
      {initial}
    </span>
  );
}

// Status pills: rendered with the shared `.dash-status` family (the same
// chips the assignment / routine / report tables use) instead of HeroUI
// chips, so a user's state reads identically across the whole dashboard.
export function UserStatusChips({ user }) {
  const chips = [];
  if (user?.role === "teacher" && user.isApproved === false) {
    chips.push({ key: "pending", tone: "warning", label: "অনুমোদনের অপেক্ষায়" });
  }
  if (user?.isBlocked) {
    chips.push({ key: "blocked", tone: "danger", label: "ব্লক করা" });
  }
  if (chips.length === 0) {
    chips.push({ key: "active", tone: "active", label: "সক্রিয়" });
  }

  return (
    <span className="dash-status-row">
      {chips.map((chip) => (
        <span key={chip.key} className={`dash-status ${chip.tone}`}>
          {chip.label}
        </span>
      ))}
    </span>
  );
}

// Definition-list row. Rendered inside a <dl>; hidden when there is no value so
// the drawer never shows an empty "—" label.
export function InfoRow({ label, value }) {
  if (value === null || value === undefined || value === "") return null;
  return (
    <div className="flex items-start justify-between gap-4 border-b border-border py-2.5 last:border-b-0">
      <dt className="shrink-0 text-xs font-semibold leading-normal text-muted">
        {label}
      </dt>
      <dd className="min-w-0 break-words text-right text-sm font-semibold leading-normal text-foreground">
        {value}
      </dd>
    </div>
  );
}

export function UserIdentity({ user, size = "md", showEmail = true }) {
  return (
    <span className="flex min-w-0 items-center gap-3">
      <UserAvatar user={user} size={size} />
      <span className="min-w-0">
        <span className="block truncate text-sm font-semibold leading-tight text-foreground">
          {user?.name || "—"}
        </span>
        {showEmail ? (
          <span className="block truncate text-xs leading-normal text-muted">
            {user?.email || "—"}
          </span>
        ) : null}
      </span>
    </span>
  );
}
