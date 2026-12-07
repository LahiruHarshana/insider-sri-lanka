import type { MetadataRoute } from "next";

const PUBLIC_PATHS = ["/", "/courses", "/about", "/contact", "/enroll", "/apply"] as const;

export function buildSitemapEntries(
  siteUrl: string | undefined
): MetadataRoute.Sitemap {
  const base = siteUrl?.trim().replace(/\/+$/, "");
  if (!base) {
    return [];
  }

  return PUBLIC_PATHS.map((path) => ({
    url: `${base}${path === "/" ? "" : path}`,
    changeFrequency: path === "/courses" || path === "/apply" ? "weekly" : "monthly",
    priority: path === "/" ? 1.0 : path === "/courses" ? 0.9 : 0.8,
  }));
}

export default function sitemap(): MetadataRoute.Sitemap {
  return buildSitemapEntries(process.env.NEXT_PUBLIC_SITE_URL);
}
