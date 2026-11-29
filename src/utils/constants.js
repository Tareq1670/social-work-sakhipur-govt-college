export const YEARS = ["1st", "2nd", "3rd", "4th/final", "প্রাক্তন"];

export const BLOG_TYPES = [
  "social-work",
  "academic",
  "field-work",
  "research",
  "development",
  "welfare",
  "experience",
  "others",
];

export const BLOG_TYPE_LABELS = {
  "social-work": "সমাজকর্ম",
  academic: "শিক্ষা ও একাডেমিক",
  "field-work": "ফিল্ড ওয়ার্ক",
  research: "গবেষণা ও প্রবন্ধ",
  development: "সমাজ উন্নয়ন",
  welfare: "সমাজকল্যাণ",
  experience: "অভিজ্ঞতা ও ভাবনা",
  others: "অন্যান্য",
};

// English equivalents for the system-chrome screens (profile feed, etc.) so a
// Bengali type label never leaks into English UI.
export const BLOG_TYPE_LABELS_EN = {
  "social-work": "Social Work",
  academic: "Education & Academic",
  "field-work": "Field Work",
  research: "Research & Articles",
  development: "Community Development",
  welfare: "Social Welfare",
  experience: "Experience & Reflections",
  others: "Others",
};

export const DAYS = [
  "Saturday",
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
];

export const ROLES = ["student", "teacher", "moderator", "admin"];

// System role labels — kept English by convention elsewhere; profile pages use
// their own localized copies (ROLE_LABELS_BN) for a fully Bengali UI.
export const ROLE_LABELS = {
  student: "Student",
  teacher: "Teacher",
  moderator: "Moderator",
  admin: "Admin",
};

export const ROLE_LABELS_BN = {
  student: "শিক্ষার্থী",
  teacher: "শিক্ষক",
  moderator: "মডারেটর",
  admin: "অ্যাডমিন",
};

export const YEAR_LABELS_BN = {
  "1st": "১ম বর্ষ",
  "2nd": "২য় বর্ষ",
  "3rd": "৩য় বর্ষ",
  "4th/final": "৪র্থ বর্ষ",
  "প্রাক্তন": "প্রাক্তন শিক্ষার্থী",
};
