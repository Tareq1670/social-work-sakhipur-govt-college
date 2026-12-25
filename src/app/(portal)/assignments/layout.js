import { buildPageMetadata, NOINDEX_ROBOTS } from "@/lib/seo";

// Login-gated by proxy.js; matches the robots.txt disallow rule.
export const metadata = buildPageMetadata({
  title: "অ্যাসাইনমেন্ট · Assignments",
  description:
    "সখীপুর সরকারি কলেজের সমাজকর্ম বিভাগের শিক্ষার্থীদের অ্যাসাইনমেন্ট ও জমা দেওয়ার সময়সীমা। Assignments for Social Work Department, Sakhipur Govt. College / Govt. Mujib College.",
  path: "/assignments",
  keywords: ["সমাজকর্ম অ্যাসাইনমেন্ট", "Sakhipur Govt. College assignments"],
  robots: NOINDEX_ROBOTS,
});

export default function AssignmentsLayout({ children }) {
  return children;
}
