import { NOINDEX_ROBOTS } from "@/lib/seo";

// Role dashboards are private and must never be indexed (matches robots.js).
export const metadata = {
  robots: NOINDEX_ROBOTS,
};

export default function DashboardGroupLayout({ children }) {
  return children;
}
