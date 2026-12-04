import { getHomePageContent, getSiteConfig } from "@/features/cms/repository";
import { LuxuryAuroraBackground } from "@/components/motion/LuxuryAuroraBackground";
import { SiteHeader } from "@/components/website/SiteHeader";
import { HeroSection } from "@/components/website/HeroSection";
import { InstituteIntroSection } from "@/components/website/InstituteIntroSection";
import { CourseShowcase } from "@/components/website/CourseShowcase";
import { EcosystemTimeline } from "@/components/website/EcosystemTimeline";
import { FacultySpotlight } from "@/components/website/FacultySpotlight";
import { CampusContactSection } from "@/components/website/CampusContactSection";
import { SiteFooter } from "@/components/website/SiteFooter";
import { WhatsAppButton } from "@/components/website/WhatsAppButton";

export default async function HomePage() {
  const [siteConfig, homeContent] = await Promise.all([
    getSiteConfig(),
    getHomePageContent(),
  ]);

  return (
    <div className="min-h-screen bg-limestone p-3 sm:p-6 lg:p-10">
      <div
        className="relative w-full overflow-hidden rounded-[28px] shadow-[0_40px_80px_-20px_rgba(11,30,20,0.48)]"
        style={{
          background:
            "linear-gradient(160deg, #0b1e14 0%, #1b3b2b 45%, #0e2418 100%)",
        }}
      >
        {/* WebGL Aurora Light-Ray Backdrop */}
        <LuxuryAuroraBackground />

        {/* Subtle Architectural Diagonal Hatch Overlay */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "repeating-linear-gradient(115deg, rgba(255,255,255,0.025) 0px, rgba(255,255,255,0.025) 1px, transparent 1px, transparent 56px)",
          }}
        />

        <SiteHeader config={siteConfig} />

        <main className="relative z-10">
          <HeroSection content={homeContent.hero} />
          <InstituteIntroSection content={homeContent.introduction} />
          <CourseShowcase content={homeContent.courses} />
          <EcosystemTimeline content={homeContent.ecosystem} />
          <FacultySpotlight content={homeContent.faculty} />
          <CampusContactSection content={homeContent.contact} />
        </main>

        <SiteFooter
          config={siteConfig}
          courses={homeContent.courses.programs}
        />
      </div>

      <WhatsAppButton href={siteConfig.whatsappPrimaryHref} />
    </div>
  );
}
