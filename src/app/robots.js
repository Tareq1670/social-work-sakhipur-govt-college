import { SITE_URL } from "@/lib/siteUrl";

export default function robots() {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/dashboard/",
        "/api/",
        "/login",
        "/register",
        "/auth/",
        "/profile/",
        "/assignments",
        "/routine",
        "/blogs/create",
      ],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
