import { SITE_URL } from "@/lib/seo";

export default function robots() {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/dashboard",
        "/api",
        "/login",
        "/register",
        "/forgot-password",
        "/reset-password",
        "/auth/",
        "/profile",
        "/assignments",
        "/routine",
        "/blogs/create",
      ],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
