import { Suspense, type ReactNode } from "react";
import { getHomePageContent, getSiteConfig } from "@/features/cms/repository";
import { LenisRouteSync } from "@/components/motion/LenisRouteSync";
import { LuxuryAuroraBackground } from "@/components/motion/LuxuryAuroraBackground";
import { SiteHeader } from "@/components/website/SiteHeader";
import { SiteFooter } from "@/components/website/SiteFooter";
import { WhatsAppButton } from "@/components/website/WhatsAppButton";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildOrganizationJsonLd } from "@/lib/seo/site";
import { siteConfig as staticSiteConfig } from "@/content/site";

export default function WebsiteLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div
      className="relative min-h-screen w-full overflow-x-clip"
      style={{
        background:
          "linear-gradient(145deg, #140D24 0%, #211330 45%, #46266E 100%)",
      }}
    >
      <LenisRouteSync />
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

      <Suspense fallback={<PublicChromeFallback />}>
        <PublishedChrome>
          <Suspense
            fallback={
              <div className="min-h-[50vh]" aria-busy="true" aria-live="polite" />
            }
          >
            {children}
          </Suspense>
        </PublishedChrome>
      </Suspense>
    </div>
  );
}

async function PublishedChrome({ children }: { children: ReactNode }) {
  const [siteConfig, homeContent] = await Promise.all([
    getSiteConfig(),
    getHomePageContent(),
  ]);

  return (
    <>
      <SiteHeader config={siteConfig} />
      <main className="relative z-10">{children}</main>
      <SiteFooter config={siteConfig} courses={homeContent.courses.programs} />
      <WhatsAppButton href={siteConfig.whatsappPrimaryHref} />
    </>
  );
}

function PublicChromeFallback() {
  return (
    <>
      <header className="relative z-20 flex items-center justify-between gap-3 px-4 pt-5 sm:px-8 lg:px-12">
        <span className="font-geist text-base font-medium tracking-[0.04em] text-ivory uppercase">
          {staticSiteConfig.brandName}
        </span>
        <span className="h-11 w-11 rounded-full border border-ivory/25" />
      </header>
      <div className="min-h-[50vh]" aria-busy="true" aria-live="polite" />
    </>
  );
}
