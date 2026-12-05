"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Layers } from "lucide-react";
import type { EcosystemContent } from "@/types/cms";
import { RevealWords } from "@/components/motion/RevealWords";
import { TiltCard } from "@/components/motion/TiltCard";
import { cn } from "@/lib/cn";

gsap.registerPlugin(ScrollTrigger);

interface EcosystemTimelineProps {
  content: EcosystemContent;
}

export function EcosystemTimeline({ content }: EcosystemTimelineProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const timelineRef = useRef<HTMLDivElement>(null);
  const progressLineRef = useRef<HTMLDivElement>(null);
  const [activeStageIndex, setActiveStageIndex] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    const timeline = timelineRef.current;
    const progressLine = progressLineRef.current;
    if (!section || !timeline || !progressLine) return;

    const mm = gsap.matchMedia();

    mm.add(
      {
        motion: "(prefers-reduced-motion: no-preference)",
        reduced: "(prefers-reduced-motion: reduce)",
      },
      (context) => {
        const isReduced = context.conditions?.reduced;
        const stageEls = gsap.utils.toArray<HTMLElement>(
          "[data-ecosystem-stage]",
          timeline
        );

        if (isReduced) {
          gsap.set(progressLine, { scaleY: 1 });
          gsap.set(stageEls, { opacity: 1, y: 0 });
          return;
        }

        gsap.fromTo(
          progressLine,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: {
              trigger: timeline,
              start: "top 68%",
              end: "bottom 62%",
              scrub: 0.6,
            },
          }
        );

        stageEls.forEach((stageEl, idx) => {
          gsap.fromTo(
            stageEl,
            { opacity: 0.3, y: 24 },
            {
              opacity: 1,
              y: 0,
              duration: 0.8,
              ease: "power3.out",
              scrollTrigger: {
                trigger: stageEl,
                start: "top 80%",
                once: true,
              },
            }
          );

          ScrollTrigger.create({
            trigger: stageEl,
            start: "top 58%",
            end: "bottom 42%",
            onEnter: () => setActiveStageIndex(idx),
            onEnterBack: () => setActiveStageIndex(idx),
          });
        });
      },
      section
    );

    return () => mm.revert();
  }, []);

  const currentStage =
    content.stages[activeStageIndex] ?? content.stages[0];

  return (
    <section
      ref={sectionRef}
      id="ecosystem"
      className="relative z-10 border-t border-white/10 px-5 py-16 sm:px-8 lg:px-12 lg:py-24"
    >
      {/* Header + Live Stage Counter */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-gold/35 bg-gold/10 px-3.5 py-1.5 text-xs font-medium text-ivory/90">
            <Layers className="h-3.5 w-3.5 text-gold" />
            <span>{content.eyebrow}</span>
          </span>

          <h2 className="font-geist text-3xl font-normal leading-[1.1] tracking-[-0.02em] text-ivory sm:text-4xl lg:text-5xl">
            <RevealWords
              text={content.headline}
              highlight="Sri Lankan hospitality."
              highlightClassName="text-gold-champagne"
            />
          </h2>
        </div>

        <div className="lg:col-span-5 space-y-4">
          <p className="text-sm leading-relaxed text-ivory/72 sm:text-[15px]">
            {content.intro}
          </p>
          <div className="hidden lg:inline-flex items-center gap-3 rounded-full border border-white/15 bg-white/[0.06] px-4 py-1.5 text-[11px] uppercase tracking-[0.18em]">
            <span className="text-gold-champagne">
              Stage {currentStage.stageNumber} / 0{content.stages.length}
            </span>
            <span aria-hidden="true" className="h-3 w-[1px] bg-ivory/20" />
            <span className="text-ivory/80">{currentStage.statusLabel}</span>
          </div>
        </div>
      </div>

      {/* Vertical Narrative Timeline */}
      <div ref={timelineRef} className="relative mt-14 lg:mt-20">
        <div
          aria-hidden="true"
          className="absolute top-2 bottom-2 left-4 w-[1px] bg-white/15 sm:left-8 lg:left-1/2 lg:-translate-x-1/2"
        />
        <div
          ref={progressLineRef}
          aria-hidden="true"
          className="absolute top-2 bottom-2 left-4 w-[1px] origin-top bg-gold sm:left-8 lg:left-1/2 lg:-translate-x-1/2 will-change-transform"
        />

        <div className="space-y-12 sm:space-y-16">
          {content.stages.map((stage, index) => {
            const isActiveNow = stage.status === "active_now";
            const isEven = index % 2 === 0;
            const isReached = index <= activeStageIndex;

            return (
              <div
                key={stage.stageNumber}
                data-ecosystem-stage
                className="relative grid grid-cols-1 gap-6 pl-12 sm:pl-20 lg:grid-cols-12 lg:gap-12 lg:pl-0"
              >
                {/* Node Marker */}
                <div
                  aria-hidden="true"
                  className={cn(
                    "absolute top-3 left-4 flex h-4 w-4 -translate-x-1/2 items-center justify-center rounded-full border transition-all duration-500 sm:left-8 lg:left-1/2",
                    isActiveNow
                      ? "border-gold bg-gold shadow-[0_0_18px_rgba(200,162,75,0.75)]"
                      : isReached
                        ? "border-gold bg-forest-night"
                        : "border-ivory/35 bg-forest-night"
                  )}
                >
                  {!isActiveNow && (
                    <span
                      className={cn(
                        "h-1.5 w-1.5 rounded-full",
                        isReached ? "bg-gold" : "bg-ivory/40"
                      )}
                    />
                  )}
                </div>

                {/* Stage Number & Status */}
                <div
                  className={cn(
                    "lg:col-span-5",
                    isEven
                      ? "lg:text-right lg:pr-12"
                      : "lg:col-start-8 lg:pl-12 lg:order-2"
                  )}
                >
                  <span
                    className={cn(
                      "block font-geist text-5xl transition-colors duration-500 sm:text-6xl",
                      isActiveNow
                        ? "text-gold-champagne"
                        : isReached
                          ? "text-gold/60"
                          : "text-ivory/25"
                    )}
                  >
                    {stage.stageNumber}
                  </span>
                  <div
                    className={cn(
                      "mt-2 inline-flex items-center gap-2 rounded-full border px-3.5 py-1 text-[10px] font-medium uppercase tracking-[0.2em] lg:mt-3",
                      isEven ? "lg:ml-auto" : "",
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
                  </div>
                </div>

                {/* Stage Card */}
                <div
                  className={cn(
                    "lg:col-span-5",
                    isEven
                      ? "lg:col-start-8 lg:pl-12"
                      : "lg:col-start-1 lg:pr-12 lg:text-right lg:order-1"
                  )}
                >
                  <TiltCard maxTilt={2.5}>
                    <div
                      className={cn(
                        "rounded-2xl p-6 sm:p-7 transition-all duration-300",
                        isActiveNow ? "glass-panel-gold" : "glass-panel"
                      )}
                    >
                      <h3 className="font-geist text-2xl text-ivory sm:text-3xl">
                        {stage.title}
                      </h3>
                      <p className="mt-3 text-sm leading-relaxed text-ivory/78">
                        {stage.summary}
                      </p>
                      {stage.note && (
                        <p className="mt-4 border-t border-white/10 pt-3 text-[11px] tracking-wide text-gold-champagne/85">
                          {stage.note}
                        </p>
                      )}
                    </div>
                  </TiltCard>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
