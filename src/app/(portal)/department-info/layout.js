import BreadcrumbJsonLd from "@/components/seo/BreadcrumbJsonLd";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "বিভাগ পরিচিতি | About Social Work Department Sakhipur Government College",
  description:
    "সখীপুর সরকারি কলেজ (সরকারি মুজিব কলেজ, সখীপুর, টাঙ্গাইল) এর সমাজকর্ম বিভাগের পরিচিতি, ইতিহাস, লক্ষ্য, শিক্ষকমণ্ডলী, একাডেমিক প্রোগ্রাম, সুবিধা, কার্যক্রম ও যোগাযোগ। About the Social Work Department of Sakhipur Government College, Tangail.",
  path: "/department-info",
  keywords: [
    "বিভাগ পরিচিতি",
    "সমাজকর্ম বিভাগের পরিচিতি",
    "সমাজকর্ম বিভাগের ইতিহাস",
    "সমাজকর্ম বিভাগের লক্ষ্য",
    "সমাজকর্ম বিভাগের শিক্ষকমণ্ডলী",
    "সখীপুর সরকারি কলেজ সমাজকর্ম বিভাগ",
    "Social Work Department Sakhipur",
    "About Social Work Department",
    "Sakhipur Government College Social Work department information",
    "Social Work Department teachers",
  ],
});

export default function DepartmentInfoLayout({ children }) {
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "হোম", path: "/" },
          { name: "বিভাগ পরিচিতি", path: "/department-info" },
        ]}
      />
      {children}
    </>
  );
}
