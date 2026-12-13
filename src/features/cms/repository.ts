import { homePageContent } from "@/content/home";
import { coursesPageContent } from "@/content/courses";
import { aboutPageContent } from "@/content/about";
import { contactPageContent } from "@/content/contact";
import { buildWhatsAppUrl, siteConfig } from "@/content/site";
import { toWaMeDigits } from "@/lib/admissions/whatsapp";
import { asLocalWebp } from "@/lib/media/local-webp";
import { connectToDatabase, isDatabaseConfigured } from "@/lib/db/connection";
import { SitePageModel } from "@/models/SitePage";
import { SiteSettingModel } from "@/models/SiteSetting";
import { listPublishedCourses } from "@/features/courses/repository";
import { listPublishedFaculty } from "@/features/faculty/repository";
import type {
  AboutPageContent,
  ContactPageContent,
  CourseLevel,
  CourseProgram,
  CoursesPageContent,
  CurriculumModule,
  DetailedCourseProgram,
  FacultyMember,
  HomePageContent,
  SiteConfig,
} from "@/types/cms";

async function readPublishedPage<T>(slug: string, fallback: T): Promise<T> {
  if (!isDatabaseConfigured()) {
    return fallback;
  }
  try {
    await connectToDatabase();
    const doc = await SitePageModel.findOne({
      slug,
      status: "PUBLISHED",
    }).lean();
    if (doc?.published && typeof doc.published === "object") {
      return { ...fallback, ...(doc.published as Partial<T>) };
    }
  } catch {
    // Graceful fallback to typed seed content when DB is unreachable
  }
  return fallback;
}

function mapSnapshotToCourseProgram(
  snap: Record<string, unknown>,
  index: number,
  seedPrograms: DetailedCourseProgram[]
): DetailedCourseProgram {
  const slug = String(snap.slug ?? "");
  const seedMatch = seedPrograms.find((p) => p.slug === slug);
  const numStr = String(index + 1).padStart(2, "0");

  const rawModules = Array.isArray(snap.modules)
    ? (snap.modules as Array<Record<string, unknown>>)
    : [];
  const curriculum: CurriculumModule[] =
    rawModules.length > 0
      ? rawModules.map((m, idx) => ({
          number: String(m.number ?? String(idx + 1).padStart(2, "0")),
          title: String(m.title ?? ""),
          summary: String(m.summary ?? ""),
          topics: Array.isArray(m.topics)
            ? m.topics.map((t) => String(t))
            : undefined,
        }))
      : seedMatch?.curriculum ?? [];

  const rawLevels = Array.isArray(snap.levels)
    ? (snap.levels as Array<Record<string, unknown>>)
    : [];
  const levels: CourseLevel[] | undefined =
    rawLevels.length > 0
      ? rawLevels.map((l) => ({
          levelCode: String(l.levelCode ?? ""),
          title: String(l.title ?? ""),
          duration: String(l.duration ?? ""),
          liveHours: l.liveHours ? String(l.liveHours) : undefined,
          practicalCamp: String(l.practicalCamp ?? ""),
          feeLabel: String(l.feeLabel ?? ""),
          summary: String(l.summary ?? ""),
        }))
      : seedMatch?.levels;

  const rawOutcomes = Array.isArray(snap.outcomes)
    ? snap.outcomes.map((o) => String(o))
    : seedMatch?.outcomes ?? [];

  const imageUrl = asLocalWebp(
    typeof snap.imageUrl === "string" && snap.imageUrl.trim().length > 0
      ? snap.imageUrl
      : seedMatch?.media.src ?? "/images1/IMG_20251011_163119.webp"
  );

  return {
    id: String(snap.id ?? slug ?? `course-${index + 1}`),
    number: seedMatch?.number ?? numStr,
    slug,
    title: String(snap.title ?? seedMatch?.title ?? ""),
    category: String(
      snap.category ?? snap.academicDivision ?? seedMatch?.category ?? ""
    ),
    duration: String(snap.duration ?? seedMatch?.duration ?? ""),
    feeLabel: String(snap.feeLabel ?? seedMatch?.feeLabel ?? ""),
    summary: String(snap.summary ?? seedMatch?.summary ?? ""),
    outcomes: rawOutcomes,
    media: {
      src: imageUrl,
      alt: String(
        snap.title ?? seedMatch?.media.alt ?? "Insider Sri Lanka Programme"
      ),
      width: seedMatch?.media.width ?? 1600,
      height: seedMatch?.media.height ?? 1000,
    },
    ctaLabel: seedMatch?.ctaLabel ?? "Enquire via WhatsApp",
    ctaHref: seedMatch?.ctaHref ?? siteConfig.whatsappPrimaryHref,
    schedule: String(snap.schedule ?? seedMatch?.schedule ?? ""),
    lectureHours:
      typeof snap.lectureHours === "string" && snap.lectureHours
        ? snap.lectureHours
        : seedMatch?.lectureHours,
    deliveryFormat: String(
      snap.deliveryFormat ?? snap.deliveryMode ?? seedMatch?.deliveryFormat ?? ""
    ),
    targetAudience:
      typeof snap.targetAudience === "string" && snap.targetAudience
        ? snap.targetAudience
        : seedMatch?.targetAudience,
    facultyNames: seedMatch?.facultyNames,
    curriculum,
    levels,
    intakeNote: String(
      snap.intakeNote ??
        seedMatch?.intakeNote ??
        "Contact our Enrolment Desk on WhatsApp for verified intake dates."
    ),
  };
}

function withSeedFacultyNotInCms(
  published: FacultyMember[],
  seed: FacultyMember[]
): FacultyMember[] {
  const publishedNames = new Set(
    published.map((member) => member.name.trim().toLowerCase())
  );
  const missing = seed.filter(
    (member) => !publishedNames.has(member.name.trim().toLowerCase())
  );
  return [...published, ...missing];
}

function mapSnapshotToFacultyMember(
  snap: Record<string, unknown>,
  index: number,
  seedMembers: FacultyMember[]
): FacultyMember {
  const name = String(snap.name ?? "");
  const seedMatch = seedMembers.find(
    (m) => m.name.toLowerCase() === name.toLowerCase()
  );
  const words = name.replace(/^(Mr\.|Ms\.|Dr\.|Prof\.)\s+/i, "").split(/\s+/);
  const monogram =
    seedMatch?.monogram ??
    words
      .slice(0, 2)
      .map((w) => w.charAt(0).toUpperCase())
      .join("");

  return {
    id: String(snap.id ?? `faculty-${index + 1}`),
    name,
    monogram: monogram || "IS",
    roleLabel: String(
      snap.academicTitle ?? snap.professionalTitle ?? seedMatch?.roleLabel ?? ""
    ),
    focusArea: String(snap.specialization ?? seedMatch?.focusArea ?? ""),
    portraitUrl: asLocalWebp(
      typeof snap.portraitUrl === "string" && snap.portraitUrl.trim().length > 0
        ? snap.portraitUrl
        : seedMatch?.portraitUrl ?? ""
    ) || null,
    bioNote: String(
      snap.shortBio || snap.biography || seedMatch?.bioNote || ""
    ),
    profileKind:
      snap.profileKind === "leadership" || snap.profileKind === "academic"
        ? snap.profileKind
        : seedMatch?.profileKind,
    portraitCrop:
      snap.portraitCrop &&
      typeof snap.portraitCrop === "object" &&
      !Array.isArray(snap.portraitCrop)
        ? {
            objectPosition:
              typeof (snap.portraitCrop as { objectPosition?: unknown })
                .objectPosition === "string"
                ? (snap.portraitCrop as { objectPosition: string })
                    .objectPosition
                : undefined,
            scale:
              typeof (snap.portraitCrop as { scale?: unknown }).scale ===
              "number"
                ? (snap.portraitCrop as { scale: number }).scale
                : undefined,
          }
        : seedMatch?.portraitCrop,
  };
}

/**
 * CMS Content Repository
 *
 * Reads PUBLISHED MongoDB documents when configured and falls back cleanly
 * to typed seed content when unconfigured or during static builds.
 * Academic Course & Faculty collections overlay published records onto
 * Home, Courses, and About page payloads when available.
 */
export async function getHomePageContent(): Promise<HomePageContent> {
  const base = await readPublishedPage("home", homePageContent);
  const [publishedCourses, publishedFaculty] = await Promise.all([
    listPublishedCourses(),
    listPublishedFaculty(),
  ]);

  let next = base;

  if (publishedCourses.length > 0) {
    const mappedCourses: CourseProgram[] = publishedCourses.map((snap, idx) =>
      mapSnapshotToCourseProgram(snap, idx, coursesPageContent.programs)
    );
    next = {
      ...next,
      courses: {
        ...next.courses,
        programs: mappedCourses,
      },
    };
  }

  if (publishedFaculty.length > 0) {
    const mappedFaculty = withSeedFacultyNotInCms(
      publishedFaculty.map((snap, idx) =>
        mapSnapshotToFacultyMember(snap, idx, homePageContent.faculty.members)
      ),
      homePageContent.faculty.members
    );
    next = {
      ...next,
      faculty: {
        ...next.faculty,
        members: mappedFaculty,
      },
    };
  }

  return next;
}

export async function getCoursesPageContent(): Promise<CoursesPageContent> {
  const base = await readPublishedPage("courses", coursesPageContent);
  const publishedCourses = await listPublishedCourses();

  if (publishedCourses.length > 0) {
    return {
      ...base,
      programs: publishedCourses.map((snap, idx) =>
        mapSnapshotToCourseProgram(snap, idx, coursesPageContent.programs)
      ),
    };
  }

  return base;
}

export async function getAboutPageContent(): Promise<AboutPageContent> {
  const base = await readPublishedPage("about", aboutPageContent);
  const publishedFaculty = await listPublishedFaculty();

  if (publishedFaculty.length > 0) {
    return {
      ...base,
      faculty: {
        ...base.faculty,
        members: withSeedFacultyNotInCms(
          publishedFaculty.map((snap, idx) =>
            mapSnapshotToFacultyMember(
              snap,
              idx,
              homePageContent.faculty.members
            )
          ),
          homePageContent.faculty.members
        ),
      },
    };
  }

  return base;
}

export async function getContactPageContent(): Promise<ContactPageContent> {
  return readPublishedPage("contact", contactPageContent);
}

export async function getSiteConfig(): Promise<SiteConfig> {
  if (!isDatabaseConfigured()) {
    return siteConfig;
  }
  try {
    await connectToDatabase();
    const doc = await SiteSettingModel.findOne({ key: "primary" }).lean();
    if (doc) {
      return {
        ...siteConfig,
        brandName: doc.brandName || siteConfig.brandName,
        instituteName: doc.instituteName || siteConfig.instituteName,
        academicCenterName:
          doc.academicCenterName || siteConfig.academicCenterName,
        whatsappDisplayNumber:
          doc.whatsappPrimary || siteConfig.whatsappDisplayNumber,
        whatsappPrimaryHref: buildWhatsAppUrl(
          "Hello Insider Sri Lanka Hotel Management Institute, I would like to enquire about your upcoming courses.",
          toWaMeDigits(doc.whatsappPrimary || siteConfig.whatsappDisplayNumber)
        ),
        secondaryPhoneDisplay:
          doc.whatsappSecondary || siteConfig.secondaryPhoneDisplay,
        address: doc.address || siteConfig.address,
        regulatoryDisclaimer:
          doc.regulatoryFooter || siteConfig.regulatoryDisclaimer,
      };
    }
  } catch {
    // Graceful fallback
  }
  return siteConfig;
}
