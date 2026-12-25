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
    sitemap: "https://social-work-sakhipur-govt-college-w.vercel.app/sitemap.xml",
  };
}
