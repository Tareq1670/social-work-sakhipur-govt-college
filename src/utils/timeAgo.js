import { bn } from "@/utils/digits";

// Relative time. Defaults to Bengali (Bengali digits) for Bengali content;
// pass "en" for English chrome (English digits, English copy).
export const getTimeAgo = (dateString, lang = "bn") => {
  const now = new Date();
  const date = new Date(dateString);

  if (Number.isNaN(date.getTime())) return "";

  const diffInSeconds = Math.floor((now - date) / 1000);
  const en = lang === "en";
  const num = (n) => (en ? String(n) : bn(n));

  if (diffInSeconds < 60) return en ? "Just now" : "কিছুক্ষণ আগে";
  if (diffInSeconds < 3600) {
    const mins = Math.floor(diffInSeconds / 60);
    return en
      ? `${num(mins)} ${mins === 1 ? "minute" : "minutes"} ago`
      : `${num(mins)} মিনিট আগে`;
  }
  if (diffInSeconds < 86400) {
    const hours = Math.floor(diffInSeconds / 3600);
    return en
      ? `${num(hours)} ${hours === 1 ? "hour" : "hours"} ago`
      : `${num(hours)} ঘন্টা আগে`;
  }
  if (diffInSeconds < 604800) {
    const days = Math.floor(diffInSeconds / 86400);
    return en
      ? `${num(days)} ${days === 1 ? "day" : "days"} ago`
      : `${num(days)} দিন আগে`;
  }

  return date.toLocaleDateString(en ? "en-US" : "bn-BD", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};
