import BreadcrumbJsonLd from "@/components/seo/BreadcrumbJsonLd";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "বিভাগ পরিচিতি · Department of Social Work",
  description:
    "সখীপুর সরকারি কলেজ (সরকারি মুজিব কলেজ) সমাজকর্ম বিভাগের ইতিহাস, লক্ষ্য, শিক্ষকমণ্ডলী, একাডেমিক প্রোগ্রাম, সুবিধা, কার্যক্রম ও যোগাযোগ। Faculty, programs, facilities and campus information for Social Work Department, Sakhipur Govt. College / Govt. Mujib College, Tangail.",
  path: "/department-info",
  keywords: [
    "বিভাগ পরিচিতি",
    "সমাজকর্ম বিভাগের শিক্ষকমণ্ডলী",
    "সখীপুর সরকারি কলেজ সমাজকর্ম",
    "Department of Social Work faculty",
    "Social Work Sakhipur Government College programs",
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
