import { homePageContent } from "@/content/home";
import { siteConfig } from "@/content/site";
import type { HomePageContent, SiteConfig } from "@/types/cms";

/**
 * CMS Content Repository
 *
 * Currently serves typed seed content. Designed so a future MongoDB/Mongoose
 * data source can be swapped in behind these async functions without modifying
 * presentation components.
 */
export async function getHomePageContent(): Promise<HomePageContent> {
  return homePageContent;
}

export async function getSiteConfig(): Promise<SiteConfig> {
  return siteConfig;
}
