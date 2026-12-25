import { SITE_URL } from "@/lib/seo";

// Only public, indexable routes belong here. Auth-gated and dashboard routes
// are excluded by robots.js.
const routes = [
  { path: "", changeFrequency: "daily", priority: 1 },
  { path: "/department-info", changeFrequency: "monthly", priority: 0.9 },
  { path: "/notices", changeFrequency: "daily", priority: 0.8 },
  { path: "/blogs", changeFrequency: "weekly", priority: 0.7 },
];

export default function sitemap() {
  const lastModified = new Date();

  return routes.map(({ path, changeFrequency, priority }) => ({
    url: `${SITE_URL}${path}`,
    lastModified,
    changeFrequency,
    priority,
  }));
}
