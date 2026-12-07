import type { MetadataRoute } from "next";

export function buildRobotsConfig(
  vercelEnv: string | undefined,
  siteUrl: string | undefined
): MetadataRoute.Robots {
  const isNonProdDeployment =
    Boolean(vercelEnv) && vercelEnv !== "production";

  if (isNonProdDeployment) {
    return {
      rules: [{ userAgent: "*", disallow: "/" }],
    };
  }

  const normalizedBase = siteUrl?.trim().replace(/\/+$/, "");
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/courses", "/about", "/contact", "/enroll", "/apply"],
        disallow: ["/admin/", "/api/"],
      },
    ],
    ...(normalizedBase ? { sitemap: `${normalizedBase}/sitemap.xml` } : {}),
  };
}

export default function robots(): MetadataRoute.Robots {
  return buildRobotsConfig(
    process.env.VERCEL_ENV,
    process.env.NEXT_PUBLIC_SITE_URL
  );
}
