import { Suspense } from "react";
import { JsonLd } from "@/components/seo/JsonLd";
import { getHomePageContent } from "@/features/cms/repository";
import { DEFAULT_DESCRIPTION, DEFAULT_TITLE, buildPageJsonLd } from "@/lib/seo/site";
import { HeroSection } from "@/components/website/HeroSection";
import { InstituteIntroSection } from "@/components/website/InstituteIntroSection";
import { CourseShowcase } from "@/components/website/CourseShowcase";
import { EcosystemTimeline } from "@/components/website/EcosystemTimeline";
import { FacultySpotlight } from "@/components/website/FacultySpotlight";
import { CampusContactSection } from "@/components/website/CampusContactSection";

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[50vh]" aria-busy="true" aria-live="polite" />
      }
    >
      <HomePageContent />
    </Suspense>
  );
}

async function HomePageContent() {
  const homeContent = await getHomePageContent();

  return (
    <>
      <JsonLd
        data={buildPageJsonLd({
          path: "/",
          title: DEFAULT_TITLE,
          description: DEFAULT_DESCRIPTION,
        })}
      />
      <HeroSection
        content={homeContent.hero}
        programs={homeContent.courses.programs}
      />
      <InstituteIntroSection content={homeContent.introduction} />
      <CourseShowcase content={homeContent.courses} />
      <EcosystemTimeline content={homeContent.ecosystem} />
      <FacultySpotlight content={homeContent.faculty} />
      <CampusContactSection content={homeContent.contact} />
    </>
  );
}
