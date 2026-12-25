import { NOINDEX_ROBOTS } from "@/lib/seo";

// Authentication pages stay out of search results (matches robots.js).
export const metadata = {
  robots: NOINDEX_ROBOTS,
};

export default function AuthLayout({ children }) {
  return children;
}
