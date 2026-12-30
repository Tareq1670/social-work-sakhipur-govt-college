import BreadcrumbJsonLd from "@/components/seo/BreadcrumbJsonLd";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "নোটিশ | Social Work Department Notices",
  description:
    "সমাজকর্ম বিভাগ, সখীপুর সরকারি কলেজ (সরকারি মুজিব কলেজ, সখীপুর, টাঙ্গাইল) এর সর্বশেষ নোটিশ, পরীক্ষার বিজ্ঞপ্তি, রুটিন ও একাডেমিক আপডেট। Latest notices and academic updates from the Social Work Department, Sakhipur Government College.",
  path: "/notices",
  keywords: [
    "সখীপুর সরকারি কলেজ নোটিশ",
    "সমাজকর্ম বিভাগের নোটিশ",
    "Social Work Department notice",
    "Sakhipur Government College notice",
    "Sakhipur Govt. College notices",
    "Govt. Mujib College notices",
    "সমাজকর্ম পরীক্ষার নোটিশ",
  ],
});

export default function NoticesLayout({ children }) {
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "হোম", path: "/" },
          { name: "নোটিশ বোর্ড", path: "/notices" },
        ]}
      />
      {children}
    </>
  );
}
