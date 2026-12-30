import BreadcrumbJsonLd from "@/components/seo/BreadcrumbJsonLd";
import { buildPageMetadata } from "@/lib/seo";
import { apiFetch } from "@/utils/api";

const fallbackDescription =
  "সখীপুর সরকারি কলেজের সমাজকর্ম বিভাগের ব্লগ নিবন্ধ। Blog article from Social Work Department, Sakhipur Govt. College / Govt. Mujib College.";

const cleanExcerpt = (text, max = 155) => {
  const value = String(text || "").replace(/\s+/g, " ").trim();
  return value.length > max ? `${value.slice(0, max).trimEnd()}…` : value;
};

export async function generateMetadata({ params }) {
  const { id } = await params;
  const path = `/blogs/${encodeURIComponent(id)}`;

  try {
    const res = await apiFetch(`/api/blogs/${encodeURIComponent(id)}`);
    const blog = res?.success ? res.data : null;

    if (!blog?.title) {
      return buildPageMetadata({
        title: "ব্লগ নিবন্ধ · Blog",
        description: fallbackDescription,
        path,
      });
    }

    return buildPageMetadata({
      title: blog.title,
      description: cleanExcerpt(blog.description) || fallbackDescription,
      path,
      type: "article",
    });
  } catch {
    return buildPageMetadata({
      title: "ব্লগ নিবন্ধ · Blog",
      description: fallbackDescription,
      path,
    });
  }
}

export default async function BlogDetailLayout({ children, params }) {
  const { id } = await params;
  const path = `/blogs/${encodeURIComponent(id)}`;
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "হোম", path: "/" },
          { name: "ব্লগ ও প্রকাশনা", path: "/blogs" },
          { name: "ব্লগ নিবন্ধ", path },
        ]}
      />
      {children}
    </>
  );
}
