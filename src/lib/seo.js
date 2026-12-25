// Shared bilingual (Bangla + English) SEO configuration for the Department of
// Social Work portal at Sakhipur Govt. College (Govt. Mujib College).
//
// Keep names, canonical base URL and structured data in one place so root
// metadata, page metadata, sitemap.js, robots.js and JSON-LD never drift apart.

const FALLBACK_SITE_URL = "https://social-work-sakhipur-govt-college-w.vercel.app";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || FALLBACK_SITE_URL
).replace(/\/+$/, "");

export const SITE_NAME_BN = "সমাজকর্ম বিভাগ | সখীপুর সরকারি কলেজ";
export const SITE_NAME_EN =
  "Social Work Department, Sakhipur Govt. College (Govt. Mujib College)";
export const ORGANIZATION_NAME =
  "Department of Social Work, Sakhipur Govt. College";

// Real public asset path (case-sensitive on Vercel: /Images/, not /images/).
export const SITE_LOGO = `${SITE_URL}/Images/main-logo.jpg`;
export const DEPARTMENT_LOGO = `${SITE_URL}/Images/Logo-Social.jpg`;

export const DEFAULT_TITLE = `${SITE_NAME_BN} — ${SITE_NAME_EN}`;
export const TITLE_TEMPLATE = `%s | ${SITE_NAME_BN} · Social Work, Sakhipur Govt. College`;

export const DEFAULT_DESCRIPTION =
  "সখীপুর সরকারি কলেজ (সরকারি মুজিব কলেজ) সমাজকর্ম বিভাগের অফিশিয়াল পোর্টাল। বিভাগ পরিচিতি, শিক্ষকমণ্ডলী, নোটিশ, ক্লাস রুটিন, অ্যাসাইনমেন্ট ও ব্লগ পড়ুন। Official portal of the Department of Social Work, Sakhipur Govt. College / Govt. Mujib College, Tangail, Bangladesh.";

// Institutional keyword variations, including regional spellings and aliases.
// Visible headings stay clean; alternate spellings belong here and in Schema.org.
export const SITE_KEYWORDS = [
  "সমাজকর্ম বিভাগ, সখীপুর সরকারি কলেজ",
  "সমাজকর্ম সখীপুর সরকারি কলেজ",
  "সমাজকর্ম সরকারি কলেজ",
  "সমাজকর্ম সখীপুর কলেজ",
  "সমাজকর্ম বিভাগ",
  "সখীপুর সরকারি কলেজ",
  "সখিপুর সরকারি কলেজ",
  "সরকারি মুজিব কলেজ",
  "মুজিব কলেজ",
  "সমাজকর্ম মুজিব কলেজ",
  "Social Work Department Sakhipur Govt. College",
  "Social Work Sakhipur Government College",
  "Social Work Shakhipur Government College",
  "Social Work Shakipur College",
  "Social Work Mujib College",
  "Govt. Mujib College",
  "Government Mujib College",
  "Sharkari Mujib College",
  "Sakhipur Government College",
  "Shakhipur Government College",
  "Department of Social Work Sakhipur Govt. College",
];

export const ROOT_ROBOTS = {
  index: true,
  follow: true,
  googleBot: {
    index: true,
    follow: true,
    "max-image-preview": "large",
    "max-snippet": -1,
    "max-video-preview": -1,
  },
};

export const NOINDEX_ROBOTS = { index: false, follow: false };

export const ROOT_OPEN_GRAPH = {
  title: DEFAULT_TITLE,
  description: DEFAULT_DESCRIPTION,
  url: SITE_URL,
  siteName: `${SITE_NAME_BN} — ${SITE_NAME_EN}`,
  locale: "bn_BD",
  alternateLocale: "en_US",
  type: "website",
  images: [
    {
      url: SITE_LOGO,
      width: 1200,
      height: 630,
      alt: "সমাজকর্ম বিভাগ, সখীপুর সরকারি কলেজের প্রতীক — Social Work Department, Sakhipur Govt. College",
    },
  ],
};

export const ROOT_TWITTER = {
  card: "summary_large_image",
  title: DEFAULT_TITLE,
  description: DEFAULT_DESCRIPTION,
  images: [SITE_LOGO],
};

export const ORGANIZATION_ALTERNATE_NAMES = [
  "সমাজকর্ম বিভাগ, সখীপুর সরকারি কলেজ",
  "সমাজকর্ম সখীপুর সরকারি কলেজ",
  "সমাজকর্ম সরকারি কলেজ",
  "সমাজকর্ম সখীপুর কলেজ",
  "সখীপুর সরকারি কলেজ",
  "সরকারি মুজিব কলেজ",
  "মুজিব কলেজ",
  "Govt. Mujib College",
  "Government Mujib College",
  "Sakhipur Government College",
  "Shakhipur Government College",
  "Shakipur College",
  "Sharkari Mujib College",
  "Social Work Department, Sakhipur Govt. College",
  "Social Work Sakhipur Government College",
  "Social Work Shakhipur Government College",
  "Social Work Mujib College",
];

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": ["EducationalOrganization", "CollegeOrUniversity"],
    name: ORGANIZATION_NAME,
    alternateName: ORGANIZATION_ALTERNATE_NAMES,
    url: SITE_URL,
    logo: SITE_LOGO,
    image: SITE_LOGO,
    description: DEFAULT_DESCRIPTION,
    email: "socialwork@sgc.edu.bd",
    telephone: "+880 29977-83125",
    inLanguage: ["bn", "en"],
    address: {
      "@type": "PostalAddress",
      streetAddress: "Sakhipur",
      addressLocality: "Tangail",
      addressRegion: "Dhaka Division",
      postalCode: "1950",
      addressCountry: "BD",
    },
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "department office",
      email: "socialwork@sgc.edu.bd",
      telephone: "+880 29977-83125",
      availableLanguage: ["Bengali", "English"],
    },
  };
}

/**
 * Build a complete metadata object for a public page. Next.js App Router
 * replaces nested fields (openGraph, twitter, robots) rather than deep-merging
 * them, so each page includes the shared fields explicitly.
 */
export function buildPageMetadata({
  title,
  description = DEFAULT_DESCRIPTION,
  path = "/",
  keywords = [],
  type = "website",
  image = SITE_LOGO,
  robots = ROOT_ROBOTS,
}) {
  const canonical = `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
  const ogTitle = `${title} — ${SITE_NAME_BN}`;

  return {
    title,
    description,
    keywords: [...new Set([...SITE_KEYWORDS, ...keywords])],
    alternates: { canonical },
    openGraph: {
      title: ogTitle,
      description,
      url: canonical,
      siteName: ROOT_OPEN_GRAPH.siteName,
      locale: "bn_BD",
      alternateLocale: "en_US",
      type,
      images: [
        {
          url: image,
          width: 1200,
          height: 630,
          alt: ROOT_OPEN_GRAPH.images[0].alt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle,
      description,
      images: [image],
    },
    robots,
  };
}
