"use client";

import { FaPlus } from "react-icons/fa";

export function IconButton({
  label,
  onClick,
  disabled = false,
  danger = false,
  children,
  className = "",
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-transparent text-[var(--c-muted)] transition hover:bg-[var(--c-bg)] hover:text-[var(--c-primary)] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[rgba(22,163,74,0.16)] disabled:cursor-not-allowed disabled:opacity-35 ${
        danger
          ? "hover:bg-[var(--c-danger-bg)] hover:text-[var(--c-danger)]"
          : ""
      } ${className}`}
    >
      {children}
    </button>
  );
}

export function AddButton({ children, onClick, className = "" }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--c-success-line)] bg-[var(--c-accent-soft)]/45 px-4 text-[12.5px] font-extrabold text-[var(--c-accent-strong)] transition hover:border-[var(--c-accent)] hover:bg-[var(--c-accent-soft)] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[rgba(22,163,74,0.16)] ${className}`}
    >
      <FaPlus aria-hidden="true" />
      {children}
    </button>
  );
}

export function EmptyState({ icon: Icon, title, text, children }) {
  return (
    <div className="rounded-xl border border-dashed border-[var(--c-line)] bg-[var(--c-bg)]/60 px-5 py-7 text-center">
      {Icon ? (
        <span className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-white text-[var(--c-accent-strong)] shadow-sm">
          <Icon aria-hidden="true" />
        </span>
      ) : null}
      {title ? (
        <p className="mt-3 text-[13px] font-extrabold text-[var(--c-primary)]">
          {title}
        </p>
      ) : null}
      {text ? (
        <p className="mx-auto mt-1 max-w-md text-[12px] leading-relaxed text-[var(--c-muted)]">
          {text}
        </p>
      ) : null}
      {children ? <div className="mt-4 flex justify-center">{children}</div> : null}
    </div>
  );
}

export function FieldHint({ children }) {
  return (
    <p className="text-[11.5px] leading-relaxed text-[var(--c-muted)]">{children}</p>
  );
}
