import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "ডেভেলপার · Developer",
  description:
    "সমাজকর্ম বিভাগ, সখীপুর সরকারি কলেজ (সরকারি মুজিব কলেজ) পোর্টাল তৈরির পেছনের প্রযুক্তি ও ডেভেলপার পরিচিতি।",
  path: "/developer",
});

export default function DeveloperLayout({ children }) {
  return children;
}
