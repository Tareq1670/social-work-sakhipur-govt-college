import Link from "next/link";

/**
 * Shared empty / error placeholder (plan.md TASK 6.7).
 *
 * One implementation for both "no results" and "failed to load" states, so the
 * action button, copy structure and styling stay identical across views. This
 * file is the canonical location — `components/portal/EmptyState.jsx` was
 * retired in favour of it.
 *
 * @param {import("react").ReactNode} icon   glyph shown in the round badge
 * @param {string} title                     heading (omit for error-only text)
 * @param {string} text                      supporting line / error message
 * @param {string} [actionLabel]             CTA label
 * @param {string} [actionHref]              renders a `<Link>` CTA
 * @param {() => void} [onAction]            renders a `<button>` CTA instead
 */
export default function EmptyState({
  icon,
  title,
  text,
  actionLabel,
  actionHref,
  onAction,
  className = "",
}) {
  let action = null;
  if (actionLabel && onAction) {
    action = (
      <button type="button" className="solid-action" onClick={onAction}>
        {actionLabel}
      </button>
    );
  } else if (actionLabel && actionHref) {
    action = (
      <Link href={actionHref} className="solid-action">
        {actionLabel}
      </Link>
    );
  }

  return (
    <div className={`empty-state ${className}`.trim()}>
      {icon ? <div className="empty-icon">{icon}</div> : null}
      {title ? <h3>{title}</h3> : null}
      {text ? <p>{text}</p> : null}
      {action}
    </div>
  );
}
