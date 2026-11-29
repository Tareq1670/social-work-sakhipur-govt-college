"use client";

// Local draft persistence for the বিভাগ পরিচিতি editor.
//
// Long-form Bengali prose (department history, principal's message) is easy to
// lose to a refresh or a crashed tab, so every unsaved edit is mirrored to
// localStorage. The server stays the source of truth: a draft is only a
// recovery copy, never written to MongoDB on its own, and it is removed the
// moment the section is saved successfully.
//
// Shape stored under `dept-info-draft-<sectionId>`:
//   { data: {fieldName: value}, timestamp: number, sectionId: string }
import { useCallback, useEffect, useRef, useState } from "react";

const DRAFT_PREFIX = "dept-info-draft-";
const DRAFT_TTL = 24 * 60 * 60 * 1000; // a day, then it is stale
const DEBOUNCE_DELAY = 900;

const draftKey = (sectionId) => `${DRAFT_PREFIX}${sectionId}`;

// Guarded reads: client components are still rendered on the server, where
// `window`/`localStorage` do not exist.
export function readDraft(sectionId) {
  if (typeof window === "undefined" || !sectionId) return null;
  try {
    const raw = window.localStorage.getItem(draftKey(sectionId));
    if (!raw) return null;
    const draft = JSON.parse(raw);
    const fresh =
      draft?.timestamp && Date.now() - draft.timestamp < DRAFT_TTL;
    if (!draft?.data || !fresh) {
      window.localStorage.removeItem(draftKey(sectionId));
      return null;
    }
    return draft;
  } catch {
    return null;
  }
}

export function clearDraft(sectionId) {
  if (typeof window === "undefined" || !sectionId) return;
  try {
    window.localStorage.removeItem(draftKey(sectionId));
  } catch {
    // Storage can be disabled (private mode / quota); a missing draft is not
    // worth interrupting the save flow for.
  }
}

export function useAutoSave(sectionId, formData, isDirty) {
  const [savedAt, setSavedAt] = useState(null);
  const timerRef = useRef(null);
  // Refs keep the flush handlers (beforeunload / tab hide) pinned to the
  // latest render without re-registering listeners on every keystroke.
  const formRef = useRef(formData);
  const dirtyRef = useRef(isDirty);

  useEffect(() => {
    formRef.current = formData;
    dirtyRef.current = isDirty;
  }, [formData, isDirty]);

  const persist = useCallback(() => {
    if (!dirtyRef.current) return;
    try {
      const at = Date.now();
      window.localStorage.setItem(
        draftKey(sectionId),
        JSON.stringify({ data: formRef.current, timestamp: at, sectionId })
      );
      setSavedAt(at);
    } catch {
      // Ignore quota errors — the explicit save button still works.
    }
  }, [sectionId]);

  useEffect(() => {
    if (!isDirty) return undefined;
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(persist, DEBOUNCE_DELAY);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [formData, isDirty, persist]);

  // Catch the two ways a tab usually disappears without a cleanup pass.
  useEffect(() => {
    const flush = () => persist();
    const onVisibility = () => {
      if (document.visibilityState === "hidden") flush();
    };
    window.addEventListener("beforeunload", flush);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("beforeunload", flush);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [persist]);

  // Navigating to another section (a client-side route change) does not fire
  // `beforeunload`, so write the draft one last time on unmount as well.
  useEffect(
    () => () => {
      if (!dirtyRef.current) return;
      try {
        window.localStorage.setItem(
          draftKey(sectionId),
          JSON.stringify({
            data: formRef.current,
            timestamp: Date.now(),
            sectionId,
          })
        );
      } catch {
        // ignore quota/private-mode errors
      }
    },
    [sectionId]
  );

  const discardDraft = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    clearDraft(sectionId);
    setSavedAt(null);
  }, [sectionId]);

  return { savedAt, discardDraft };
}
