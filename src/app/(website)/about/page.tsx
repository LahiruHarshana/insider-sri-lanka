import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Building2,
  Compass,
  Layers,
  ArrowDown,
  ArrowUpRight,
  GraduationCap,
} from "lucide-react";
import { getAboutPageContent } from "@/features/cms/repository";
import { listPublishedHotels } from "@/features/hotels/repository";
import { hotelShowcaseFallback } from "@/content/hotels";
import { ManagedHotelsShowcase } from "@/components/website/ManagedHotelsShowcase";
import { RevealWords } from "@/components/motion/RevealWords";
import { RevealImage } from "@/components/motion/RevealImage";
import { ParallaxMedia } from "@/components/motion/ParallaxMedia";
import { MagneticButton } from "@/components/motion/MagneticButton";
import { TiltCard } from "@/components/motion/TiltCard";
import { FacultySpotlight } from "@/components/website/FacultySpotlight";
import { TrainingGallery } from "@/components/website/TrainingGallery";
import { cn } from "@/lib/cn";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildPageJsonLd, publicPageMetadata } from "@/lib/seo/site";

const aboutDescription =
  "Learn about Insider Sri Lanka Hotel Management Institute, the Center for Tourism, Hospitality & Environmental Studies, our three-stage ecosystem, and our academic faculty.";

export const metadata = publicPageMetadata({
  title: "About & Ecosystem",
  description: aboutDescription,
  path: "/about",
});

export default function AboutPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[50vh]" aria-busy="true" aria-live="polite" />
      }
    >
      <AboutPageContent />
    </Suspense>
  );
}

async function AboutPageContent() {
  const [content, publishedHotels] = await Promise.all([
    getAboutPageContent(),
    listPublishedHotels(),
  ]);
  const hotelsShowcase = {
    ...hotelShowcaseFallback,
    hotels: publishedHotels,
  };

  return (
    <>
      <JsonLd
        data={buildPageJsonLd({
          path: "/about",
          title: "About & Ecosystem",
          description: aboutDescription,
          pageType: "AboutPage",
        })}
      />
      {/* SECTION 01 — ABOUT HERO */}
      <section className="relative z-10 grid items-center gap-10 px-5 pt-12 pb-16 sm:px-8 lg:min-h-[68vh] lg:grid-cols-12 lg:px-12 lg:pt-16">
        <div className="lg:col-span-7 max-w-2xl">
          <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-3.5 py-1.5 text-xs font-medium text-ivory/92">
            <Compass className="h-3.5 w-3.5 text-gold" />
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

          <p className="mt-6 max-w-xl text-sm leading-relaxed text-ivory/74 sm:text-[15px]">
            {content.hero.intro}
          </p>

          <div className="mt-8">
            <MagneticButton strength={0.22} className="w-full sm:w-auto">
              <a
                href={content.hero.primaryCta.href}
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-gold px-5 py-2.5 text-sm font-medium text-forest-night shadow-[0_8px_24px_-6px_rgba(200,162,75,0.45)] transition-all hover:scale-[1.03] hover:bg-gold-champagne sm:w-auto"
              >
                <ArrowDown className="h-4 w-4" />
                <span>{content.hero.primaryCta.label}</span>
              </a>
            </MagneticButton>
          </div>
        </div>

        {/* Right Floating Institutional Anchors */}
        <div className="lg:col-span-5 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-1">
          {content.institute.highlights.map((item, idx) => (
            <div
              key={item.label}
              style={{ animationDelay: `${idx * 0.35}s` }}
              className="glass-panel animate-float-slow rounded-2xl p-5"
            >
              <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-gold-champagne">
                {item.label}
              </p>
              <p className="mt-1.5 font-geist text-xl text-ivory">
                {item.value}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 02 — THE INSTITUTE & FOCUS AREAS */}
      <section className="relative z-10 border-t border-white/10 px-5 py-16 sm:px-8 lg:px-12 lg:py-24">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-5 space-y-5">
            <span className="inline-flex items-center gap-2 rounded-full border border-gold/35 bg-gold/10 px-3.5 py-1.5 text-xs font-medium text-ivory/90">
              <Building2 className="h-3.5 w-3.5 text-gold" />
              <span>{content.institute.eyebrow}</span>
            </span>
            <h2 className="font-geist text-3xl leading-[1.1] text-ivory sm:text-4xl">
              <RevealWords text={content.institute.headline} />
            </h2>
            <p className="font-geist text-xl leading-snug text-gold-champagne/90">
              {content.institute.leadStatement}
            </p>
            {content.institute.bodyParagraphs.map((p) => (
              <p key={p} className="text-sm leading-relaxed text-ivory/72">
                {p}
              </p>
            ))}
            <p className="rounded-xl border border-white/10 bg-white/[0.03] p-4 text-xs leading-relaxed text-ivory/60">
              {content.institute.pendingStatementNote}
            </p>
          </div>

          <div className="lg:col-span-7 grid gap-4 sm:grid-cols-2">
            {content.institute.focusAreas.map((area, idx) => (
              <TiltCard key={area.title} maxTilt={3} className="flex min-w-0">
                <div className="glass-panel flex w-full flex-col justify-between rounded-2xl p-6">
                  <div>
                    <span className="font-geist text-3xl text-gold/70">
                      0{idx + 1}
                    </span>
                    <h3 className="mt-3 font-geist text-2xl text-ivory">
                      {area.title}
                    </h3>
                    <p className="mt-2.5 text-xs leading-relaxed text-ivory/72 sm:text-sm">
                      {area.description}
                    </p>
                  </div>
                </div>
              </TiltCard>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 03 — EDUCATION AND INDUSTRY */}
      <section className="relative z-10 border-t border-white/10 px-5 py-16 sm:px-8 lg:px-12 lg:py-24">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="relative">
            <RevealImage className="rounded-[28px] border border-white/14 shadow-[0_24px_50px_-12px_rgba(0,0,0,0.4)]">
              <ParallaxMedia distance={18} className="aspect-[4/5] w-full">
                <Image
                  src={content.educationAndIndustry.media.src}
                  alt={content.educationAndIndustry.media.alt}
                  width={content.educationAndIndustry.media.width}
                  height={content.educationAndIndustry.media.height}
                  sizes="(max-width: 1024px) 100vw, 45vw"
                  className="h-full w-full object-cover"
                />
              </ParallaxMedia>
            </RevealImage>
            <div className="glass-panel mt-4 rounded-2xl p-4 sm:absolute sm:-bottom-5 sm:left-6 sm:mt-0 sm:bg-forest-night/90">
              <p className="text-xs font-medium text-gold-champagne">
                {content.educationAndIndustry.media.caption}
              </p>
            </div>
          </div>

          <div className="max-w-xl">
            <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-gold/35 bg-gold/10 px-3.5 py-1.5 text-xs font-medium text-ivory/90">
              <GraduationCap className="h-3.5 w-3.5 text-gold" />
              <span>{content.educationAndIndustry.eyebrow}</span>
            </span>

            <h2 className="font-geist text-3xl leading-[1.1] text-ivory sm:text-4xl lg:text-5xl">
              <RevealWords
                text={content.educationAndIndustry.headline}
                highlight={content.educationAndIndustry.highlightWord}
                highlightClassName="text-gold-champagne"
              />
            </h2>

            <div className="mt-6 space-y-4 text-sm leading-relaxed text-ivory/72 sm:text-[15px]">
              {content.educationAndIndustry.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>

            <div className="mt-8 space-y-3.5">
              {content.educationAndIndustry.pillars.map((pillar) => (
                <div
                  key={pillar.label}
                  className="rounded-2xl border border-white/12 bg-white/[0.05] p-4"
                >
                  <p className="text-xs font-medium uppercase tracking-[0.16em] text-gold-champagne">
                    {pillar.label}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-ivory/75 sm:text-sm">
                    {pillar.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 03.5 — PRACTICAL TRAINING & COHORT GALLERY */}
      <TrainingGallery />

      {/* SECTION 04 — THREE-STAGE ECOSYSTEM ROADMAP */}
      <section
        id="ecosystem-roadmap"
        className="relative z-10 border-t border-white/10 px-5 py-16 sm:px-8 lg:px-12 lg:py-24"
      >
        <div className="max-w-2xl">
          <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-gold/35 bg-gold/10 px-3.5 py-1.5 text-xs font-medium text-ivory/90">
            <Layers className="h-3.5 w-3.5 text-gold" />
            <span>{content.ecosystem.eyebrow}</span>
          </span>
          <h2 className="font-geist text-3xl leading-[1.1] text-ivory sm:text-4xl lg:text-5xl">
            <RevealWords text={content.ecosystem.headline} />
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-ivory/72 sm:text-[15px]">
            {content.ecosystem.intro}
          </p>
        </div>

        {/* Stepped 3-Stage Horizontal Roadmap (Distinct from Home vertical timeline) */}
        <div className="mt-12 grid gap-5 lg:grid-cols-3">
          {content.ecosystem.stages.map((stage) => {
            const isActiveNow = stage.status === "active_now";
            return (
              <TiltCard key={stage.stageNumber} maxTilt={3} className="flex min-w-0">
                <article
                  className={cn(
                    "flex w-full flex-col justify-between rounded-2xl p-6 sm:p-7",
                    isActiveNow ? "glass-panel-gold" : "glass-panel"
                  )}
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-geist text-4xl text-gold-champagne">
                        {stage.stageNumber}
                      </span>
                      <span
                        className={cn(
                          "inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[10px] font-medium uppercase tracking-[0.18em]",
                          isActiveNow
                            ? "border-gold bg-gold/18 text-gold-champagne"
                            : "border-white/20 bg-white/[0.06] text-ivory/75"
                        )}
                      >
                        <span
                          className={cn(
                            "h-1.5 w-1.5 rounded-full",
                            isActiveNow ? "bg-gold" : "bg-ivory/45"
                          )}
                        />
                        <span>{stage.statusLabel}</span>
                      </span>
                    </div>

                    <h3 className="mt-5 font-geist text-2xl text-ivory">
                      {stage.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-ivory/75">
                      {stage.summary}
                    </p>
                  </div>

                  {stage.note && (
                    <p className="mt-6 border-t border-white/10 pt-3.5 text-[11px] text-gold-champagne/85">
                      {stage.note}
                    </p>
                  )}
                </article>
              </TiltCard>
            );
          })}
        </div>
      </section>

      <ManagedHotelsShowcase content={hotelsShowcase} />

      {/* SECTION 05 — FACULTY AND LEADERSHIP */}
      <FacultySpotlight content={content.faculty} />

      {/* SECTION 06 — CONTACT CTA */}
      <section className="relative z-10 px-5 py-16 sm:px-8 lg:px-12 lg:py-20">
        <div className="glass-panel-gold rounded-[28px] p-8 text-center sm:p-12 lg:p-14">
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-gold-champagne">
            {content.contactCta.eyebrow}
          </p>
          <h2 className="mx-auto mt-3 max-w-2xl font-geist text-3xl text-ivory sm:text-4xl lg:text-5xl">
            {content.contactCta.headline}
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-ivory/75">
            {content.contactCta.intro}
          </p>
          <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3.5">
            <Link
              href={content.contactCta.primaryCta.href}
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-gold px-6 py-3 text-sm font-medium text-forest-night transition-transform hover:scale-[1.03] hover:bg-gold-champagne sm:w-auto"
            >
              <span>{content.contactCta.primaryCta.label}</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
            <a
              href={content.contactCta.secondaryCta.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-ivory/22 bg-white/5 px-6 py-3 text-sm font-medium text-ivory/90 transition-colors hover:bg-white/10 sm:w-auto"
            >
              <span>{content.contactCta.secondaryCta.label}</span>
              <ArrowUpRight className="h-4 w-4 text-gold" />
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
