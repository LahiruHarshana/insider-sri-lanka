import { homePageContent } from "@/content/home";
import { coursesPageContent } from "@/content/courses";
import { aboutPageContent } from "@/content/about";
import { contactPageContent } from "@/content/contact";
import { siteConfig } from "@/content/site";
import type {
  AboutPageContent,
  ContactPageContent,
  CoursesPageContent,
  HomePageContent,
  SiteConfig,
} from "@/types/cms";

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

export async function getCoursesPageContent(): Promise<CoursesPageContent> {
  return coursesPageContent;
}

export async function getAboutPageContent(): Promise<AboutPageContent> {
  return aboutPageContent;
}

export async function getContactPageContent(): Promise<ContactPageContent> {
  return contactPageContent;
}

export async function getSiteConfig(): Promise<SiteConfig> {
  return siteConfig;
}
