"use client";

// Icon + navigation metadata for the বিভাগ পরিচিতি dashboard.
//
// The section registry (`@/utils/departmentInfo`) stores icon *names* so it can
// stay free of JSX. This file is the only place that turns those names into
// components, and it also owns the one extra navigation entry (the hub).
import {
  FaBookReader,
  FaBuilding,
  FaChalkboardTeacher,
  FaEnvelopeOpenText,
  FaImages,
  FaQuestionCircle,
  FaThLarge,
  FaUniversity,
  FaUsers,
  FaUserTie,
} from "react-icons/fa";

export const SECTION_ICONS = {
  FaUniversity,
  FaChalkboardTeacher,
  FaBookReader,
  FaBuilding,
  FaUsers,
  FaImages,
  FaEnvelopeOpenText,
  FaQuestionCircle,
};

export const HUB_ICON = FaThLarge;
export const FACULTY_ICON = FaUserTie;

export const sectionIcon = (section) =>
  SECTION_ICONS[section?.icon] ?? FaUniversity;

// The tab strip is deliberately data-driven: a new section added to the
// registry appears in the dashboard navigation without touching this file.
export const navItems = (sections, basePath) => [
  {
    id: "hub",
    label: "সারসংক্ষেপ",
    href: basePath + "/department-info",
    icon: HUB_ICON,
    isHub: true,
  },
  ...sections.map((section) => ({
    id: section.id,
    label: section.label,
    href: `${basePath}/department-info/${section.id}`,
    icon: sectionIcon(section),
  })),
];
