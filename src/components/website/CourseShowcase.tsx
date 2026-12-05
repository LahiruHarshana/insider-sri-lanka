"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { BookOpen, Clock, Banknote, ArrowUpRight, Check } from "lucide-react";
import type { FeaturedCoursesContent } from "@/types/cms";
import { RevealWords } from "@/components/motion/RevealWords";
import { TiltCard } from "@/components/motion/TiltCard";

interface CourseShowcaseProps {
  content: FeaturedCoursesContent;
}

export function CourseShowcase({ content }: CourseShowcaseProps) {
  return (
    <section
      id="courses"
      className="relative z-10 border-t border-white/10 px-5 py-16 sm:px-8 lg:px-12 lg:py-24"
    >
      {/* Header */}
      <div className="max-w-2xl">
        <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-gold/35 bg-gold/10 px-3.5 py-1.5 text-xs font-medium text-ivory/90">
          <BookOpen className="h-3.5 w-3.5 text-gold" />
          <span>{content.eyebrow}</span>
        </span>

        <h2 className="font-geist text-3xl font-normal leading-[1.1] tracking-[-0.02em] text-ivory sm:text-4xl lg:text-5xl">
          <RevealWords
            text={content.headline}
            highlight="hospitality careers."
            highlightClassName="text-gold-champagne"
          />
        </h2>

        <p className="mt-5 max-w-md text-sm leading-relaxed text-ivory/70 sm:text-[15px]">
          {content.intro}
        </p>
      </div>

      {/* Translucent Glass Course Cards (Template #features grid) */}
      <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {content.programs.map((program, idx) => (
          <motion.div
            key={program.id}
            initial={{ opacity: 1, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.05 }}
            transition={{
              duration: 0.55,
              delay: idx * 0.08,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="flex min-w-0"
          >
            <TiltCard maxTilt={3.5} className="flex w-full min-w-0">
              <article className="glass-panel group flex w-full flex-col rounded-2xl p-5 transition-all duration-300 hover:-translate-y-1.5 hover:bg-white/[0.12] sm:p-6">
                {/* Course Visual & Number */}
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-white/10 bg-forest-night">
                  <Image
                    src={program.media.src}
                    alt={program.media.alt}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-forest-night/80 via-transparent to-transparent"
                  />
                  <span className="absolute top-3 left-3 rounded-full bg-forest-night/80 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.2em] text-gold-champagne backdrop-blur-sm">
                    Programme {program.number}
                  </span>
                </div>

                {/* Category & Title */}
                <p className="mt-5 text-[10px] font-medium uppercase tracking-[0.2em] text-gold-champagne">
                  {program.category}
                </p>
                <h3 className="mt-1.5 font-geist text-2xl leading-snug text-ivory">
                  {program.title}
                </h3>

                {/* Duration & Fee Pills */}
                <div className="mt-4 flex flex-wrap gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-[11px] font-medium text-ivory/90">
                    <Clock className="h-3 w-3 text-gold" />
                    <span>{program.duration}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-gold/12 px-3 py-1 text-[11px] font-medium text-gold-champagne">
                    <Banknote className="h-3 w-3 text-gold" />
                    <span>{program.feeLabel}</span>
                  </span>
                </div>

                {/* Summary */}
                <p className="mt-4 text-sm leading-relaxed text-ivory/70">
                  {program.summary}
                </p>

                {/* Outcomes */}
                <ul className="mt-4 flex-1 space-y-2 border-t border-white/10 pt-4">
                  {program.outcomes.map((outcome) => (
                    <li
                      key={outcome}
                      className="flex items-start gap-2 text-xs text-ivory/80"
                    >
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold" />
                      <span>{outcome}</span>
                    </li>
                  ))}
                </ul>

                {/* CTA */}
                <div className="mt-6 pt-2">
                  <a
                    href={program.ctaHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-gold/45 bg-gold/10 px-4 py-2.5 text-xs font-medium text-gold-champagne transition-all duration-150 hover:bg-gold hover:text-forest-night focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold sm:w-auto"
                  >
                    <span>{program.ctaLabel}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              </article>
            </TiltCard>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
