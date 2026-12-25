/** @type {import('next').NextConfig} */
const configuredApiOrigin = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "");

// A localhost rewrite "works" at build time and then fails silently on Vercel.
// Fail the deployment with an actionable message instead. Local dev (no
// VERCEL env) keeps the localhost fallback for the running Express server.
if (!configuredApiOrigin && process.env.VERCEL) {
  throw new Error(
    "NEXT_PUBLIC_API_URL must be set to the public Render API origin before building on Vercel."
  );
}
const API_ORIGIN = configuredApiOrigin ?? "http://localhost:5000";

// Hosts allowed through the Next image optimizer. ImageBB is where every
// user upload lands; Unsplash backs the seeded landing content; Cloudinary is
// included for API-provided content. Add more hosts without a code change via
// NEXT_PUBLIC_EXTRA_IMAGE_HOSTS (comma separated, set at build time).
const IMAGE_HOSTS = [
  "images.unsplash.com",
  "i.ibb.co",
  "res.cloudinary.com",
  ...(process.env.NEXT_PUBLIC_EXTRA_IMAGE_HOSTS ?? "")
    .split(",")
    .map((host) => host.trim())
    .filter(Boolean),
];

const remotePatterns = [...new Set(IMAGE_HOSTS)].map((hostname) => ({
  protocol: "https",
  hostname,
  port: "",
  pathname: "/**",
}));

const nextConfig = {
  // Proxy API calls through the Next server so the browser only ever talks to
  // its own origin. Cross-origin calls to the API port get rewritten by
  // browser proxy/VPN extensions (e.g. VeePN), which corrupts the JSON body;
  // same-origin requests are forwarded here, server-side, and left untouched.
  async redirects() {
    return [
      // The canonical auth screens live under /auth/*. These short aliases
      // keep links/emails/bookmarks that use the bare paths working; query
      // strings (including the verified reset token) pass through unchanged.
      { source: "/login", destination: "/auth/login", permanent: false },
      {
        source: "/forgot-password",
        destination: "/auth/forgot-password",
        permanent: false,
      },
      {
        source: "/reset-password",
        destination: "/auth/reset-password",
        permanent: false,
      },
    ];
  },
  async rewrites() {
    return [
      {
        // "/api/backend" is the browser-side stand-in for the API origin root,
        // mirroring the server-side base URL (`NEXT_PUBLIC_API_URL`). Callers
        // already pass the full path (e.g. "/api/notices"), so the destination
        // must NOT prepend another "/api" — doing so produced "/api/api/...".
        source: "/api/backend/:path*",
        destination: `${API_ORIGIN}/:path*`,
      },
    ];
  },
  images: {
    // Next 16 requires an explicit quality allowlist; 75 is the only value the
    // app requests via `optimizedImageUrl` (TASK 6.4).
    qualities: [75],
    // Uploaded images are ImageBB URLs; routing them through the optimizer
    // resizes multi-MB originals to the requested `w` instead of shipping them
    // raw. There is no local /uploads route — uploads go to ImageBB.
    remotePatterns,
  },
};

export default nextConfig;