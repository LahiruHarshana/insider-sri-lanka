import { getHomePageContent } from "@/features/cms/repository";
import { HeroSection } from "@/components/website/HeroSection";
import { InstituteIntroSection } from "@/components/website/InstituteIntroSection";
import { CourseShowcase } from "@/components/website/CourseShowcase";
import { EcosystemTimeline } from "@/components/website/EcosystemTimeline";
import { FacultySpotlight } from "@/components/website/FacultySpotlight";
import { CampusContactSection } from "@/components/website/CampusContactSection";

export default async function HomePage() {
  const homeContent = await getHomePageContent();

  return (
    <>
      <HeroSection content={homeContent.hero} />
      <InstituteIntroSection content={homeContent.introduction} />
      <CourseShowcase content={homeContent.courses} />
      <EcosystemTimeline content={homeContent.ecosystem} />
      <FacultySpotlight content={homeContent.faculty} />
      <CampusContactSection content={homeContent.contact} />
    </>
  );
}
