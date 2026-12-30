import BreadcrumbJsonLd from "@/components/seo/BreadcrumbJsonLd";
import { buildPageMetadata } from "@/lib/seo";
import { apiFetch } from "@/utils/api";

const fallbackDescription =
  "সমাজকর্ম বিভাগ, সখীপুর সরকারি কলেজ (সরকারি মুজিব কলেজ) এর অফিশিয়াল নোটিশের বিবরণ। Official notice of Social Work Department, Sakhipur Govt. College.";

const cleanExcerpt = (text, max = 155) => {
  const value = String(text || "").replace(/\s+/g, " ").trim();
  return value.length > max ? `${value.slice(0, max).trimEnd()}…` : value;
};

export async function generateMetadata({ params }) {
  const { id } = await params;
  const path = `/notices/${encodeURIComponent(id)}`;

  try {
    const res = await apiFetch(`/api/notices/${encodeURIComponent(id)}`);
    const notice = res?.success ? res.data : null;

    if (!notice?.title) {
      return buildPageMetadata({
        title: "নোটিশের বিবরণ · Notice",
        description: fallbackDescription,
        path,
      });
    }

    return buildPageMetadata({
      title: notice.title,
      description: cleanExcerpt(notice.description) || fallbackDescription,
      path,
      type: "article",
    });
  } catch {
    return buildPageMetadata({
      title: "নোটিশের বিবরণ · Notice",
      description: fallbackDescription,
      path,
    });
  }
}

export default async function NoticeDetailLayout({ children, params }) {
  const { id } = await params;
  const path = `/notices/${encodeURIComponent(id)}`;
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "হোম", path: "/" },
          { name: "নোটিশ বোর্ড", path: "/notices" },
          { name: "নোটিশের বিবরণ", path },
        ]}
      />
      {children}
    </>
  );
}
