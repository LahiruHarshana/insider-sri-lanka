import mongoose from "mongoose";
import { connectToDatabase } from "../src/lib/db/connection";
import { loadLocalEnv } from "./load-env";
import {
  assertWritableDatabaseTarget,
  resolveDatabaseName,
} from "../src/lib/db/target";
import { siteConfig } from "../src/content/site";
import { homePageContent } from "../src/content/home";
import { coursesPageContent } from "../src/content/courses";
import { aboutPageContent } from "../src/content/about";
import { contactPageContent } from "../src/content/contact";
import { SiteSettingModel } from "../src/models/SiteSetting";
import { CourseModel, type FeeDisplayMode } from "../src/models/Course";
import { FacultyModel } from "../src/models/Faculty";
import { HotelModel } from "../src/models/Hotel";
import { managedHotelSeeds } from "../src/content/hotel-seeds";
import { SitePageModel } from "../src/models/SitePage";
import type { DetailedCourseProgram } from "../src/types/cms";

const ALLOWED_ENVS = ["development", "preview", "production"] as const;

function getExplicitEnv(): (typeof ALLOWED_ENVS)[number] | null {
  const arg = process.argv.find((a) => a.startsWith("--env="));
  const val = arg ? arg.split("=")[1]?.trim() : process.env.APP_ENV?.trim();
  if (!val || !ALLOWED_ENVS.includes(val as (typeof ALLOWED_ENVS)[number])) {
    return null;
  }
  return val as (typeof ALLOWED_ENVS)[number];
}

function isDryRun(): boolean {
  return process.argv.includes("--dry-run");
}

function deriveCourseFee(course: DetailedCourseProgram): {
  feeDisplayMode: FeeDisplayMode;
  feeAmountLkr: number | null;
  feeLabel: string;
} {
  const match = course.feeLabel.match(/Rs\.?\s*([\d,]+)/i);
  if (match && match[1]) {
    const parsed = Number(match[1].replace(/,/g, ""));
    if (Number.isFinite(parsed) && parsed > 0) {
      return {
        feeDisplayMode: "FIXED_PRICE",
        feeAmountLkr: parsed,
        feeLabel: course.feeLabel,
      };
    }
  }
  return {
    feeDisplayMode: "ENQUIRE_FOR_FEE",
    feeAmountLkr: null,
    feeLabel: course.feeLabel,
  };
}

async function main() {
  loadLocalEnv();
  const dryRun = isDryRun();
  const targetEnv = getExplicitEnv() ?? (dryRun ? "dry-run" : null);

  if (!targetEnv) {
    console.error(
      "Refusing to seed: specify --env=development|preview|production (or pass --dry-run)"
    );
    process.exit(1);
  }

  const facultySeeds = homePageContent.faculty.members.map((member, i) => {
    const profileKind = member.profileKind ?? "academic";
    return {
      name: member.name,
      professionalTitle: member.roleLabel,
      academicTitle: member.roleLabel,
      shortBio: member.bioNote,
      biography: member.bioNote,
      specialization: member.focusArea,
      specializations: [member.focusArea],
      qualifications: [],
      imageAssetId: null,
      portraitUrl: member.portraitUrl ?? "",
      assignedCourses: [],
      displayOrder: i + 1,
      profileKind,
      publicationStatus: "PUBLISHED" as const,
      revision: 1,
      publishedAt: new Date(),
    };
  });

  const courseSeeds = coursesPageContent.programs.map((course, i) => {
    const fee = deriveCourseFee(course);
    const hasLevels = Array.isArray(course.levels) && course.levels.length > 0;
    return {
      title: course.title,
      slug: course.slug,
      subtitle: course.category,
      summary: course.summary,
      description: course.summary,
      academicDivision: course.category,
      category: course.category,
      duration: course.duration,
      schedule: course.schedule,
      lectureHours: course.lectureHours ?? "",
      deliveryMode: course.deliveryFormat,
      timezone: "Asia/Colombo",
      feeDisplayMode: fee.feeDisplayMode,
      feeAmountLkr: fee.feeAmountLkr,
      feeLabel: fee.feeLabel,
      outcomes: course.outcomes,
      targetAudience: course.targetAudience ?? "",
      intakeNote: course.intakeNote,
      curriculumType: hasLevels
        ? ("TIERED_LEVELS" as const)
        : ("MODULES" as const),
      modules: course.curriculum.map((m) => ({
        number: m.number,
        title: m.title,
        summary: m.summary,
        topics: m.topics ?? [],
      })),
      levels: (course.levels ?? []).map((lvl) => ({
        levelCode: lvl.levelCode,
        title: lvl.title,
        duration: lvl.duration,
        liveHours: lvl.liveHours ?? "",
        practicalCamp: lvl.practicalCamp,
        feeLabel: lvl.feeLabel,
        summary: lvl.summary,
      })),
      imageAssetId: null,
      imageUrl: course.media.src,
      featured: true,
      displayOrder: i + 1,
      publicationStatus: "PUBLISHED" as const,
      revision: 1,
      publishedAt: new Date(),
      seo: {
        title: `${course.title} | ${siteConfig.instituteName}`,
        description: course.summary,
        ogImage: course.media.src,
      },
    };
  });

  if (dryRun) {
    console.log("=== INSIDER SRI LANKA SEED DRY-RUN ===");
    console.log(`Target Mode: ${targetEnv}`);
    console.log("No database connection opened.");
    console.log("Would upsert ($setOnInsert only) SiteSetting: primary");
    console.log(
      `Would upsert ($setOnInsert only) ${facultySeeds.length} Faculty records:`,
      facultySeeds.map((f) => f.name)
    );
    console.log(
      `Would upsert ($setOnInsert only) ${courseSeeds.length} Course records:`,
      courseSeeds.map((c) => ({
        slug: c.slug,
        curriculumType: c.curriculumType,
        modules: c.modules.length,
        levels: c.levels.length,
        feeDisplayMode: c.feeDisplayMode,
        feeAmountLkr: c.feeAmountLkr,
      }))
    );
    console.log(
      `Would upsert ($setOnInsert only) ${managedHotelSeeds.length} Hotel records:`,
      managedHotelSeeds.map((h) => h.slug)
    );
    console.log(
      "Would upsert ($setOnInsert only) 4 SitePage records: home, courses, about, contact"
    );
    return;
  }

  if (!process.env.MONGODB_URI) {
    console.error("Refusing to seed: MONGODB_URI is not configured.");
    process.exit(1);
  }

  if (targetEnv === "dry-run") {
    throw new Error("Refusing to seed without an explicit environment.");
  }

  const declaredName = resolveDatabaseName(process.env.MONGODB_URI);
  assertWritableDatabaseTarget({
    targetEnv,
    databaseName: declaredName,
    confirmProduction: process.argv.includes("--confirm-production"),
  });

  await connectToDatabase();
  const connectedName = resolveDatabaseName(
    process.env.MONGODB_URI,
    mongoose.connection.db?.databaseName
  );
  if (declaredName && connectedName && declaredName !== connectedName) {
    throw new Error(
      "Connected database name does not match the database named in MONGODB_URI. Refusing to seed."
    );
  }

  // 1. Site Settings (idempotent insert-only on primary key)
  await SiteSettingModel.updateOne(
    { key: "primary" },
    {
      $setOnInsert: {
        key: "primary",
        brandName: siteConfig.brandName,
        instituteName: siteConfig.instituteName,
        academicCenterName: siteConfig.academicCenterName,
        phones: [
          siteConfig.whatsappDisplayNumber,
          siteConfig.secondaryPhoneDisplay,
        ],
        whatsappPrimary: siteConfig.whatsappDisplayNumber,
        whatsappSecondary: siteConfig.secondaryPhoneDisplay,
        address: siteConfig.address,
        socialLinks: [],
        branding: {
          forestColor: "#140D24",
          goldColor: "#D8C39E",
          ivoryColor: "#F8F7F4",
        },
        seoDefaults: {
          title:
            "Insider Sri Lanka Hotel Management Institute | Hospitality & Tourism Education",
          description:
            "Building Sri Lanka's next generation of hospitality and tourism leaders from Bandarawela.",
        },
        regulatoryFooter: siteConfig.regulatoryDisclaimer,
      },
    },
    { upsert: true }
  );

  // 2. Faculty (sync verified public roster by name)
  for (const faculty of facultySeeds) {
    const publishedSnapshot = {
      name: faculty.name,
      professionalTitle: faculty.professionalTitle,
      academicTitle: faculty.academicTitle,
      shortBio: faculty.shortBio,
      biography: faculty.biography,
      specialization: faculty.specialization,
      specializations: faculty.specializations,
      qualifications: faculty.qualifications,
      portraitUrl: faculty.portraitUrl,
      displayOrder: faculty.displayOrder,
      profileKind: faculty.profileKind,
      portraitCrop:
        homePageContent.faculty.members.find((m) => m.name === faculty.name)
          ?.portraitCrop ?? undefined,
    };

    await FacultyModel.updateOne(
      { name: faculty.name },
      {
        $set: {
          professionalTitle: faculty.professionalTitle,
          academicTitle: faculty.academicTitle,
          shortBio: faculty.shortBio,
          biography: faculty.biography,
          specialization: faculty.specialization,
          specializations: faculty.specializations,
          qualifications: faculty.qualifications,
          portraitUrl: faculty.portraitUrl,
          displayOrder: faculty.displayOrder,
          publicationStatus: faculty.publicationStatus,
          publishedAt: faculty.publishedAt,
          publishedSnapshot,
        },
        $setOnInsert: {
          name: faculty.name,
          imageAssetId: faculty.imageAssetId,
          assignedCourses: faculty.assignedCourses,
          revision: faculty.revision,
        },
      },
      { upsert: true }
    );
  }

  // 3. Courses (idempotent insert-only by slug)
  for (const course of courseSeeds) {
    await CourseModel.updateOne(
      { slug: course.slug },
      {
        $setOnInsert: {
          ...course,
          publishedSnapshot: {
            title: course.title,
            slug: course.slug,
            subtitle: course.subtitle,
            summary: course.summary,
            description: course.description,
            academicDivision: course.academicDivision,
            category: course.category,
            duration: course.duration,
            schedule: course.schedule,
            lectureHours: course.lectureHours,
            deliveryMode: course.deliveryMode,
            timezone: course.timezone,
            feeDisplayMode: course.feeDisplayMode,
            feeAmountLkr: course.feeAmountLkr,
            feeLabel: course.feeLabel,
            outcomes: course.outcomes,
            targetAudience: course.targetAudience,
            intakeNote: course.intakeNote,
            curriculumType: course.curriculumType,
            modules: course.modules,
            levels: course.levels,
            imageUrl: course.imageUrl,
            featured: course.featured,
            displayOrder: course.displayOrder,
            seo: course.seo,
          },
        },
      },
      { upsert: true }
    );
  }

  const ecoTourismSchedule = courseSeeds.find(
    (course) => course.slug === "professional-foundation-in-eco-tourism"
  )?.schedule;
  if (ecoTourismSchedule) {
    await CourseModel.updateOne(
      { slug: "professional-foundation-in-eco-tourism" },
      {
        $set: {
          schedule: ecoTourismSchedule,
          "publishedSnapshot.schedule": ecoTourismSchedule,
        },
      }
    );
  }

  // 4. Hotels (idempotent insert-only by slug)
  for (const seed of managedHotelSeeds) {
    const baseDoc = {
      ...seed,
      cardImageUrl: seed.cardImageUrl || seed.heroImageUrl,
      publicationStatus: "PUBLISHED" as const,
      revision: 1,
      publishedAt: new Date(),
      publishedSnapshot: null as Record<string, unknown> | null,
    };
    await HotelModel.updateOne(
      { slug: seed.slug },
      { $setOnInsert: baseDoc },
      { upsert: true }
    );
    const row = await HotelModel.findOne({ slug: seed.slug });
    if (!row) continue;
  const snapshot = {
      id: row._id.toString(),
      slug: seed.slug,
      name: seed.name,
      propertyType: seed.propertyType,
      shortDescription: seed.shortDescription,
      description: seed.description,
      city: seed.city,
      locationLine: seed.locationLine,
      address: seed.address,
      phone: seed.phone,
      websiteUrl: seed.websiteUrl,
      mapsUrl: seed.mapsUrl,
      ratingLabel: seed.ratingLabel,
      reviewSummary: seed.reviewSummary,
      highlights: [...seed.highlights],
      heroImageUrl: seed.heroImageUrl,
      cardImageUrl: seed.cardImageUrl || seed.heroImageUrl,
      gallery: seed.gallery.map((g) => ({ ...g })),
      featured: seed.featured,
      displayOrder: seed.displayOrder,
    };
    if (!row.publishedSnapshot) {
      row.publishedSnapshot = snapshot;
      row.publicationStatus = "PUBLISHED";
      row.publishedAt = row.publishedAt ?? new Date();
      await row.save();
    }
  }

  // 5. Site Pages (idempotent insert-only by slug)
  const pages = [
    { slug: "home", title: "Home", data: homePageContent },
    { slug: "courses", title: "Courses & Programs", data: coursesPageContent },
    { slug: "about", title: "About & Ecosystem", data: aboutPageContent },
    { slug: "contact", title: "Contact", data: contactPageContent },
  ];

  for (const page of pages) {
    await SitePageModel.updateOne(
      { slug: page.slug },
      {
        $setOnInsert: {
          slug: page.slug,
          title: page.title,
          status: "PUBLISHED",
          draft: page.data,
          published: page.data,
          revision: 1,
          publishedAt: new Date(),
        },
      },
      { upsert: true }
    );
  }

  console.log(`Seed completed idempotently for ${targetEnv}.`);
  await mongoose.disconnect();
}

main().catch(async (err: unknown) => {
  console.error(
    "Seed failed:",
    err instanceof Error ? err.message : "Unknown error"
  );
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
