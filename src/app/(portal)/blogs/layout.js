import BreadcrumbJsonLd from "@/components/seo/BreadcrumbJsonLd";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "ব্লগ ও প্রকাশনা · Blogs",
  description:
    "সখীপুর সরকারি কলেজের সমাজকর্ম বিভাগের শিক্ষক ও শিক্ষার্থীদের লেখা ব্লগ, মাঠকর্মের অভিজ্ঞতা ও সমাজ উন্নয়নমূলক নিবন্ধ। Blogs and articles from Social Work Department, Sakhipur Govt. College / Govt. Mujib College.",
  path: "/blogs",
  keywords: [
    "সমাজকর্ম বিভাগ ব্লগ",
    "সখীপুর সরকারি কলেজ ব্লগ",
    "Social Work Sakhipur Govt. College blog",
    "Govt. Mujib College articles",
  ],
});

export default function BlogsLayout({ children }) {
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "হোম", path: "/" },
          { name: "ব্লগ ও প্রকাশনা", path: "/blogs" },
        ]}
      />
      {children}
    </>
  );
}
