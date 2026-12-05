import { Suspense } from "react";
import { GraduationCap } from "lucide-react";
import { connectToDatabase, isDatabaseConfigured } from "@/lib/db/connection";
import { CourseModel } from "@/models/Course";
import { CourseBatchModel } from "@/models/CourseBatch";
import { ApplicationModel } from "@/models/Application";
import { coursesPageContent } from "@/content/courses";
import { RevealWords } from "@/components/motion/RevealWords";
import {
  ApplicationForm,
  type PublicApplyBatch,
  type PublicApplyCourse,
} from "@/components/website/ApplicationForm";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildPageJsonLd, publicPageMetadata } from "@/lib/seo/site";

const applyDescription =
  "Submit a formal student application for Eco-Tourism, OTA Management for Hoteliers, or Hospitality English Pathway at Insider Sri Lanka.";

export const metadata = publicPageMetadata({
  title: "Apply Online",
  description: applyDescription,
  path: "/apply",
});

async function ApplyFormLoader({
  searchParams,
}: {
  searchParams: Promise<{ course?: string }>;
}) {
  const { course: courseSlug } = await searchParams;
  const dbConfigured = isDatabaseConfigured();

  let courses: PublicApplyCourse[] = [];
  let batches: PublicApplyBatch[] = [];

  if (dbConfigured) {
    try {
      await connectToDatabase();
      const now = new Date();
      const [courseRows, batchRows] = await Promise.all([
        CourseModel.find({ publicationStatus: "PUBLISHED" })
          .sort({ displayOrder: 1, createdAt: 1 })
          .select({
            _id: 1,
            slug: 1,
            title: 1,
            academicDivision: 1,
            duration: 1,
            schedule: 1,
            feeLabel: 1,
          })
          .lean(),
        CourseBatchModel.find({
          status: { $in: ["UPCOMING", "OPEN"] },
          applicationsOpen: true,
        })
          .sort({ startDate: 1 })
          .select({
            _id: 1,
            courseId: 1,
            batchName: 1,
            batchReference: 1,
            schedule: 1,
            deliveryMode: 1,
            startDate: 1,
            applicationOpenDate: 1,
            applicationCloseDate: 1,
            capacity: 1,
            reservedSeats: 1,
            status: 1,
          })
          .lean(),
      ]);

      courses = courseRows.map((c) => ({
        id: c._id.toString(),
        slug: c.slug,
        title: c.title,
        academicDivision: c.academicDivision,
        duration: c.duration,
        schedule: c.schedule,
        feeLabel: c.feeLabel,
      }));

      const eligibleBatches: PublicApplyBatch[] = [];
      for (const b of batchRows) {
        if (b.applicationOpenDate && now < new Date(b.applicationOpenDate)) {
          continue;
        }
        if (b.applicationCloseDate && now > new Date(b.applicationCloseDate)) {
          continue;
        }
        let remainingSeats: number | null = null;
        if (b.capacity !== null && b.capacity > 0) {
          const approvedCount = await ApplicationModel.countDocuments({
            batchId: b._id,
            status: "APPROVED",
          });
          const takenSeats = Math.max(b.reservedSeats ?? 0, approvedCount);
          if (takenSeats >= b.capacity) {
            continue;
          }
          remainingSeats = b.capacity - takenSeats;
        }
        eligibleBatches.push({
          id: b._id.toString(),
          courseId: b.courseId.toString(),
          batchName: b.batchName,
          batchReference: b.batchReference,
          schedule: b.schedule,
          deliveryMode: b.deliveryMode,
          startDate: b.startDate ? b.startDate.toISOString() : null,
          status: b.status,
          remainingSeats,
        });
      }
      batches = eligibleBatches;
    } catch {
      courses = [];
      batches = [];
    }
  }

  if (courses.length === 0) {
    courses = coursesPageContent.programs.map((p) => ({
      id: p.id,
      slug: p.slug,
      title: p.title,
      academicDivision: p.category,
      duration: p.duration,
      schedule: p.schedule,
      feeLabel: p.feeLabel,
    }));
  }

  return (
    <ApplicationForm
      courses={courses}
      batches={batches}
      dbConfigured={dbConfigured}
      initialCourseSlug={courseSlug}
    />
  );
}

export default function ApplyPage({
  searchParams,
}: {
  searchParams: Promise<{ course?: string }>;
}) {
  return (
    <>
      <JsonLd
        data={buildPageJsonLd({
          path: "/apply",
          title: "Apply Online",
          description: applyDescription,
        })}
      />
      <section className="relative z-10 px-5 pt-12 pb-10 sm:px-8 lg:px-12 lg:pt-16">
        <div className="max-w-3xl">
          <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-3.5 py-1.5 text-xs font-medium text-ivory/92">
            <GraduationCap className="h-3.5 w-3.5 text-gold" />
            <span>Student Admissions · Bandarawela &amp; Online</span>
          </span>

          <h1 className="font-geist text-[2.15rem] font-medium leading-[1.12] tracking-tighter text-ivory sm:text-5xl lg:text-[3.25rem]">
            <RevealWords
              text="Submit Your Formal Student Application"
              highlight="Application"
              highlightClassName="text-gold-champagne"
              immediate
              delay={0.12}
            />
          </h1>

          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ivory/74 sm:text-[15px]">
            Select your programme and preferred intake below. Every application
            is reviewed manually by our Admissions Desk before seat
            confirmation.
          </p>
        </div>
      </section>

      <section className="relative z-10 border-t border-white/10 px-5 py-12 sm:px-8 lg:px-12 lg:py-16">
        <Suspense
          fallback={
            <div className="glass-panel rounded-3xl p-8 text-sm text-ivory/70">
              Loading programmes &amp; available intakes...
            </div>
          }
        >
          <ApplyFormLoader searchParams={searchParams} />
        </Suspense>
      </section>
    </>
  );
}
