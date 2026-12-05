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
  const featured = programs.slice(0, 3);

  useEffect(() => {
    const root = rootRef.current;
    const pin = pinRef.current;
    if (!root || !pin) return;

    const mm = gsap.matchMedia();

    mm.add(
      "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
      () => {
        const image = pin.querySelector<HTMLElement>("[data-hero-image]");
        const copy = pin.querySelector<HTMLElement>("[data-hero-copy]");
        const line = pin.querySelector<HTMLElement>("[data-hero-line]");
        const cue = pin.querySelector<HTMLElement>("[data-hero-cue]");
        const cards = pin.querySelectorAll<HTMLElement>("[data-hero-card]");

        const timeline = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: root,
            start: "top top",
            end: "+=120%",
            pin: pin,
            scrub: 0.7,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        if (image) {
          timeline.fromTo(
            image,
            { scale: 1.16, yPercent: 7 },
            { scale: 1, yPercent: -5 },
            0
          );
        }
        if (copy) {
          timeline.fromTo(copy, { y: 28 }, { y: -18 }, 0);
        }
        if (line) {
          timeline.fromTo(line, { scaleX: 0.18 }, { scaleX: 1 }, 0);
        }
        if (cards.length > 0) {
          timeline.fromTo(cards, { y: 32 }, { y: 0, stagger: 0.05 }, 0.08);
        }
        if (cue) {
          timeline.to(cue, { autoAlpha: 0, y: -10, duration: 0.22 }, 0);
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
        const image = pin.querySelector<HTMLElement>("[data-hero-image]");
        if (!image) return;

        const tween = gsap.fromTo(
          image,
          { yPercent: 4, scale: 1.08 },
          {
            yPercent: -8,
            scale: 1,
            ease: "none",
            scrollTrigger: {
              trigger: root,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.55,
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
        className="flex flex-col justify-between gap-6 px-5 pt-6 pb-8 sm:px-8 lg:h-[calc(100svh-6.75rem)] lg:px-12 lg:pt-4 lg:pb-5"
      >
        <div className="grid items-center gap-8 lg:min-h-0 lg:flex-1 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-3.5 py-1.5 text-xs font-medium text-ivory/92">
              <Compass className="h-3.5 w-3.5 text-gold" />
              <span>{content.eyebrow}</span>
            </p>

            <h1 className="max-w-3xl font-geist text-[2.15rem] font-medium leading-[1.08] tracking-tighter text-ivory sm:text-5xl lg:text-[3.15rem]">
              <RevealWords
                text={content.headline}
                highlight="Hospitality & Tourism Leaders"
                highlightClassName="text-gold-champagne"
                immediate
                delay={0.12}
              />
            </h1>

            <div data-hero-copy>
              <p className="mt-5 max-w-xl text-sm leading-relaxed text-ivory/75 sm:text-[15px]">
                {content.supportingCopy}
              </p>

              <div className="mt-7 flex flex-col items-stretch gap-3 sm:flex-row sm:flex-wrap sm:items-center">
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

          <figure className="relative aspect-[4/5] overflow-hidden rounded-[28px] border border-gold/35 shadow-[0_28px_60px_-24px_rgba(0,0,0,0.55)] sm:aspect-[16/11] lg:col-span-5 lg:aspect-auto lg:h-full lg:max-h-[40vh]">
            <div data-hero-image className="absolute inset-0 origin-center">
              <Image
                src={content.backgroundMedia.src}
                alt={content.backgroundMedia.alt}
                fill
                priority
                sizes="(min-width: 1024px) 40vw, 100vw"
                className="object-cover"
              />
            </div>
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#140d24]/80 via-[#140d24]/10 to-transparent"
            />
            <figcaption className="absolute right-4 bottom-4 left-4 text-[11px] font-medium uppercase tracking-[0.18em] text-gold-champagne">
              {content.locationTag}
            </figcaption>
          </figure>
        </div>

        {featured.length > 0 ? (
          <div className="grid gap-3 sm:grid-cols-3">
            {featured.map((program) => (
              <a
                key={program.id}
                href="#courses"
                data-hero-card
                className="glass-panel flex min-h-16 flex-col justify-center rounded-2xl px-4 py-3 transition-colors hover:bg-white/[0.08]"
              >
                <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-gold-champagne">
                  {program.number} · {program.duration}
                </p>
                <p className="mt-1 font-geist text-base leading-snug text-ivory">
                  {program.title}
                </p>
                <p className="mt-1 text-xs text-ivory/70">{program.feeLabel}</p>
              </a>
            ))}
          </div>
        ) : null}

        <div className="hidden items-center gap-4 lg:flex">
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
