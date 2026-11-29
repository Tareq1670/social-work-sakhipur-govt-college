"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

// URL-synced state for list views (search + filters + pagination).
//
// Every list in the app reads its query string from here, sends it to the API
// (the fetchers build their own `URLSearchParams` from these values) and writes
// it back, so a refresh, a bookmark or a shared link always reproduces the same
// page of results (TASK 6.3).
//
// Why one hook writes the whole query string instead of one setter per key:
// two independent `router.replace()` calls in the same tick both build their
// URL from the *same* `searchParams`, so the second silently drops the first
// (`setYear(x); setPage(1)` would lose the page reset). Committing every key in
// one pass removes that race.
//
// Conventions:
// - A key whose value equals its default is deleted from the URL, so default
//   views stay on clean `/notices`-style URLs.
// - Changing any key other than `page` resets `page` to its default, so a new
//   filter never leaves the user on an out-of-range page.
// - Unrelated query params already on the URL are preserved.
// - `search` is debounced: `searchInput` updates on every keystroke while the
//   committed value (and therefore the request) settles after `searchDebounce`.
//
// NOTE: a component calling this hook lives inside a <Suspense> boundary —
// required because of `useSearchParams` (Missing Suspense boundary build
// error). Each list component wraps its own export, unless its page is dynamic.
//
// Usage:
//   const { values, set, searchInput, setSearchInput } = useUrlListState({
//     search: "", year: "all", page: 1,
//   });
//   const { search, year, page } = values;
//   set({ year: key });            // resets page to 1
//   set({ page: (p) => p + 1 });   // accepts an updater like useState
//
//   // Two lists on one page can each keep their own URL-synced search:
//   useUrlListState({ rosterSearch: "", rosterYear: "all" }, { searchKey: "rosterSearch" });
const DEFAULT_SEARCH_DEBOUNCE = 350;

// Coerce a raw query-string value back to the type of its default, falling
// back to the default when the param is missing or malformed.
function coerce(raw, fallback) {
  if (raw === null || raw === undefined) return fallback;
  if (typeof fallback === "number") {
    const parsed = Number.parseInt(raw, 10);
    return Number.isFinite(parsed) && parsed >= 1 ? parsed : fallback;
  }
  if (typeof fallback === "boolean") return raw === "true" || raw === "1";
  return raw;
}

const has = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);

export function useUrlListState(defaults = {}, options = {}) {
  const {
    searchKey = "search",
    searchDebounce = DEFAULT_SEARCH_DEBOUNCE,
  } = options;
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const hasSearch = has(defaults, searchKey);

  // Derived straight from the URL, so the back/forward buttons and a shared
  // link are always reflected in the UI.
  const values = {};
  for (const [key, fallback] of Object.entries(defaults)) {
    values[key] = coerce(searchParams.get(key), fallback);
  }

  // Refs keep `set` identity stable across renders. TanStack Query re-renders
  // a list on every fetch, and an unstable `set` would restart the debounce
  // timer each time, so `search` would never commit while a request is in
  // flight. Refs are refreshed in an effect (after commit), so a handler can
  // never observe state from a render React discarded.
  const latestRef = useRef({ router, pathname, searchParams, defaults });
  const valuesRef = useRef(values);
  useEffect(() => {
    latestRef.current = { router, pathname, searchParams, defaults };
    valuesRef.current = values;
  });

  const set = useCallback((patch) => {
    const { router, pathname, searchParams, defaults } = latestRef.current;
    const next = {};

    for (const [key, fallback] of Object.entries(defaults)) {
      const current = coerce(searchParams.get(key), fallback);
      if (!has(patch, key)) {
        next[key] = current;
      } else {
        const value = patch[key];
        next[key] = typeof value === "function" ? value(current) : value;
      }
    }

    // A new filter invalidates the current page number.
    const changesFilter = Object.keys(patch).some((key) => key !== "page");
    if (changesFilter && has(defaults, "page")) next.page = defaults.page;

    const params = new URLSearchParams(searchParams.toString());
    for (const [key, fallback] of Object.entries(defaults)) {
      if (next[key] === fallback) {
        params.delete(key);
      } else {
        params.set(key, String(next[key]));
      }
    }

    const query = params.toString();
    const target = query ? `${pathname}?${query}` : pathname;
    const current = searchParams.toString();
    const currentUrl = current ? `${pathname}?${current}` : pathname;
    if (target === currentUrl) return;
    router.replace(target, { scroll: false });
  }, []);

  // Immediate value for the controlled input; the committed value lives in
  // `values[searchKey]`. Seeded from the URL so a refresh keeps the typed term.
  const [searchInput, setSearchInput] = useState(() =>
    hasSearch ? String(values[searchKey] ?? "") : ""
  );

  useEffect(() => {
    if (!hasSearch) return undefined;
    const trimmed = searchInput.trim();
    if (trimmed === valuesRef.current[searchKey]) return undefined;
    const timer = setTimeout(() => set({ [searchKey]: trimmed }), searchDebounce);
    return () => clearTimeout(timer);
  }, [searchInput, hasSearch, searchKey, searchDebounce, set]);

  // `searchInput` is the only state here that is not derived from the URL, so
  // it is also the only one that can go stale: a header search or a nav link
  // can change the search param while this view stays mounted (same route, new
  // query). Adopt the new term unless the user has typed since the last
  // commit — their pending edit is newer than the URL and must win, and
  // clobbering it would also cancel the debounce timer below.
  const committedValue = hasSearch ? String(values[searchKey] ?? "") : "";
  const committedRef = useRef(committedValue);
  useEffect(() => {
    if (!hasSearch) return undefined;
    if (committedRef.current === committedValue) return undefined;
    const untouched = searchInput.trim() === committedRef.current;
    committedRef.current = committedValue;
    if (untouched) setSearchInput(committedValue);
    return undefined;
  }, [hasSearch, committedValue, searchInput]);

  return { values, set, searchInput, setSearchInput };
}
