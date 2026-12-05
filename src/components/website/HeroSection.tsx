"use client";

import { motion, useReducedMotion } from "motion/react";
import {
  ArrowUpRight,
  CheckCircle2,
  Compass,
  MapPin,
  MessageCircle,
  BookOpen,
  GraduationCap,
} from "lucide-react";
import type { HeroContent } from "@/types/cms";
import { RevealWords } from "@/components/motion/RevealWords";
import { MagneticButton } from "@/components/motion/MagneticButton";

interface HeroSectionProps {
  content: HeroContent;
}

export function HeroSection({ content }: HeroSectionProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section
      id="hero"
      aria-label="Hero"
      className="relative z-10 grid items-center gap-10 px-5 pt-12 pb-16 sm:px-8 lg:min-h-[82vh] lg:grid-cols-2 lg:px-12 lg:pt-16 lg:pb-12"
    >
      {/* Left Column: Existing Institute Content */}
      <div className="max-w-xl">
        <motion.span
          initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="mb-7 inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-3.5 py-1.5 text-xs font-medium text-ivory/92"
        >
          <Compass className="h-3.5 w-3.5 text-gold" />
          <span>{content.eyebrow}</span>
        </motion.span>

        <h1 className="font-geist text-[2.2rem] font-medium leading-[1.12] tracking-tighter text-ivory sm:text-5xl lg:text-[3.35rem]">
          <RevealWords
            text={content.headline}
            highlight="Hospitality & Tourism Leaders"
            highlightClassName="text-gold-champagne"
            immediate
            delay={0.18}
          />
        </h1>

        <motion.p
          initial={shouldReduceMotion ? false : { opacity: 0.85, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          className="mt-6 max-w-md text-sm leading-relaxed text-ivory/72 sm:text-[15px]"
        >
          {content.supportingCopy}
        </motion.p>

        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0.9, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3.5"
        >
          <MagneticButton strength={0.22} className="w-full sm:w-auto">
            <a
              href={content.primaryCta.href}
              className="font-geist inline-flex min-h-12 w-full items-center justify-center gap-2.5 rounded-full bg-gold px-5 py-2.5 text-sm font-medium text-forest-night shadow-[0_8px_24px_-6px_rgba(200,162,75,0.45)] transition-all duration-150 hover:scale-[1.03] hover:bg-gold-champagne focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold sm:w-auto"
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
              className="font-geist inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-ivory/22 bg-white/5 px-5 py-2.5 text-sm font-medium text-ivory/90 transition-all duration-150 hover:bg-white/10 hover:text-ivory focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold sm:w-auto"
            >
              <MessageCircle className="h-4 w-4 text-gold" />
              <span>{content.secondaryCta.label}</span>
            </a>
          </MagneticButton>
        </motion.div>
      </div>

      {/* Right Column: Staggered Floating Translucent Glass Panels (Real Institute Data) */}
      <div className="relative grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:block lg:h-[450px]">
        {/* Panel 1: Active Status */}
        <div
          style={{ animationDelay: "0s" }}
          className="glass-panel animate-float-slow rounded-2xl p-4 transition-transform duration-300 hover:!scale-[1.03] lg:absolute lg:top-0 lg:left-2 lg:w-60"
        >
          <div className="flex items-center justify-between text-xs">
            <span className="text-ivory/75">Hospitality Education</span>
            <span className="font-medium text-gold-champagne">Active Now</span>
          </div>
          <div className="mt-3 relative h-1.5 rounded-full bg-white/15">
            <div className="absolute top-0 left-0 h-full w-full rounded-full bg-gold" />
          </div>
        </div>

        {/* Panel 2: Featured Programmes Snapshot */}
        <div
          style={{ animationDelay: "0.4s" }}
          className="glass-panel animate-float-slow rounded-2xl p-3.5 transition-transform duration-300 hover:!scale-[1.03] lg:absolute lg:top-24 lg:left-12 lg:w-76"
        >
          <div className="flex items-center justify-between rounded-xl bg-white/[0.06] p-2.5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gold/18">
                <BookOpen className="h-3.5 w-3.5 text-gold-champagne" />
              </span>
              <div>
                <p className="text-xs font-medium text-ivory">Eco-Tourism</p>
                <p className="text-[11px] text-ivory/55">6 Weeks</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xs font-medium text-gold-champagne">Rs. 7,500</p>
              <p className="text-[11px] text-ivory/55">Foundation</p>
            </div>
          </div>

          <div className="mt-2 flex items-center justify-between rounded-xl bg-white/[0.06] p-2.5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gold/18">
                <GraduationCap className="h-3.5 w-3.5 text-gold-champagne" />
              </span>
              <div>
                <p className="text-xs font-medium text-ivory">
                  Hospitality English
                </p>
                <p className="text-[11px] text-ivory/55">Four Levels</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xs font-medium text-gold-champagne">Rs. 6,000</p>
              <p className="text-[11px] text-ivory/55">Level 1</p>
            </div>
          </div>
        </div>

        {/* Panel 3: Bandarawela Campus Seal */}
        <div
          style={{ animationDelay: "0.8s" }}
          className="glass-panel animate-float-slow rounded-2xl p-5 text-center transition-transform duration-300 hover:!scale-[1.03] lg:absolute lg:-top-6 lg:right-0 lg:w-44"
        >
          <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-full bg-gold/18">
            <CheckCircle2 className="h-4 w-4 text-gold-champagne" />
          </div>
          <p className="mt-2.5 text-xs font-medium text-ivory">Bandarawela</p>
          <p className="mt-0.5 text-[11px] text-ivory/55">
            DFCC Building · 90100
          </p>
        </div>

        {/* Panel 4: OTA Management */}
        <div
          style={{ animationDelay: "1.1s" }}
          className="glass-panel animate-float-slow rounded-2xl p-4 transition-transform duration-300 hover:!scale-[1.03] lg:absolute lg:top-36 lg:right-0 lg:w-48"
        >
          <div className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/12">
              <Compass className="h-3.5 w-3.5 text-ivory" />
            </span>
            <div>
              <p className="text-xs font-medium text-ivory">OTA Management</p>
              <p className="text-[11px] text-ivory/55">For Hoteliers</p>
            </div>
          </div>
          <div className="mt-3 flex h-10 items-end gap-1" aria-hidden="true">
            {[35, 55, 42, 72, 48, 86, 62, 92, 54, 78, 66, 88].map((h, i) => (
              <div
                key={i}
                style={{ height: `${h}%` }}
                className={
                  i % 2 === 0
                    ? "w-1 rounded-sm bg-gold-champagne/80"
                    : "w-1 rounded-sm bg-white/30"
                }
              />
            ))}
          </div>
          <p className="mt-3 text-xs font-medium text-ivory">
            4 Weeks · Enquire
          </p>
        </div>

        {/* Panel 5: Academic Center */}
        <div
          style={{ animationDelay: "1.4s" }}
          className="glass-panel animate-float-slow rounded-2xl px-4 py-3.5 transition-transform duration-300 hover:!scale-[1.03] lg:absolute lg:bottom-14 lg:left-0 lg:w-56"
        >
          <div className="flex items-center gap-2">
            <MapPin className="h-3.5 w-3.5 text-gold" />
            <span className="text-xs font-medium text-ivory">
              Academic Center
            </span>
          </div>
          <p className="mt-1.5 text-[11px] leading-snug text-ivory/60">
            Center for Tourism, Hospitality &amp; Environmental Studies
          </p>
        </div>

        {/* Panel 6: Enrolment Desk */}
        <div
          style={{ animationDelay: "1.7s" }}
          className="glass-panel animate-float-slow rounded-2xl p-4 transition-transform duration-300 hover:!scale-[1.03] lg:absolute lg:bottom-4 lg:left-60 lg:w-52"
        >
          <span className="inline-flex h-6 w-8 items-center justify-center rounded-lg bg-white/15">
            <MessageCircle className="h-3.5 w-3.5 text-gold-champagne" />
          </span>
          <div className="mt-3 flex items-end justify-between">
            <div>
              <p className="text-xs font-medium text-ivory">Enrolment Desk</p>
              <p className="text-[11px] text-ivory/55">+94 71 236 6797</p>
            </div>
            <p className="text-[11px] text-gold-champagne">WhatsApp</p>
          </div>
        </div>
      </div>
    </section>
  );
}
