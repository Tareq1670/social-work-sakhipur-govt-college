const FALLBACK_SITE_URL = "https://social-work-sakhipur-govt-college-w.vercel.app";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || FALLBACK_SITE_URL
).replace(/\/+$/, "");

export const SITE_NAME_BN = "সমাজকর্ম বিভাগ, সখিপুর সরকারি কলেজ";
export const SITE_NAME_EN =
  "Social Work Department, Sakhipur Govt. College";
export const ORGANIZATION_NAME = "সমাজকর্ম বিভাগ, সখিপুর সরকারি কলেজ";

export const SITE_LOGO = `${SITE_URL}/Images/logo-social.png`;
export const DEPARTMENT_LOGO = `${SITE_URL}/Images/logo-social.png`;

export const DEFAULT_TITLE =
  "সমাজকর্ম বিভাগ, সখিপুর সরকারি কলেজ | Social Work Department, Sakhipur Govt. College";
export const TITLE_TEMPLATE = `%s | ${SITE_NAME_BN}`;

export const DEFAULT_DESCRIPTION =
  "সমাজকর্ম বিভাগ, সখিপুর সরকারি কলেজ, টাঙ্গাইল-এর অফিসিয়াল পোর্টাল। নোটিশ, ক্লাস রুটিন, অ্যাসাইনমেন্ট ও ব্লগসহ বিভাগীয় তথ্য এখানে পাবেন।";

export const BRAND_ALIASES_BN = [
  "সমাজকর্ম বিভাগ, সখিপুর সরকারি কলেজ",
  "সমাজকর্ম বিভাগ সখিপুর সরকারি কলেজ",
  "সখিপুর সরকারি কলেজ সমাজকর্ম বিভাগ",
  "সখিপুর সরকারি কলেজ সমাজকর্ম",
  "সমাজকর্ম বিভাগ, সরকারি মুজিব কলেজ",
  "সমাজকর্ম সরকারি মুজিব কলেজ",
  "সখিপুর সরকারি কলেজ",
  "সরকারি মুজিব কলেজ",
];

export const BRAND_ALIASES_EN = [
  "Social Work Department, Sakhipur Govt. College",
  "Social Work Department Sakhipur Govt. College",
  "Department of Social Work Sakhipur Government College",
  "Social Work Sakhipur Govt. College",
  "Social Work Sakhipur Government College",
  "Sakhipur Govt. College Social Work",
  "Sakhipur Govt College Social Work",
  "Sakhipur Government College Social Work",
  "Social Work Department, Sakhipur Government College",
  "Govt. Mujib College",
  "Government Mujib College",
  "Sakhipur Govt. College",
  "Sakhipur Government College",
];

const CATEGORY_KEYWORDS = [
  "Social Work Department Sakhipur Govt. College Notice",
  "Sakhipur Govt College Social Work Notice",
  "Social Work Class Routine Sakhipur",
  "Social Work Assignments Sakhipur Govt College",
  "Social Work Department Tangail",
  "Department of Social Work Sakhipur Government College",
  "Sakhipur College Social Work",
  "সখিপুর সরকারি কলেজ সমাজকর্ম নোটিশ",
  "সখিপুর সরকারি কলেজ সমাজকর্ম রুটিন",
  "সখিপুর সরকারি কলেজ সমাজকর্ম অ্যাসাইনমেন্ট",
  "সমাজকর্ম বিভাগ টাঙ্গাইল",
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
  siteName: SITE_NAME_BN,
  locale: "bn_BD",
  alternateLocale: "en_US",
  type: "website",
  images: [
    {
      url: SITE_LOGO,
      width: 1200,
      height: 630,
      alt: "সমাজকর্ম বিভাগ, সখিপুর সরকারি কলেজ",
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
    "@type": ["Organization", "EducationalOrganization", "CollegeOrUniversity"],
    "@id": ORGANIZATION_ID,
    name: "Social Work Department - Sakhipur Govt. College",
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
      addressLocality: "Sakhipur, Tangail",
      addressRegion: "Dhaka Division",
      postalCode: "1950",
      addressCountry: "BD",
    },
    parentOrganization: {
      "@type": "CollegeOrUniversity",
      name: "Sakhipur Govt. College",
      alternateName: [
        "সখিপুর সরকারি কলেজ",
        "সরকারি মুজিব কলেজ",
        "Govt. Mujib College",
        "Sakhipur Government College",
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
    name: SITE_NAME_BN,
    alternateName: [
      "Social Work Department, Sakhipur Govt. College",
      "Sakhipur Govt. College Social Work",
      ...BRAND_ALIASES_EN,
    ],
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
  const ogTitle = `${title} | ${SITE_NAME_BN}`;

  return {
    title,
    description,
    keywords: [...new Set([...SITE_KEYWORDS, ...keywords])],
    alternates: { canonical },
    openGraph: {
      title: ogTitle,
      description,
      url: canonical,
      siteName: SITE_NAME_BN,
      locale: "bn_BD",
      alternateLocale: "en_US",
      type,
      images: [
        {
          url: image,
          width: 1200,
          height: 630,
          alt: "সমাজকর্ম বিভাগ, সখিপুর সরকারি কলেজ",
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
