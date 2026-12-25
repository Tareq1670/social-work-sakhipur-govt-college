import { NOINDEX_ROBOTS } from "@/lib/seo";

// Profiles are private; pages below still set their own titles.
export const metadata = {
  robots: NOINDEX_ROBOTS,
};

export default function ProfileLayout({ children }) {
  return children;
}
