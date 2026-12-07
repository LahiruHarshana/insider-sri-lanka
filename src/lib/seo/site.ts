import type { Metadata } from "next";
import { coursesPageContent } from "@/content/courses";
import { siteConfig } from "@/content/site";

export const SITE_NAME = siteConfig.instituteName;
export const SITE_SHORT_NAME = siteConfig.brandName;

export const DEFAULT_TITLE =
  "Insider Sri Lanka Hotel Management Institute | Hospitality & Tourism Education";

export const DEFAULT_DESCRIPTION =
  "Building Sri Lanka's next generation of hospitality and tourism leaders from Bandarawela. Offering Ecotourism, OTA Management, Hotel Management, and Hospitality English.";

export function getSiteOrigin(): string | undefined {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!raw) return undefined;
  try {
    const url = new URL(raw);
    if (url.protocol !== "http:" && url.protocol !== "https:") return undefined;
    return url.origin;
  } catch {
    return undefined;
  }
}

export function absoluteUrl(path: string): string | undefined {
  const origin = getSiteOrigin();
  if (!origin) return undefined;
  if (path === "/") return origin;
  return `${origin}${path.startsWith("/") ? path : `/${path}`}`;
}

export function publicPageMetadata(input: {
  title: string;
  description: string;
  path: string;
}): Metadata {
  return {
    title: input.title,
    description: input.description,
    alternates: { canonical: input.path },
    openGraph: {
      title: input.title,
      description: input.description,
      url: input.path,
      type: "website",
      locale: "en_LK",
      siteName: SITE_NAME,
    },
    twitter: {
      card: "summary_large_image",
      title: input.title,
      description: input.description,
    },
  };
}

export interface CourseOffer {
  price: string;
  priceCurrency: "LKR";
}

/** Returns a single programme price only when the public fee label is one confirmed amount. */
export function courseOfferFromFeeLabel(feeLabel: string): CourseOffer | null {
  const label = feeLabel.trim();
  if (!/^Rs\.?\s*[\d,]+$/.test(label)) return null;
  const amount = label.replace(/Rs\.?\s*/, "").replace(/,/g, "");
  if (!/^\d+$/.test(amount) || Number(amount) <= 0) return null;
  return { price: amount, priceCurrency: "LKR" };
}

function durationToIso(duration: string): string | undefined {
  const weeks = duration.match(/(\d+)\s*weeks/i);
  if (weeks?.[1]) return `P${weeks[1]}W`;
  return undefined;
}

export function buildOrganizationJsonLd(): Record<string, unknown> {
  const origin = getSiteOrigin();
  const organization: Record<string, unknown> = {
    "@type": ["EducationalOrganization", "CollegeOrUniversity"],
    name: SITE_NAME,
    alternateName: [
      SITE_SHORT_NAME,
      siteConfig.academicCenterName,
    ],
    description: DEFAULT_DESCRIPTION,
    logo: origin
      ? `${origin}/favicon_io/android-chrome-512x512.png`
      : "/favicon_io/android-chrome-512x512.png",
    telephone: "+94711500907",
    address: {
      "@type": "PostalAddress",
      streetAddress: "4th Floor, DFCC Building",
      addressLocality: "Bandarawela",
      postalCode: "90100",
      addressCountry: "LK",
    },
    areaServed: {
      "@type": "Country",
      name: "Sri Lanka",
    },
    contactPoint: [
      {
        "@type": "ContactPoint",
        telephone: "+94711500907",
        contactType: "admissions",
        availableLanguage: ["English"],
        areaServed: "LK",
      },
      {
        "@type": "ContactPoint",
        telephone: "+94706269669",
        contactType: "customer support",
        availableLanguage: ["English"],
        areaServed: "LK",
      },
    ],
  };

  if (origin) {
    organization["@id"] = `${origin}/#organization`;
    organization.url = origin;
  }

  const website: Record<string, unknown> = {
    "@type": "WebSite",
    name: SITE_NAME,
    inLanguage: "en-LK",
    publisher: origin ? { "@id": `${origin}/#organization` } : { "@type": "EducationalOrganization", name: SITE_NAME },
  };
  if (origin) {
    website["@id"] = `${origin}/#website`;
    website.url = origin;
  }

  return {
    "@context": "https://schema.org",
    "@graph": [organization, website],
  };
}

export function buildPageJsonLd(input: {
  path: string;
  title: string;
  description: string;
  pageType?: "WebPage" | "AboutPage" | "ContactPage" | "CollectionPage";
}): Record<string, unknown> {
  const origin = getSiteOrigin();
  const pageUrl = absoluteUrl(input.path);
  const crumbs = [
    { name: "Home", path: "/" },
    ...(input.path === "/"
      ? []
      : [{ name: input.title, path: input.path }]),
  ];

  const page: Record<string, unknown> = {
    "@type": input.pageType ?? "WebPage",
    name: input.title,
    description: input.description,
    inLanguage: "en-LK",
    isPartOf: origin ? { "@id": `${origin}/#website` } : undefined,
    about: origin ? { "@id": `${origin}/#organization` } : { "@type": "EducationalOrganization", name: SITE_NAME },
  };
  if (pageUrl) page.url = pageUrl;

  const breadcrumb = {
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      ...(absoluteUrl(crumb.path) ? { item: absoluteUrl(crumb.path) } : {}),
    })),
  };

  return {
    "@context": "https://schema.org",
    "@graph": [page, breadcrumb],
  };
}

export function buildCoursesJsonLd(): Record<string, unknown> {
  const origin = getSiteOrigin();
  const courses = coursesPageContent.programs.map((program) => {
    const offer = courseOfferFromFeeLabel(program.feeLabel);
    const timeRequired = durationToIso(program.duration);
    const course: Record<string, unknown> = {
      "@type": "Course",
      name: program.title,
      description: program.summary,
      provider: origin
        ? { "@id": `${origin}/#organization` }
        : { "@type": "EducationalOrganization", name: SITE_NAME },
      inLanguage: "en-LK",
      courseMode: "blended",
    };
    const courseUrl = absoluteUrl(`/courses#${program.slug}`);
    if (courseUrl) course.url = courseUrl;
    if (timeRequired) course.timeRequired = timeRequired;
    if (offer) {
      course.offers = {
        "@type": "Offer",
        price: offer.price,
        priceCurrency: offer.priceCurrency,
        category: "Paid",
        availability: "https://schema.org/InStock",
        url: absoluteUrl("/apply") ?? absoluteUrl("/contact"),
      };
    }
    return course;
  });

  return {
    "@context": "https://schema.org",
    "@graph": courses,
  };
}
