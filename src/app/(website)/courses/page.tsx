import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  BookOpen,
  Clock,
  Calendar,
  Banknote,
  ArrowUpRight,
  ArrowDown,
  Users,
  Sparkles,
} from "lucide-react";
import { getCoursesPageContent } from "@/features/cms/repository";
import { listPublicBatches } from "@/features/batches/repository";
import { RevealWords } from "@/components/motion/RevealWords";
import { MagneticButton } from "@/components/motion/MagneticButton";
import { TiltCard } from "@/components/motion/TiltCard";
import { CurriculumAccordion } from "@/components/website/CurriculumAccordion";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildCoursesJsonLd, buildPageJsonLd, publicPageMetadata } from "@/lib/seo/site";

const coursesDescription =
  "Explore Professional Foundation in Ecotourism, OTA Management for Hoteliers, Hotel Management for Hoteliers, and HEP - Hospitality English Pathway at Insider Sri Lanka Hotel Management Institute.";

export const metadata = publicPageMetadata({
  title: "Courses & Programs",
  description: coursesDescription,
  path: "/courses",
});

export default function CoursesPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[50vh]" aria-busy="true" aria-live="polite" />
      }
    >
      <CoursesPageContent />
    </Suspense>
  );
}

async function CoursesPageContent() {
  const [content, publicBatches] = await Promise.all([
    getCoursesPageContent(),
    listPublicBatches(),
  ]);

  return (
    <>
      <JsonLd
        data={buildPageJsonLd({
          path: "/courses",
          title: "Courses & Programs",
          description: coursesDescription,
          pageType: "CollectionPage",
        })}
      />
      <JsonLd data={buildCoursesJsonLd()} />
      {/* SECTION 01 — CINEMATIC COURSES HERO */}
      <section className="relative z-10 grid items-center gap-10 px-5 pt-12 pb-16 sm:px-8 lg:min-h-[72vh] lg:grid-cols-12 lg:px-12 lg:pt-16 lg:pb-16">
        <div className="min-w-0 lg:col-span-7 max-w-2xl">
          <span className="mb-6 inline-flex max-w-full items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-3.5 py-1.5 text-xs font-medium text-ivory/92">
            <BookOpen className="h-3.5 w-3.5 shrink-0 text-gold" />
            <span className="break-words">{content.hero.eyebrow}</span>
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

          <p className="mt-6 max-w-xl text-sm leading-relaxed text-ivory/74 sm:text-[15px]">
            {content.hero.intro}
          </p>

          <div className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3.5">
            <MagneticButton strength={0.22} className="w-full sm:w-auto">
              <a
                href={content.hero.primaryCta.href}
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-gold px-5 py-2.5 text-sm font-medium text-forest-night shadow-[0_8px_24px_-6px_rgba(200,162,75,0.45)] transition-all duration-150 hover:scale-[1.03] hover:bg-gold-champagne sm:w-auto"
              >
                <ArrowDown className="h-4 w-4" />
                <span>{content.hero.primaryCta.label}</span>
              </a>
            </MagneticButton>

            <MagneticButton strength={0.2} className="w-full sm:w-auto">
              <a
                href={content.hero.secondaryCta.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-ivory/22 bg-white/5 px-5 py-2.5 text-sm font-medium text-ivory/90 transition-colors hover:bg-white/10 sm:w-auto"
              >
                <span>{content.hero.secondaryCta.label}</span>
                <ArrowUpRight className="h-4 w-4 text-gold" />
              </a>
            </MagneticButton>
          </div>
        </div>

        {/* Right Floating Course Summary Panels */}
        <div className="min-w-0 lg:col-span-5 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-1">
          {content.programs.map((program, idx) => (
            <a
              key={program.id}
              href={`#${program.id}`}
              style={{ animationDelay: `${idx * 0.35}s` }}
              className="glass-panel animate-float-slow group flex flex-col gap-2.5 rounded-2xl p-4 transition-all duration-300 hover:bg-white/[0.12] sm:flex-row sm:items-center sm:justify-between sm:gap-4"
            >
              <div className="min-w-0">
                <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-gold-champagne">
                  Programme {program.number} · {program.duration}
                </p>
                <p className="mt-1 font-geist text-lg leading-snug text-ivory group-hover:text-gold-champagne">
                  {program.title}
                </p>
              </div>
              <span className="self-start shrink-0 rounded-full border border-gold/40 bg-gold/12 px-3 py-1 text-[11px] font-medium text-gold-champagne sm:self-center">
                {program.feeLabel}
              </span>
            </a>
          ))}
        </div>
      </section>

      {/* SECTION 02 — PROGRAM OVERVIEW */}
      <section
        id="program-overview"
        className="relative z-10 border-t border-white/10 px-5 py-16 sm:px-8 lg:px-12 lg:py-20"
      >
        <div className="max-w-2xl">
          <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-gold/35 bg-gold/10 px-3.5 py-1.5 text-xs font-medium text-ivory/90">
            <Sparkles className="h-3.5 w-3.5 text-gold" />
            <span>{content.overview.eyebrow}</span>
          </span>
          <h2 className="font-geist text-3xl font-normal leading-[1.1] tracking-[-0.02em] text-ivory sm:text-4xl">
            <RevealWords text={content.overview.headline} />
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-ivory/70 sm:text-[15px]">
            {content.overview.intro}
          </p>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {content.programs.map((program) => (
            <TiltCard key={program.id} maxTilt={3} className="flex min-w-0">
              <article className="glass-panel flex w-full flex-col justify-between rounded-2xl p-6">
                <div>
                  <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-gold-champagne">
                    {program.category}
                  </p>
                  <h3 className="mt-2 font-geist text-2xl text-ivory">
                    {program.title}
                  </h3>
                  <p className="mt-3 text-xs leading-relaxed text-ivory/70 sm:text-sm">
                    {program.summary}
                  </p>
                </div>

                <div className="mt-6 space-y-2 border-t border-white/10 pt-4 text-xs text-ivory/80">
                  <p className="flex items-center gap-2">
                    <Clock className="h-3.5 w-3.5 text-gold" />
                    <span>{program.duration}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Calendar className="h-3.5 w-3.5 text-gold" />
                    <span>{program.schedule}</span>
                  </p>
                  <p className="flex items-center gap-2 font-medium text-gold-champagne">
                    <Banknote className="h-3.5 w-3.5 text-gold" />
                    <span>{program.feeLabel}</span>
                  </p>
                </div>

                <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
                  <a
                    href={`#${program.id}`}
                    className="inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-full bg-ivory px-4 py-2.5 text-xs font-medium text-forest-night transition-transform hover:scale-[1.03] sm:w-auto"
                  >
                    <span>View Curriculum</span>
                    <ArrowDown className="h-3.5 w-3.5" />
                  </a>
                  <a
                    href={program.ctaHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-full border border-gold/40 px-4 py-2.5 text-xs font-medium text-gold-champagne hover:border-gold hover:text-gold sm:w-auto"
                  >
                    <span>Enquire</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              </article>
            </TiltCard>
          ))}
        </div>
      </section>

      {/* SECTION 03 & 04 — COMPLETE COURSE DETAILS & CURRICULUM ACCORDIONS */}
      <section className="relative z-10 divide-y divide-white/10 border-t border-white/10 px-5 sm:px-8 lg:px-12">
        {content.programs.map((program) => (
          <article
            key={program.id}
            id={program.id}
            className="scroll-mt-24 py-16 lg:py-24"
          >
            <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
              {/* Left: Programme Metadata & Image */}
              <div className="lg:col-span-5 space-y-6">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="font-geist text-4xl text-gold">
                      {program.number}
                    </span>
                    <span className="text-[11px] font-medium uppercase tracking-[0.2em] text-gold-champagne">
                      {program.category}
                    </span>
                  </div>
                  {program.id === "eco-tourism" && (
                    <span className="h-14 w-14 shrink-0 overflow-hidden rounded-full border border-gold/50">
                      <Image
                        src="/images1/eco-managment-cause/Gemini_Generated_Image_819sfh819sfh819s.webp"
                        alt="Professional Foundation in Eco-Tourism Seal"
                        width={56}
                        height={56}
                        className="h-full w-full object-cover"
                      />
                    </span>
                  )}
                </div>

                <h2 className="font-geist text-3xl leading-[1.1] text-ivory sm:text-4xl">
                  {program.title}
                </h2>

                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-white/14 bg-forest-night">
                  <Image
                    src={program.media.src}
                    alt={program.media.alt}
                    fill
                    sizes="(max-width: 1024px) 100vw, 40vw"
                    className="object-cover"
                  />
                </div>

                {/* Fact Sheet */}
                <div className="glass-panel rounded-2xl p-5 space-y-3 text-xs sm:text-sm">
                  <div className="flex justify-between gap-4 border-b border-white/10 pb-2.5">
                    <span className="text-ivory/60">Duration</span>
                    <span className="text-right font-medium text-ivory">
                      {program.deliveryFormat}
                    </span>
                  </div>
                  {program.lectureHours && (
                    <div className="flex justify-between gap-4 border-b border-white/10 pb-2.5">
                      <span className="text-ivory/60">Lecture Hours</span>
                      <span className="text-right font-medium text-ivory">
                        {program.lectureHours}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between gap-4 border-b border-white/10 pb-2.5">
                    <span className="text-ivory/60">Schedule</span>
                    <span className="text-right font-medium text-ivory">
                      {program.schedule}
                    </span>
                  </div>
                  {program.targetAudience && (
                    <div className="flex justify-between gap-4 border-b border-white/10 pb-2.5">
                      <span className="text-ivory/60">Target Audience</span>
                      <span className="text-right font-medium text-ivory">
                        {program.targetAudience}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between gap-4">
                    <span className="text-ivory/60">Course Fee</span>
                    <span className="text-right font-medium text-gold-champagne">
                      {program.feeLabel}
                    </span>
                  </div>
                </div>

                {program.facultyNames && (
                  <div className="rounded-2xl border border-white/12 bg-white/[0.04] p-4">
                    <p className="flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.2em] text-gold-champagne">
                      <Users className="h-3.5 w-3.5 text-gold" />
                      <span>Named Academic Faculty</span>
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-ivory/80">
                      {program.facultyNames.join(" · ")}
                    </p>
                  </div>
                )}
              </div>

              {/* Right: Curriculum Accordion & Levels */}
              <div className="lg:col-span-7 space-y-8">
                <div>
                  <p className="text-xs font-medium uppercase tracking-[0.2em] text-gold-champagne">
                    Curriculum Structure
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-ivory/75">
                    {program.summary}
                  </p>
                </div>

                <CurriculumAccordion
                  modules={program.curriculum}
                  programId={program.id}
                />

                {/* Hospitality English 4-Level Breakdown */}
                {program.levels && (
                  <div className="space-y-4">
                    <p className="text-xs font-medium uppercase tracking-[0.2em] text-gold-champagne">
                      Four-Level Progression (A1 – B2)
                    </p>
                    <div className="grid gap-3.5 sm:grid-cols-2">
                      {program.levels.map((lvl) => (
                        <div
                          key={lvl.levelCode}
                          className="rounded-2xl border border-white/12 bg-white/[0.05] p-4"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-gold-champagne">
                              {lvl.levelCode}
                            </span>
                            <span className="rounded-full border border-gold/35 bg-gold/10 px-2.5 py-0.5 text-[10px] font-medium text-gold-champagne">
                              {lvl.feeLabel}
                            </span>
                          </div>
                          <h3 className="mt-2 font-geist text-xl text-ivory">
                            {lvl.title}
                          </h3>
                          <p className="mt-1.5 text-xs leading-relaxed text-ivory/70">
                            {lvl.summary}
                          </p>
                          <p className="mt-3 border-t border-white/10 pt-2.5 text-[11px] text-ivory/80">
                            {lvl.duration}
                            {lvl.liveHours ? ` · ${lvl.liveHours}` : ""} ·{" "}
                            {lvl.practicalCamp}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Intake Note & WhatsApp Action */}
                <div className="glass-panel-gold flex flex-col justify-between gap-4 rounded-2xl p-5 sm:flex-row sm:items-center">
                  <p className="text-xs leading-relaxed text-ivory/80">
                    {program.intakeNote}
                  </p>
                  <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center">
                    <Link
                      href={`/apply?course=${encodeURIComponent(program.slug)}`}
                      className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-gold/45 bg-gold/15 px-5 py-2.5 text-xs font-medium text-gold-champagne transition-colors hover:bg-gold/25 sm:w-auto"
                    >
                      <span>Apply Online</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                    <a
                      href={program.ctaHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 w-full shrink-0 items-center justify-center gap-2 rounded-full bg-gold px-5 py-2.5 text-xs font-medium text-forest-night transition-transform hover:scale-[1.03] hover:bg-gold-champagne sm:w-auto"
                    >
                      <span>{program.ctaLabel}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </article>
        ))}
      </section>

      {/* SECTION 05 — SCHEDULE AND ENROLMENT */}
      <section className="relative z-10 border-t border-white/10 px-5 py-16 sm:px-8 lg:px-12 lg:py-20">
        <div className="glass-panel-gold rounded-[28px] p-7 sm:p-10 lg:p-12">
          <div className="max-w-2xl">
            <span className="text-[11px] font-medium uppercase tracking-[0.2em] text-gold-champagne">
              {content.scheduleSection.eyebrow}
            </span>
            <h2 className="mt-3 font-geist text-3xl text-ivory sm:text-4xl">
              {content.scheduleSection.headline}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ivory/75">
              {content.scheduleSection.intro}
            </p>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {content.programs.map((program) => (
              <div
                key={program.id}
                className="rounded-2xl border border-white/12 bg-forest-night/55 p-5"
              >
                <p className="font-geist text-xl text-ivory">{program.title}</p>
                <p className="mt-2 text-xs text-gold-champagne">
                  {program.schedule}
                </p>
                <p className="mt-1 text-xs text-ivory/70">{program.feeLabel}</p>
                <a
                  href={program.ctaHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-full border border-gold/40 px-4 text-xs font-medium text-gold-champagne hover:border-gold hover:text-gold"
                >
                  <span>Enquire via WhatsApp</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            ))}
          </div>

          {publicBatches.length > 0 ? (
            <div className="mt-8 space-y-3 border-t border-white/10 pt-6">
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-gold-champagne">
                Active &amp; Upcoming Batches
              </p>
              <div className="grid gap-3 md:grid-cols-2">
                {publicBatches.map((batch) => {
                  const courseObj = batch.courseId as unknown as
                    | { title?: string }
                    | undefined;
                  return (
                    <div
                      key={String(batch._id)}
                      className="rounded-2xl border border-white/12 bg-forest-night/55 p-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-geist text-base text-ivory">
                          {batch.batchName}
                        </span>
                        <span className="rounded-full border border-gold/30 bg-gold/10 px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-gold-champagne">
                          {batch.status.replace("_", " ")}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-ivory/75">
                        {courseObj?.title ? `${courseObj.title} · ` : ""}
                        {batch.schedule}
                      </p>
                      <p className="mt-1 text-[11px] text-ivory/60">
                        Ref: {batch.batchReference} · {batch.deliveryMode}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : null}

          <p className="mt-6 border-t border-white/10 pt-4 text-xs text-ivory/65">
            {content.scheduleSection.verificationNote}
          </p>
        </div>
      </section>
    </>
  );
}
