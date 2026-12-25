import BreadcrumbJsonLd from "@/components/seo/BreadcrumbJsonLd";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "নোটিশ বোর্ড · Notices",
  description:
    "সমাজকর্ম বিভাগ, সখীপুর সরকারি কলেজ (সরকারি মুজিব কলেজ) এর সর্বশেষ নোটিশ, পরীক্ষার সময়সূচি, রুটিন ও একাডেমিক বিজ্ঞপ্তি। Official notices and academic announcements of Social Work Department, Sakhipur Govt. College / Govt. Mujib College.",
  path: "/notices",
  keywords: [
    "সখীপুর সরকারি কলেজ নোটিশ",
    "সমাজকর্ম বিভাগের নোটিশ",
    "Sakhipur Govt. College notices",
    "Govt. Mujib College notices",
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
