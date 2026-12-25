// Shared bilingual (Bangla + English) SEO configuration for the Department of
// Social Work portal at Sakhipur Govt. College (Govt. Mujib College).
//
// Keep names, canonical base URL and structured data in one place so root
// metadata, page metadata, sitemap.js, robots.js and JSON-LD never drift apart.
//
// Every official name variant is listed once in BRAND_ALIASES_* and reused in
// <title>/<meta description>/keywords, Schema.org alternateName and visible
// brand copy. Alternate spellings stay out of visible headings so the UI remains
// clean and natural.

const FALLBACK_SITE_URL = "https://social-work-sakhipur-govt-college-w.vercel.app";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || FALLBACK_SITE_URL
).replace(/\/+$/, "");

export const SITE_NAME_BN = "সমাজকর্ম বিভাগ, সখীপুর সরকারি কলেজ";
export const SITE_NAME_EN =
  "Social Work Department, Sakhipur Govt. College (Govt. Mujib College)";
export const ORGANIZATION_NAME =
  "Department of Social Work, Sakhipur Govt. College";

// Real public asset path (case-sensitive on Vercel: /Images/, not /images/).
export const SITE_LOGO = `${SITE_URL}/Images/main-logo.jpg`;
export const DEPARTMENT_LOGO = `${SITE_URL}/Images/Logo-Social.jpg`;

// Front-load the exact Bangla + English institutional names Google users search.
export const DEFAULT_TITLE = `${SITE_NAME_BN} | Social Work Department Sakhipur Govt. College`;
export const TITLE_TEMPLATE = `%s | ${SITE_NAME_BN} · Social Work, Sakhipur Govt. College`;

export const DEFAULT_DESCRIPTION =
  "সমাজকর্ম বিভাগ, সখীপুর সরকারি কলেজ (সরকারি মুজিব কলেজ) এর অফিশিয়াল পোর্টাল—বিভাগ পরিচিতি, শিক্ষকমণ্ডলী, নোটিশ, ক্লাস রুটিন, অ্যাসাইনমেন্ট ও ব্লগ। Official portal of Social Work Department Sakhipur Govt. College / Sakhipur Government College / Govt. Mujib College, Tangail, Bangladesh.";

// Exact Bangla name variations used by students, alumni and local searches.
export const BRAND_ALIASES_BN = [
  "সমাজকর্ম বিভাগ, সখীপুর সরকারি কলেজ",
  "সমাজকর্ম বিভাগ সখীপুর সরকারি কলেজ",
  "সমাজকর্ম সখীপুর সরকারি কলেজ",
  "সমাজকর্ম সরকারি কলেজ",
  "সমাজকর্ম সখীপুর কলেজ",
  "সমাজকর্ম বিভাগ সরকারি মুজিব কলেজ",
  "সমাজকর্ম মুজিব কলেজ",
  "সখীপুর সরকারি কলেজ",
  "সখীপুর সরকারি কলেজ সমাজকর্ম বিভাগ",
  "সখীপুর কলেজ",
  "সখিপুর সরকারি কলেজ",
  "সরকারি মুজিব কলেজ",
  "মুজিব কলেজ",
];

// Exact English name variations, including regional transliterations.
export const BRAND_ALIASES_EN = [
  "Social Work Department Sakhipur Govt. College",
  "Social Work Department, Sakhipur Govt. College",
  "Department of Social Work Sakhipur Govt. College",
  "Social Work Sakhipur Government College",
  "Social Work Shakhipur Government College",
  "Social Work Shakipur College",
  "Social Work Shakhipur College",
  "Social Work Mujib College",
  "Govt. Mujib College",
  "Government Mujib College",
  "Sakhipur Government College",
  "Shakhipur Government College",
  "Shakipur College",
  "Sharkari Mujib College",
  "Sakhipur Govt. College",
  "Sakhipur Collage",
];

// Category / descriptive phrases that give context to the exact name queries.
const CATEGORY_KEYWORDS = [
  "সমাজকর্ম বিভাগ",
  "সখীপুর সরকারি কলেজ সমাজকর্ম",
  "সমাজকর্ম বিভাগের শিক্ষকমণ্ডলী",
  "সরকারি মুজিব কলেজ সমাজকর্ম বিভাগ",
  "Department of Social Work",
  "Social Work Department Bangladesh",
  "Social Work Tangail",
  "Sakhipur Govt. College Tangail",
];

export const SITE_KEYWORDS = [
  ...new Set([...BRAND_ALIASES_BN, ...BRAND_ALIASES_EN, ...CATEGORY_KEYWORDS]),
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

// Schema.org alternateName should hold discrete names, not slash-separated lists.
export const ORGANIZATION_ALTERNATE_NAMES = [
  ...new Set([
    ORGANIZATION_NAME,
    SITE_NAME_BN,
    ...BRAND_ALIASES_BN,
    ...BRAND_ALIASES_EN,
  ]),
];

const ORGANIZATION_ID = `${SITE_URL}/#organization`;
const WEBSITE_ID = `${SITE_URL}/#website`;

export function organizationJsonLd() {
  return {
    "@type": ["EducationalOrganization", "CollegeOrUniversity"],
    "@id": ORGANIZATION_ID,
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
    parentOrganization: {
      "@type": "CollegeOrUniversity",
      name: "Sakhipur Govt. College (Govt. Mujib College)",
      alternateName: [
        "সখীপুর সরকারি কলেজ",
        "সরকারি মুজিব কলেজ",
        "সখিপুর সরকারি কলেজ",
        "Sakhipur Government College",
        "Shakhipur Government College",
        "Shakipur College",
        "Sharkari Mujib College",
        "Govt. Mujib College",
        "Government Mujib College",
      ],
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

export function websiteJsonLd() {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    name: SITE_NAME_EN,
    alternateName: [SITE_NAME_BN, ...BRAND_ALIASES_EN],
    url: SITE_URL,
    inLanguage: ["bn", "en"],
    publisher: { "@id": ORGANIZATION_ID },
  };
}

export function organizationGraphJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [organizationJsonLd(), websiteJsonLd()],
  };
}

export function breadcrumbJsonLd(items) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.path ? `${SITE_URL}${item.path}` : undefined,
    })),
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
