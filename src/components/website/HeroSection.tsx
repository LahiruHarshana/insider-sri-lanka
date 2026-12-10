"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, Compass, MessageCircle } from "lucide-react";
import type { CourseProgram, HeroContent } from "@/types/cms";
import { RevealWords } from "@/components/motion/RevealWords";
import { MagneticButton } from "@/components/motion/MagneticButton";

gsap.registerPlugin(ScrollTrigger);

interface HeroSectionProps {
  content: HeroContent;
  programs: CourseProgram[];
}

export function HeroSection({ content, programs }: HeroSectionProps) {
  const rootRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const featured = programs.slice(0, 4);

  useEffect(() => {
    const root = rootRef.current;
    const pin = pinRef.current;
    if (!root || !pin) return;

    const mm = gsap.matchMedia();

    mm.add(
      "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
      () => {
        const copy = pin.querySelector<HTMLElement>("[data-hero-copy]");
        const line = pin.querySelector<HTMLElement>("[data-hero-line]");
        const cue = pin.querySelector<HTMLElement>("[data-hero-cue]");
        const stage = pin.querySelector<HTMLElement>("[data-hero-stage]");
        const cards = pin.querySelectorAll<HTMLElement>("[data-hero-card]");

        const timeline = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: root,
            start: "top top",
            end: "+=110%",
            pin: pin,
            scrub: 0.65,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        if (copy) {
          timeline.fromTo(copy, { y: 24 }, { y: -12 }, 0);
        }
        if (stage) {
          timeline.fromTo(stage, { y: 36 }, { y: 0 }, 0);
        }
        if (line) {
          timeline.fromTo(line, { scaleX: 0.16 }, { scaleX: 1 }, 0);
        }
        if (cards.length > 0) {
          timeline.fromTo(cards, { y: 28 }, { y: 0, stagger: 0.06 }, 0.04);
        }
        if (cue) {
          timeline.to(cue, { autoAlpha: 0, y: -8, duration: 0.2 }, 0);
        }

        return () => {
          timeline.scrollTrigger?.kill();
          timeline.kill();
        };
      }
    );

    mm.add(
      "(max-width: 1023px) and (prefers-reduced-motion: no-preference)",
      () => {
        const stage = pin.querySelector<HTMLElement>("[data-hero-stage]");
        if (!stage) return;

        const tween = gsap.fromTo(
          stage,
          { y: 18 },
          {
            y: 0,
            ease: "none",
            scrollTrigger: {
              trigger: root,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.5,
            },
          }
        );

        return () => {
          tween.scrollTrigger?.kill();
          tween.kill();
        };
      }
    );

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={rootRef}
      id="hero"
      aria-label="Hero"
      className="relative z-10"
    >
      <div
        ref={pinRef}
        className="relative flex flex-col justify-center gap-8 px-5 pt-8 pb-8 sm:px-8 lg:h-[calc(100svh-6.75rem)] lg:justify-between lg:px-12 lg:pt-8 lg:pb-5"
      >
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <Image
            src="/images/hero/campus-cohort.jpg"
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
          />
          <div className="absolute inset-0 bg-[#140d24]/32" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#140d24]/78 via-[#140d24]/42 to-[#140d24]/18" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#140d24]/55 via-transparent to-[#140d24]/25" />
        </div>
        <div className="relative z-10 grid items-center gap-10 lg:min-h-0 lg:flex-1 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-7">
            <div className="mb-6 flex flex-wrap items-center gap-3">
              <p className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-3.5 py-1.5 text-xs font-medium text-ivory/92">
                <Compass className="h-3.5 w-3.5 text-gold" />
                <span>{content.eyebrow}</span>
              </p>
              <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-gold-champagne">
                {content.locationTag}
              </p>
            </div>

            <h1 className="max-w-3xl font-geist text-[2.35rem] font-medium leading-[1.04] tracking-tighter text-ivory sm:text-5xl lg:text-[3.55rem]">
              <RevealWords
                text={content.headline}
                highlight="Hospitality & Tourism Leaders"
                highlightClassName="text-gold-champagne"
                immediate
                delay={0.12}
              />
            </h1>

            <div data-hero-copy>
              <p className="mt-6 max-w-xl text-sm leading-relaxed text-ivory/75 sm:text-[15px]">
                {content.supportingCopy}
              </p>

              <div className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                <MagneticButton strength={0.22} className="w-full sm:w-auto">
                  <a
                    href={content.primaryCta.href}
                    className="font-geist inline-flex min-h-12 w-full items-center justify-center gap-2.5 rounded-full bg-gold px-5 py-2.5 text-sm font-medium text-forest-night shadow-[0_8px_24px_-6px_rgba(200,162,75,0.45)] transition-colors duration-150 hover:bg-gold-champagne focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold sm:w-auto"
                  >
                    <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-forest-night/15">
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                    <span>{content.primaryCta.label}</span>
                  </a>
                </MagneticButton>

                <MagneticButton strength={0.2} className="w-full sm:w-auto">
                  <a
                    href={content.secondaryCta.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-geist inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-ivory/22 bg-white/5 px-5 py-2.5 text-sm font-medium text-ivory/90 transition-colors duration-150 hover:bg-white/10 hover:text-ivory focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold sm:w-auto"
                  >
                    <MessageCircle className="h-4 w-4 text-gold" />
                    <span>{content.secondaryCta.label}</span>
                  </a>
                </MagneticButton>
              </div>
            </div>
          </div>

          {featured.length > 0 ? (
            <div
              data-hero-stage
              className="relative lg:col-span-5 lg:pl-8"
            >
              <div
                data-hero-rule
                aria-hidden="true"
                className="absolute top-0 bottom-0 left-0 hidden w-px origin-top bg-gold/80 lg:block"
              />
              <ol className="grid gap-3">
                {featured.map((program) => (
                  <li key={program.id}>
                    <a
                      href="#courses"
                      data-hero-card
                      className="group grid grid-cols-[auto_1fr] items-start gap-4 rounded-2xl border border-white/16 bg-[#140d24]/45 px-4 py-4 shadow-[0_16px_40px_-24px_rgba(0,0,0,0.7)] backdrop-blur-md transition-colors hover:border-gold/45 hover:bg-[#140d24]/60"
                    >
                      <span className="font-geist text-3xl leading-none tracking-tighter text-gold-champagne tabular-nums">
                        {program.number}
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[10px] font-medium uppercase tracking-[0.18em] text-ivory/55">
                          {program.duration}
                        </span>
                        <span className="mt-1 block font-geist text-lg leading-snug text-ivory">
                          {program.title}
                        </span>
                        <span className="mt-2 block text-xs text-gold-champagne">
                          {program.feeLabel}
                        </span>
                      </span>
                    </a>
                  </li>
                ))}
              </ol>
            </div>
          ) : null}
        </div>

        <div className="relative z-10 hidden items-center gap-4 lg:flex">
          <div
            data-hero-line
            className="h-px flex-1 origin-left bg-gold/70"
            aria-hidden="true"
          />
          <p
            data-hero-cue
            className="text-[10px] font-medium uppercase tracking-[0.22em] text-ivory/55"
          >
            Scroll
          </p>
        </div>
      </div>
    </section>
  );
}
