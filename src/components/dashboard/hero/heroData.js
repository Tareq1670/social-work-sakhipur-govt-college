"use client";

// Shared shape/validation helpers for the admin hero editor. The public API uses
// the same field names, so these stay intentionally small — no translation layer
// between the form, the query cache and the server.

import { heroSlides as fallbackSlides } from "@/data/home";

export const MAX_SLIDES = 8;
export const MAX_IMAGE_MB = 2;
export const RECOMMENDED_IMAGE = "১৯২০ × ৮০০ px";
// Intrinsic ratio of the landing hero (h = clamp(520px, 70vh, 660px) at 100vw),
// reused by the preview frame so it never lies about the real crop.
export const HERO_ASPECT = "21 / 9";

export const DEFAULT_SHARED = {
  primaryCtaText: "বিভাগ সম্পর্কে জানুন",
  primaryCtaHref: "#about",
  secondaryCtaText: "সর্বশেষ নোটিশ",
  secondaryCtaHref: "/notices",
  noteAttribution: "— সমাজকর্ম বিভাগ",
};

// Only routes that actually exist in this app. `#about` is the landing section;
// the faculty listing lives inside the department-info page.
export const ROUTE_SUGGESTIONS = [
  { label: "বিভাগ", value: "#about" },
  { label: "নোটিশ", value: "/notices" },
  { label: "ক্লাস রুটিন", value: "/routine" },
  { label: "শিক্ষক", value: "/department-info#faculty" },
  { label: "ব্লগ", value: "/blogs" },
];

export const EMPTY_SLIDE = {
  image: "",
  alt: "",
  eyebrow: "",
  title: "",
  titleEm: "",
  text: "",
  quote: "",
  primaryCtaText: "",
  primaryCtaHref: "",
  secondaryCtaText: "",
  secondaryCtaHref: "",
  isActive: true,
};

const IMAGE_URL_RE = /^(https?:\/\/|\/)[^\s<>"']+$/i;
const HREF_RE = /^(https?:\/\/|\/|#)[^\s<>"']*$/i;

export function normalizeSlide(slide = {}, index = 0) {
  return {
    id: slide.id || `legacy-${index + 1}`,
    image: slide.image ?? "",
    alt: slide.alt ?? "",
    eyebrow: slide.eyebrow ?? "",
    title: slide.title ?? "",
    titleEm: slide.titleEm ?? "",
    text: slide.text ?? "",
    quote: slide.quote ?? "",
    primaryCtaText: slide.primaryCtaText ?? "",
    primaryCtaHref: slide.primaryCtaHref ?? "",
    secondaryCtaText: slide.secondaryCtaText ?? "",
    secondaryCtaHref: slide.secondaryCtaHref ?? "",
    isActive: typeof slide.isActive === "boolean" ? slide.isActive : true,
  };
}

export function normalizeHero(data) {
  const slides =
    Array.isArray(data?.slides) && data.slides.length > 0
      ? data.slides.map(normalizeSlide)
      : fallbackSlides.map((slide, i) => normalizeSlide(slide, i));

  return {
    slides,
    primaryCtaText: data?.primaryCtaText || DEFAULT_SHARED.primaryCtaText,
    primaryCtaHref: data?.primaryCtaHref || DEFAULT_SHARED.primaryCtaHref,
    secondaryCtaText: data?.secondaryCtaText || DEFAULT_SHARED.secondaryCtaText,
    secondaryCtaHref: data?.secondaryCtaHref || DEFAULT_SHARED.secondaryCtaHref,
    noteAttribution: data?.noteAttribution || DEFAULT_SHARED.noteAttribution,
  };
}

// The modal sends the full slide; the cache only ever holds normalized slides,
// so this is also the payload used when persisting a whole reordered array.
export function serializeSlide(slide) {
  return {
    ...normalizeSlide(slide),
    image: (slide.image ?? "").trim(),
    alt: (slide.alt ?? "").trim(),
    eyebrow: (slide.eyebrow ?? "").trim(),
    title: (slide.title ?? "").trim(),
    titleEm: (slide.titleEm ?? "").trim(),
    text: (slide.text ?? "").trim(),
    quote: (slide.quote ?? "").trim(),
    primaryCtaText: (slide.primaryCtaText ?? "").trim(),
    primaryCtaHref: (slide.primaryCtaHref ?? "").trim(),
    secondaryCtaText: (slide.secondaryCtaText ?? "").trim(),
    secondaryCtaHref: (slide.secondaryCtaHref ?? "").trim(),
  };
}

export function validateSlide(slide) {
  // The editor only accepts a real upload (ImageUpload -> ImageBB); this guard
  // keeps legacy/malformed values from reaching the landing page.
  const image = (slide.image ?? "").trim();
  if (!image) return "হিরো ব্যাকগ্রাউন্ড ছবি আপলোড করুন";
  if (!IMAGE_URL_RE.test(image)) {
    return "ছবিটি সঠিকভাবে আপলোড হয়নি — আবার আপলোড করুন";
  }
  if (!(slide.title ?? "").trim() && !(slide.titleEm ?? "").trim()) {
    return "শিরোনাম দিন";
  }
  if (!(slide.text ?? "").trim()) return "সাবটাইটেল / বিবরণ দিন";
  for (const field of ["primaryCtaHref", "secondaryCtaHref"]) {
    const href = (slide[field] ?? "").trim();
    if (href && !HREF_RE.test(href)) return "সঠিক CTA লিংক দিন";
  }
  return "";
}

export function effectiveCta(slide, shared) {
  return {
    primaryText: slide.primaryCtaText || shared.primaryCtaText,
    primaryHref: slide.primaryCtaHref || shared.primaryCtaHref,
    secondaryText: slide.secondaryCtaText || shared.secondaryCtaText,
    secondaryHref: slide.secondaryCtaHref || shared.secondaryCtaHref,
    attribution: shared.noteAttribution,
  };
}
