/** @type {import('next').NextConfig} */
const API_ORIGIN = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000").replace(
  /\/+$/,
  ""
);

const nextConfig = {
  // Proxy API calls through the Next server so the browser only ever talks to
  // its own origin. Cross-origin calls to the API port get rewritten by
  // browser proxy/VPN extensions (e.g. VeePN), which corrupts the JSON body;
  // same-origin requests are forwarded here, server-side, and left untouched.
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
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        port: "",
        pathname: "/**",
      },
      {
        // ImageBB hosts every user-uploaded image (avatars, blog/notice/
        // assignment photos). Routing them through the optimizer resizes the
        // multi-MB originals down to the requested `w` (TASK 6.4).
        protocol: "https",
        hostname: "i.ibb.co",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "http",
        hostname: "localhost",
        port: "5000",
        pathname: "/uploads/**",
      },
    ],
  },
};

export default nextConfig;