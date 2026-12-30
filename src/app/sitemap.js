import { SITE_URL } from "@/lib/seo";
import { apiFetch } from "@/utils/api";

// Pick up newly published notices/blogs without a redeploy.
export const revalidate = 3600;

// Only public, indexable routes belong here. Auth-gated and dashboard routes
// are excluded by robots.js.
const STATIC_ROUTES = [
  { path: "", changeFrequency: "daily", priority: 1 },
  { path: "/department-info", changeFrequency: "weekly", priority: 0.9 },
  { path: "/notices", changeFrequency: "daily", priority: 0.8 },
  { path: "/blogs", changeFrequency: "weekly", priority: 0.7 },
  { path: "/developer", changeFrequency: "monthly", priority: 0.3 },
];

function validDate(value) {
  const date = value ? new Date(value) : new Date();
  return Number.isNaN(date.getTime()) ? new Date() : date;
}

// Detail routes use MongoDB `_id` (see (portal)/notices/[id] and blogs/[id]).
// Both list endpoints cap `limit` at 50, so fetch the newest page of each.
async function dynamicRoutes(endpoint, prefix, priority) {
  try {
    const res = await apiFetch(endpoint);
    const items = Array.isArray(res?.data) ? res.data : [];
    return items
      .filter((item) => item?._id)
      .map((item) => ({
        url: `${SITE_URL}${prefix}/${encodeURIComponent(item._id)}`,
        lastModified: validDate(
          item.updatedAt || item.publishDate || item.createdAt
        ),
        changeFrequency: "weekly",
        priority,
      }));
  } catch {
    // Sitemap must still render if the API is briefly unreachable at build.
    return [];
  }
}

export default async function sitemap() {
  const lastModified = new Date();
  const staticEntries = STATIC_ROUTES.map(
    ({ path, changeFrequency, priority }) => ({
      url: `${SITE_URL}${path}`,
      lastModified,
      changeFrequency,
      priority,
    })
  );

  const [notices, blogs] = await Promise.all([
    dynamicRoutes("/api/notices?limit=50&sort=-publishDate", "/notices", 0.6),
    dynamicRoutes("/api/blogs?limit=50&sort=-createdAt", "/blogs", 0.6),
  ]);

  return [...new Map(
    [...staticEntries, ...notices, ...blogs].map((entry) => [entry.url, entry])
  ).values()];
}
