import BreadcrumbJsonLd from "@/components/seo/BreadcrumbJsonLd";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "ব্লগ ও শিক্ষামূলক রিসোর্স | Social Work Blog",
  description:
    "সখীপুর সরকারি কলেজের সমাজকর্ম বিভাগের শিক্ষক ও শিক্ষার্থীদের ব্লগ, মাঠকর্মের অভিজ্ঞতা, সমাজকর্ম শিক্ষা ও সমাজ উন্নয়নমূলক নিবন্ধ। Social Work blog and educational resources from Sakhipur Government College.",
  path: "/blogs",
  keywords: [
    "সমাজকর্ম বিভাগ ব্লগ",
    "সমাজকর্ম শিক্ষা",
    "সখীপুর সরকারি কলেজ ব্লগ",
    "Social Work blog",
    "Social Work education Bangladesh",
    "Social Work Sakhipur Govt. College blog",
    "সমাজকর্ম পড়াশোনার উপকরণ",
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
