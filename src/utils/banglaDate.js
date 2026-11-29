import { bn } from "@/utils/digits";

// Gregorian month names in Bengali, indexed 0-11 to match Date#getMonth().
export const BANGLA_MONTHS = [
  "জানুয়ারি",
  "ফেব্রুয়ারি",
  "মার্চ",
  "এপ্রিল",
  "মে",
  "জুন",
  "জুলাই",
  "আগস্ট",
  "সেপ্টেম্বর",
  "অক্টোবর",
  "নভেম্বর",
  "ডিসেম্বর",
];

// Split a date into Bengali-rendered day/month parts for the landing notice
// card's date badge (e.g. { day: "১৬", month: "সেপ্টেম্বর" }).
export const banglaDateParts = (value) => {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return { day: "", month: "" };
  return {
    day: bn(date.getDate()),
    month: BANGLA_MONTHS[date.getMonth()],
  };
};

// Short month names for chart axes, where a full month name crowds the label.
export const BANGLA_MONTHS_SHORT = [
  "জানু",
  "ফেব",
  "মার্চ",
  "এপ্রি",
  "মে",
  "জুন",
  "জুলা",
  "আগ",
  "সেপ্টে",
  "অক্টো",
  "নভে",
  "ডিসে",
];

// Weekday names, indexed 0-6 to match Date#getDay() (0 = Sunday).
const BANGLA_WEEKDAYS = [
  "রবিবার",
  "সোমবার",
  "মঙ্গলবার",
  "বুধবার",
  "বৃহস্পতিবার",
  "শুক্রবার",
  "শনিবার",
];

// Full Bengali date, e.g. "মঙ্গলবার, ২১ অক্টোবর ২০২৬".
export const banglaFullDate = (value) => {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return `${BANGLA_WEEKDAYS[date.getDay()]}, ${bn(date.getDate())} ${
    BANGLA_MONTHS[date.getMonth()]
  } ${bn(date.getFullYear())}`;
};

// Clock time with a Bengali 12-hour marker, e.g. "০৩:২৪ বিকাল".
export const banglaTime = (value) => {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const hours = date.getHours();
  const minutes = date.getMinutes();
  const marker =
    hours < 4
      ? "রাত"
      : hours < 12
        ? "সকাল"
        : hours < 16
          ? "দুপুর"
          : hours < 19
            ? "বিকাল"
            : "সন্ধ্যা";
  const hour12 = hours % 12 === 0 ? 12 : hours % 12;
  return `${bn(String(hour12).padStart(2, "0"))}:${bn(
    String(minutes).padStart(2, "0")
  )} ${marker}`;
};

// Time-of-day greeting for the dashboard welcome banner.
export const banglaGreeting = (value) => {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "স্বাগতম";
  const hours = date.getHours();
  if (hours < 5) return "শুভ রাত্রি";
  if (hours < 12) return "শুভ সকাল";
  if (hours < 16) return "শুভ দুপুর";
  if (hours < 19) return "শুভ বিকাল";
  return "শুভ সন্ধ্যা";
};
