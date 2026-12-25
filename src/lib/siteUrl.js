const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
const vercelHost = process.env.VERCEL_URL?.trim();

export const SITE_URL = (
  configured ||
  (vercelHost ? `https://${vercelHost}` : "") ||
  "https://social-work-sakhipur-govt-college.vercel.app"
).replace(/\/+$/, "");
