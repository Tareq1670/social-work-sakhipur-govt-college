"use client";

import { useState } from "react";
import { Button, Input } from "@heroui/react";
import toast from "react-hot-toast";
import { FaLink, FaSave } from "react-icons/fa";
import { INPUT_CLASS } from "@/components/dashboard/department-info/fieldStyles";
import { bn } from "@/utils/digits";
import { ROUTE_SUGGESTIONS } from "./heroData";

const HREF_RE = /^(https?:\/\/|\/|#)[^\s<>"']*$/i;

function RouteSuggestions({ onPick }) {
  return (
    <div className="hero-route-suggestions" role="group" aria-label="প্রস্তাবিত রুট">
      <FaLink aria-hidden="true" />
      {ROUTE_SUGGESTIONS.map((route) => (
        <button
          key={route.value}
          type="button"
          className="hero-route-chip"
          title={route.value}
          onClick={() => onPick(route.value)}
        >
          {route.label}
        </button>
      ))}
    </div>
  );
}

export default function HeroDefaultSettings({ settings, onSave, isPending, updatedAt }) {
  const incomingKey = JSON.stringify(settings);
  const [draft, setDraft] = useState(settings);
  const [lastSeen, setLastSeen] = useState(incomingKey);

  // Adopt server values after a save/refetch, but never clobber an unsaved edit.
  if (incomingKey !== lastSeen) {
    setLastSeen(incomingKey);
    setDraft(settings);
  }

  const isDirty = JSON.stringify(draft) !== incomingKey;
  const savedDate = updatedAt ? new Date(updatedAt) : null;
  const savedLabel =
    savedDate && !Number.isNaN(savedDate.getTime())
      ? `${bn(savedDate.getDate())}/${bn(savedDate.getMonth() + 1)}/${bn(savedDate.getFullYear())}`
      : null;
  const set = (field) => (event) =>
    setDraft((previous) => ({ ...previous, [field]: event.target.value }));

  const save = () => {
    const payload = Object.fromEntries(
      Object.entries(draft).map(([key, value]) => [key, value.trim()])
    );
    const invalid = ["primaryCtaHref", "secondaryCtaHref"].find(
      (field) => payload[field] && !HREF_RE.test(payload[field])
    );
    if (invalid) {
      toast.error("CTA লিংকটি #about, /path বা http(s) URL হতে হবে");
      return;
    }
    onSave(payload);
  };

  return (
    <section className="hero-settings-card" aria-labelledby="hero-settings-title">
      <div className="hero-settings-head">
        <div>
          <p className="hero-eyebrow">সাধারণ কনফিগারেশন</p>
          <h2 id="hero-settings-title">ডিফল্ট CTA ও অ্যাট্রিবিউশন</h2>
          <p>কোনো স্লাইডে আলাদা CTA না দিলে এই ডিফল্টগুলো ব্যবহৃত হবে।</p>
        </div>
        {savedLabel ? (
          <span className="hero-saved-at">সর্বশেষ সংরক্ষণ: {savedLabel}</span>
        ) : null}
      </div>

      <div className="hero-settings-grid">
        <div>
          <label htmlFor="hero-default-primary-text">প্রাথমিক বাটন টেক্সট</label>
          <Input
            id="hero-default-primary-text"
            value={draft.primaryCtaText}
            onChange={set("primaryCtaText")}
            className={INPUT_CLASS}
            fullWidth
            maxLength={200}
          />
        </div>
        <div>
          <label htmlFor="hero-default-primary-link">প্রাথমিক বাটন লিংক</label>
          <Input
            id="hero-default-primary-link"
            value={draft.primaryCtaHref}
            onChange={set("primaryCtaHref")}
            className={INPUT_CLASS}
            fullWidth
            maxLength={300}
            placeholder="#about"
          />
          <RouteSuggestions onPick={(value) => setDraft((p) => ({ ...p, primaryCtaHref: value }))} />
        </div>
        <div>
          <label htmlFor="hero-default-secondary-text">সেকেন্ডারি বাটন টেক্সট</label>
          <Input
            id="hero-default-secondary-text"
            value={draft.secondaryCtaText}
            onChange={set("secondaryCtaText")}
            className={INPUT_CLASS}
            fullWidth
            maxLength={200}
          />
        </div>
        <div>
          <label htmlFor="hero-default-secondary-link">সেকেন্ডারি বাটন লিংক</label>
          <Input
            id="hero-default-secondary-link"
            value={draft.secondaryCtaHref}
            onChange={set("secondaryCtaHref")}
            className={INPUT_CLASS}
            fullWidth
            maxLength={300}
            placeholder="/notices"
          />
          <RouteSuggestions onPick={(value) => setDraft((p) => ({ ...p, secondaryCtaHref: value }))} />
        </div>
        <div className="hero-settings-full">
          <label htmlFor="hero-default-attribution">কোট অ্যাট্রিবিউশন</label>
          <Input
            id="hero-default-attribution"
            value={draft.noteAttribution}
            onChange={set("noteAttribution")}
            placeholder="— সমাজকর্ম বিভাগ"
            className={INPUT_CLASS}
            fullWidth
            maxLength={200}
          />
        </div>
      </div>

      <div className="hero-settings-footer">
        <p>{isDirty ? "অসংরক্ষণ পরিবর্তন আছে" : "সব পরিবর্তন সংরক্ষিত"}</p>
        <Button
          variant="primary"
          isPending={isPending}
          isDisabled={!isDirty || isPending}
          onPress={save}
        >
          <FaSave aria-hidden="true" />
          ডিফল্ট সেটিংস সংরক্ষণ করুন
        </Button>
      </div>
    </section>
  );
}
