"use client";

import {
  FaImage,
  FaLink,
  FaQuestionCircle,
  FaVideo,
} from "react-icons/fa";
import { CARD_FIELDS } from "@/utils/departmentInfo";

// A brand-new row starts empty; a `select` column starts on its first option so
// the stored value is always a legal enum member.
export const emptyCardRow = (cardKey) =>
  Object.fromEntries(
    (CARD_FIELDS[cardKey] ?? []).map((column) => [
      column.name,
      column.select ? column.select[0].value : "",
    ])
  );

// A friendly noun for the empty state, so it reads like a sentence.
export const ITEM_NOUN = {
  program: "প্রোগ্রাম",
  syllabus: "বর্ষ",
  facility: "সুবিধা",
  activity: "কার্যক্রম",
  message: "ব্যক্তি",
  link: "লিংক",
  testimonial: "মতামত",
  gallery: "ছবি",
  faq: "প্রশ্ন",
  stat: "কাউন্টার",
};

const text = (row, name) => String(row?.[name] ?? "").trim();

// The one-line summary shown on a row card. Each card kind has its own idea of
// what the "title" is — for a FAQ it is the question, for a gallery item the
// caption — so the summary lives here instead of being guessed from the schema.
export function describeRow(cardKey, row) {
  switch (cardKey) {
    case "program":
      return {
        title: text(row, "name") || "নতুন প্রোগ্রাম",
        subtitle: [text(row, "duration"), text(row, "seats")]
          .filter(Boolean)
          .join(" · "),
        icon: FaLink,
      };
    case "syllabus":
      return {
        title: text(row, "title") || "নতুন বর্ষ",
        subtitle: text(row, "details"),
        icon: FaLink,
      };
    case "facility":
      return {
        title: text(row, "title") || "নতুন সুবিধা",
        subtitle: text(row, "description"),
        thumb: text(row, "image"),
        icon: FaImage,
      };
    case "activity":
      return {
        title: text(row, "title") || "নতুন কার্যক্রম",
        subtitle: text(row, "description"),
        icon: FaLink,
      };
    case "message":
      return {
        title: text(row, "name") || "নতুন ব্যক্তি",
        subtitle: text(row, "designation"),
        thumb: text(row, "avatar"),
        icon: FaImage,
      };
    case "link":
      return {
        title: text(row, "name") || "নতুন লিংক",
        subtitle: text(row, "designation") || text(row, "value"),
        icon: FaLink,
      };
    case "testimonial":
      return {
        title: text(row, "name") || "নতুন মতামত",
        subtitle: text(row, "batch"),
        thumb: text(row, "avatar"),
        icon: FaImage,
      };
    case "gallery": {
      const isVideo = text(row, "type") === "video";
      return {
        title: text(row, "caption") || (isVideo ? "ভিডিও" : "ছবি"),
        subtitle: isVideo ? "ভিডিও" : "ছবি",
        thumb: isVideo ? "" : text(row, "url"),
        icon: isVideo ? FaVideo : FaImage,
      };
    }
    case "faq":
      return {
        title: text(row, "question") || "নতুন প্রশ্ন",
        subtitle: [text(row, "group"), text(row, "answer")]
          .filter(Boolean)
          .join(" — "),
        icon: FaQuestionCircle,
      };
    case "stat":
      return {
        title: text(row, "label") || "নতুন কাউন্টার",
        subtitle: text(row, "value"),
        icon: FaLink,
      };
    default:
      return { title: "আইটেম", subtitle: "", icon: FaLink };
  }
}
