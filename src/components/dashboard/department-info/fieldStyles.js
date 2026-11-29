"use client";

// Shared control skins for the department-info forms. Tailwind utilities now
// win over the app's element resets (see portal.css), so these can stay as
// utility strings instead of another stylesheet.
export const INPUT_CLASS =
  "h-11 w-full rounded-xl border border-[var(--c-line)] bg-white px-3.5 text-[13px] text-[var(--c-text)] shadow-sm outline-none transition placeholder:text-[var(--c-placeholder)] focus:border-[var(--c-accent)] focus:ring-4 focus:ring-[rgba(22,163,74,0.12)]";

export const TEXTAREA_CLASS =
  "min-h-28 w-full resize-y rounded-xl border border-[var(--c-line)] bg-white px-3.5 py-3 text-[13px] leading-relaxed text-[var(--c-text)] shadow-sm outline-none transition placeholder:text-[var(--c-placeholder)] focus:border-[var(--c-accent)] focus:ring-4 focus:ring-[rgba(22,163,74,0.12)]";
