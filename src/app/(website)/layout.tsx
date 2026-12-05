import type { ReactNode } from "react";
import { getHomePageContent, getSiteConfig } from "@/features/cms/repository";
import { LuxuryAuroraBackground } from "@/components/motion/LuxuryAuroraBackground";
import { SiteHeader } from "@/components/website/SiteHeader";
import { SiteFooter } from "@/components/website/SiteFooter";
import { WhatsAppButton } from "@/components/website/WhatsAppButton";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildOrganizationJsonLd } from "@/lib/seo/site";

export default async function WebsiteLayout({
  children,
}: {
  children: ReactNode;
}) {
  const [siteConfig, homeContent] = await Promise.all([
    getSiteConfig(),
    getHomePageContent(),
  ]);

  return (
    <div
      className="relative min-h-screen w-full overflow-hidden"
      style={{
        background:
          "linear-gradient(145deg, #140D24 0%, #211330 45%, #46266E 100%)",
      }}
    >
      <LuxuryAuroraBackground />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "repeating-linear-gradient(115deg, rgba(198,180,227,0.03) 0px, rgba(198,180,227,0.03) 1px, transparent 1px, transparent 56px)",
        }}
      />

      <JsonLd data={buildOrganizationJsonLd()} />
      <SiteHeader config={siteConfig} />

      <main className="relative z-10">{children}</main>

      <SiteFooter
        config={siteConfig}
        courses={homeContent.courses.programs}
      />

      <WhatsAppButton href={siteConfig.whatsappPrimaryHref} />
    </div>
  );
}
