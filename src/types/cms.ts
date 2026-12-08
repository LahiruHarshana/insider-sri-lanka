export type InitiativeStatus = "active_now" | "launching_soon";

export interface MediaAsset {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption?: string;
  isEditorialConcept?: boolean;
}

export interface ActionLink {
  label: string;
  href: string;
  external?: boolean;
}

export interface HeroContent {
  eyebrow: string;
  headline: string;
  headlineLines: string[];
  supportingCopy: string;
  primaryCta: ActionLink;
  secondaryCta: ActionLink;
  backgroundMedia: MediaAsset;
  locationTag: string;
}

export interface InstituteIntroContent {
  eyebrow: string;
  headline: string;
  leadStatement: string;
  bodyParagraphs: string[];
  academicCenterName: string;
  highlights: {
    label: string;
    value: string;
  }[];
  media: MediaAsset;
}

export interface CurriculumModule {
  number: string;
  title: string;
  summary: string;
  topics?: string[];
}

export interface CourseLevel {
  levelCode: string;
  title: string;
  duration: string;
  liveHours?: string;
  practicalCamp: string;
  feeLabel: string;
  summary: string;
}

export interface CourseProgram {
  id: string;
  number: string;
  slug: string;
  title: string;
  category: string;
  duration: string;
  feeLabel: string;
  summary: string;
  outcomes: string[];
  media: MediaAsset;
  ctaLabel: string;
  ctaHref: string;
}

export interface DetailedCourseProgram extends CourseProgram {
  schedule: string;
  lectureHours?: string;
  deliveryFormat: string;
  targetAudience?: string;
  facultyNames?: string[];
  curriculum: CurriculumModule[];
  levels?: CourseLevel[];
  intakeNote: string;
}

export interface FeaturedCoursesContent {
  eyebrow: string;
  headline: string;
  intro: string;
  programs: CourseProgram[];
}

export interface CoursesPageContent {
  hero: {
    eyebrow: string;
    headline: string;
    highlightWord: string;
    intro: string;
    primaryCta: ActionLink;
    secondaryCta: ActionLink;
  };
  overview: {
    eyebrow: string;
    headline: string;
    intro: string;
  };
  programs: DetailedCourseProgram[];
  scheduleSection: {
    eyebrow: string;
    headline: string;
    intro: string;
    verificationNote: string;
  };
}

export interface EcosystemStage {
  stageNumber: string;
  title: string;
  status: InitiativeStatus;
  statusLabel: string;
  summary: string;
  note?: string;
}

export interface EcosystemContent {
  eyebrow: string;
  headline: string;
  intro: string;
  stages: EcosystemStage[];
}

export interface FacultyMember {
  id: string;
  name: string;
  monogram: string;
  roleLabel: string;
  focusArea: string;
  portraitUrl?: string | null;
  bioNote: string;
  /** When set to leadership, the profile is featured above academic faculty. */
  profileKind?: "leadership" | "academic";
  /** Optional fine-tuning for portrait framing inside the card. */
  portraitCrop?: {
    objectPosition?: string;
    scale?: number;
  };
}

export interface FacultySpotlightContent {
  eyebrow: string;
  headline: string;
  intro: string;
  members: FacultyMember[];
  cmsNote: string;
}

export interface AboutPageContent {
  hero: {
    eyebrow: string;
    headline: string;
    highlightWord: string;
    intro: string;
    primaryCta: ActionLink;
  };
  institute: InstituteIntroContent & {
    focusAreas: {
      title: string;
      description: string;
    }[];
    pendingStatementNote: string;
  };
  educationAndIndustry: {
    eyebrow: string;
    headline: string;
    highlightWord: string;
    paragraphs: string[];
    pillars: {
      label: string;
      detail: string;
    }[];
    media: MediaAsset;
  };
  ecosystem: EcosystemContent;
  faculty: FacultySpotlightContent;
  contactCta: {
    eyebrow: string;
    headline: string;
    intro: string;
    primaryCta: ActionLink;
    secondaryCta: ActionLink;
  };
}

export interface CampusContactContent {
  eyebrow: string;
  headline: string;
  intro: string;
  campusAddress: string;
  cityRegion: string;
  postalCode: string;
  phones: {
    display: string;
    telHref: string;
    whatsappHref: string;
    label: string;
  }[];
  primaryCta: ActionLink;
  secondaryCta: ActionLink;
}

export interface ContactPageContent {
  hero: {
    eyebrow: string;
    headline: string;
    highlightWord: string;
    intro: string;
  };
  formSection: {
    eyebrow: string;
    headline: string;
    intro: string;
    whatsappNotice: string;
  };
  directContact: CampusContactContent;
  campusLocation: {
    eyebrow: string;
    headline: string;
    address: string;
    postalCode: string;
    mapsSearchUrl: string;
    mapsLabel: string;
    visitNote: string;
  };
  closingCta: {
    eyebrow: string;
    headline: string;
    intro: string;
    primaryCta: ActionLink;
    secondaryCta: ActionLink;
  };
}

export interface SiteNavigationItem {
  label: string;
  href: string;
}

export interface SiteConfig {
  brandName: string;
  instituteName: string;
  academicCenterName: string;
  navigation: SiteNavigationItem[];
  headerCta: ActionLink;
  whatsappPrimaryHref: string;
  whatsappDisplayNumber: string;
  secondaryPhoneDisplay: string;
  address: string;
  regulatoryDisclaimer: string;
}

export interface HomePageContent {
  hero: HeroContent;
  introduction: InstituteIntroContent;
  courses: FeaturedCoursesContent;
  ecosystem: EcosystemContent;
  faculty: FacultySpotlightContent;
  contact: CampusContactContent;
}
