import { buildPageMetadata, NOINDEX_ROBOTS } from "@/lib/seo";

// Login-gated by proxy.js, so tailored metadata is provided for signed-in
// visitors while search engines are told not to index it (matches robots.js).
export const metadata = buildPageMetadata({
  title: "ক্লাস রুটিন · Class Routine",
  description:
    "সমাজকর্ম বিভাগ, সখীপুর সরকারি কলেজ (সরকারি মুজিব কলেজ) এর বর্ষ ও সেকশন অনুযায়ী ক্লাস রুটিন ও সময়সূচি। Class schedule and routine for Social Work Department, Sakhipur Govt. College.",
  path: "/routine",
  keywords: [
    "সমাজকর্ম বিভাগের রুটিন",
    "সখীপুর সরকারি কলেজ রুটিন",
    "Social Work class routine Sakhipur",
  ],
  robots: NOINDEX_ROBOTS,
});

export default function RoutineLayout({ children }) {
  return children;
}
