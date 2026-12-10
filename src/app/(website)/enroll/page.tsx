import Link from "next/link";
import { Suspense } from "react";
import {
  ArrowUpRight,
  Banknote,
  BookOpen,
  Clock,
  GraduationCap,
} from "lucide-react";
import { enrollPageContent } from "@/content/enroll";
import { getCoursesPageContent } from "@/features/cms/repository";
import { listPublishedCoursesForPublicForms } from "@/features/courses/public-forms";
import { getCloudinaryStatus } from "@/lib/cloudinary/config";
import { isDatabaseConfigured } from "@/lib/db/connection";
import { RevealWords } from "@/components/motion/RevealWords";
import { EnrollmentInquiryForm } from "@/components/website/EnrollmentInquiryForm";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildPageJsonLd, publicPageMetadata } from "@/lib/seo/site";

const enrollDescription =
  "Browse Insider Sri Lanka programmes, review course details, and submit an enrollment inquiry with your payment slip through the Enrolment Desk.";

export const metadata = publicPageMetadata({
  title: "Enrolment Desk",
  description: enrollDescription,
  path: "/enroll",
});

async function EnrollmentFormSection({
  searchParams,
}: {
  searchParams: Promise<{ course?: string }>;
}) {
  const { course: courseSlug } = await searchParams;
  const [courses, cloudinaryStatus] = await Promise.all([
    listPublishedCoursesForPublicForms(),
    Promise.resolve(getCloudinaryStatus()),
  ]);

  return (
    <EnrollmentInquiryForm
      courses={courses}
      dbConfigured={isDatabaseConfigured()}
      cloudinaryConfigured={cloudinaryStatus.configured}
      initialCourseSlug={courseSlug}
      whatsappNotice={enrollPageContent.formSection.whatsappNotice}
    />
  );
}

export default function EnrollPage({
  searchParams,
}: {
  searchParams: Promise<{ course?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-[50vh]" aria-busy="true" aria-live="polite" />
      }
    >
      <EnrollPageContent searchParams={searchParams} />
    </Suspense>
  );
}

async function EnrollPageContent({
  searchParams,
}: {
  searchParams: Promise<{ course?: string }>;
}) {
  const content = enrollPageContent;
  const coursesContent = await getCoursesPageContent();
  const dbCourses = await listPublishedCoursesForPublicForms();

  const displayPrograms = coursesContent.programs.map((program) => {
    const dbMatch = dbCourses.find((c) => c.slug === program.slug);
    return {
      ...program,
      mongoId: dbMatch?.id ?? null,
      summary: dbMatch?.summary || program.summary,
      feeLabel: dbMatch?.feeLabel || program.feeLabel,
      duration: dbMatch?.duration || program.duration,
    };
  });

  return (
    <>
      <JsonLd
        data={buildPageJsonLd({
          path: "/enroll",
          title: "Enrolment Desk",
          description: enrollDescription,
          pageType: "WebPage",
        })}
      />

      <section className="relative z-10 px-5 pt-12 pb-12 sm:px-8 lg:px-12 lg:pt-16">
        <div className="max-w-3xl">
          <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-3.5 py-1.5 text-xs font-medium text-ivory/92">
            <GraduationCap className="h-3.5 w-3.5 text-gold" />
            <span>{content.hero.eyebrow}</span>
          </span>
          <h1 className="font-geist text-[2.15rem] font-medium leading-[1.12] tracking-tighter text-ivory sm:text-5xl lg:text-[3.25rem]">
            <RevealWords
              text={content.hero.headline}
              highlight={content.hero.highlightWord}
              highlightClassName="text-gold-champagne"
              immediate
              delay={0.15}
            />
          </h1>
          <p className="mt-5 max-w-xl text-sm leading-relaxed text-ivory/74 sm:text-[15px]">
            {content.hero.intro}
          </p>
        </div>
      </section>

      <section className="relative z-10 border-t border-white/10 px-5 py-14 sm:px-8 lg:px-12 lg:py-16">
        <div className="mb-8 max-w-2xl">
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-gold-champagne">
            {content.coursesSection.eyebrow}
          </p>
          <h2 className="mt-2 font-geist text-3xl text-ivory sm:text-4xl">
            {content.coursesSection.headline}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-ivory/72">
            {content.coursesSection.intro}
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {displayPrograms.map((program) => (
            <article
              key={program.slug}
              className="glass-panel flex h-full flex-col rounded-2xl p-6 transition-colors hover:bg-white/[0.11]"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-gold-champagne">
                    {program.category}
                  </p>
                  <h3 className="mt-1 font-geist text-xl text-ivory">
                    {program.title}
                  </h3>
                </div>
                <BookOpen className="h-5 w-5 shrink-0 text-gold/80" />
              </div>
              <p className="mt-3 text-sm leading-relaxed text-ivory/72">
                {program.summary}
              </p>
              <p className="mt-4 flex flex-wrap gap-3 text-xs text-ivory/68">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/12 px-2.5 py-1">
                  <Clock className="h-3.5 w-3.5 text-gold" />
                  {program.duration}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/12 px-2.5 py-1">
                  <Banknote className="h-3.5 w-3.5 text-gold" />
                  {program.feeLabel}
                </span>
              </p>
              <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
                <Link
                  href={`/courses#${program.id}`}
                  className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-4 py-2.5 text-xs font-medium text-ivory hover:bg-white/10 sm:flex-none"
                >
                  <span>View course details</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href={`/enroll?course=${encodeURIComponent(program.slug)}#enquiry`}
                  className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-full bg-gold px-4 py-2.5 text-xs font-medium text-forest-night hover:bg-gold-champagne sm:flex-none"
                >
                  <span>Enquiry</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section
        id="enquiry"
        className="relative z-10 scroll-mt-28 border-t border-white/10 px-5 py-14 sm:px-8 lg:px-12 lg:py-20"
      >
        <div className="mx-auto max-w-3xl space-y-6">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-gold-champagne">
              {content.formSection.eyebrow}
            </p>
            <h2 className="mt-2 font-geist text-3xl text-ivory sm:text-4xl">
              {content.formSection.headline}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ivory/72">
              {content.formSection.intro}
            </p>
          </div>
          <Suspense
            fallback={
              <div className="glass-panel rounded-2xl p-8 text-sm text-ivory/70">
                Loading enrollment form…
              </div>
            }
          >
            <EnrollmentFormSection searchParams={searchParams} />
          </Suspense>
        </div>
      </section>

      <section className="relative z-10 px-5 py-14 sm:px-8 lg:px-12 lg:py-20">
        <div className="glass-panel rounded-[28px] p-8 text-center sm:p-12">
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-gold-champagne">
            {content.closingCta.eyebrow}
          </p>
          <h2 className="mx-auto mt-3 max-w-2xl font-geist text-3xl text-ivory sm:text-4xl">
            {content.closingCta.headline}
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-ivory/75">
            {content.closingCta.intro}
          </p>
          <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <Link
              href={content.closingCta.primaryCta.href}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-gold px-6 py-3 text-sm font-medium text-forest-night hover:bg-gold-champagne"
            >
              <span>{content.closingCta.primaryCta.label}</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link
              href={content.closingCta.secondaryCta.href}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-ivory/22 bg-white/5 px-6 py-3 text-sm font-medium text-ivory/90 hover:bg-white/10"
            >
              <span>{content.closingCta.secondaryCta.label}</span>
              <ArrowUpRight className="h-4 w-4 text-gold" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}