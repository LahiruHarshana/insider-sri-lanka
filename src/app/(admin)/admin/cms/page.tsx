import type { Metadata } from "next";
import { requireSuperAdmin } from "@/lib/auth/session";
import { connectToDatabase, isDatabaseConfigured } from "@/lib/db/connection";
import { SitePageModel } from "@/models/SitePage";
import { homePageContent } from "@/content/home";
import { coursesPageContent } from "@/content/courses";
import { aboutPageContent } from "@/content/about";
import { contactPageContent } from "@/content/contact";
import { AdminWorkspaceShell } from "@/components/admin/AdminWorkspaceShell";
import {
  CmsManagerClient,
  type CmsPageSummary,
} from "@/components/admin/CmsManagerClient";

export const metadata: Metadata = {
  title: "Website CMS | Insider Sri Lanka Admin",
  robots: { index: false, follow: false },
};

const seedPages: CmsPageSummary[] = [
  {
    slug: "home",
    title: "Home",
    status: "PUBLISHED",
    revision: 1,
    publishedAt: null,
    draft: homePageContent as unknown as Record<string, unknown>,
  },
  {
    slug: "courses",
    title: "Courses & Programs",
    status: "PUBLISHED",
    revision: 1,
    publishedAt: null,
    draft: coursesPageContent as unknown as Record<string, unknown>,
  },
  {
    slug: "about",
    title: "About & Ecosystem",
    status: "PUBLISHED",
    revision: 1,
    publishedAt: null,
    draft: aboutPageContent as unknown as Record<string, unknown>,
  },
  {
    slug: "contact",
    title: "Enroll & Contact",
    status: "PUBLISHED",
    revision: 1,
    publishedAt: null,
    draft: contactPageContent as unknown as Record<string, unknown>,
  },
];

export default async function AdminCmsPage() {
  const admin = await requireSuperAdmin();
  let pages: CmsPageSummary[] = seedPages;

  if (isDatabaseConfigured()) {
    try {
      await connectToDatabase();
      const dbPages = await SitePageModel.find().sort({ slug: 1 }).lean();
      if (dbPages.length > 0) {
        pages = seedPages.map((seed) => {
          const match = dbPages.find((d) => d.slug === seed.slug);
          if (!match) return seed;
          return {
            slug: match.slug,
            title: match.title,
            status: match.status,
            revision: match.revision,
            publishedAt: match.publishedAt
              ? match.publishedAt.toISOString()
              : null,
            draft: match.draft,
          };
        });
      }
    } catch {
      // Fallback to seed structure when DB is unreachable
    }
  }

  return (
    <AdminWorkspaceShell
      admin={admin}
      title="Website CMS"
      subtitle="Draft, Preview & Publish Workflow"
    >
      <CmsManagerClient initialPages={pages} />
    </AdminWorkspaceShell>
  );
}
