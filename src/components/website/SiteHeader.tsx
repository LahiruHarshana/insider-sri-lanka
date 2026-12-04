"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Building2,
  BookOpen,
  Compass,
  Users,
  ArrowUpRight,
  Menu,
} from "lucide-react";
import { cn } from "@/lib/cn";
import type { SiteConfig } from "@/types/cms";
import { MobileNavigation } from "@/components/website/MobileNavigation";
import { MagneticButton } from "@/components/motion/MagneticButton";

interface SiteHeaderProps {
  config: SiteConfig;
}

const navIcons = {
  "#institute": Building2,
  "#courses": BookOpen,
  "#ecosystem": Compass,
  "#faculty": Users,
} as const;

export function SiteHeader({ config }: SiteHeaderProps) {
  const [activeHref, setActiveHref] = useState<string>("#institute");
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const sectionIds = config.navigation
      .map((item) => item.href)
      .filter((href) => href.startsWith("#"));

    const elements = sectionIds
      .map((href) => document.querySelector(href))
      .filter((el): el is Element => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveHref(`#${visible[0].target.id}`);
        }
      },
      { rootMargin: "-35% 0px -45% 0px", threshold: [0.1, 0.35, 0.6] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [config.navigation]);

  return (
    <>
      <header className="relative z-20 flex items-center justify-between gap-4 px-5 pt-6 sm:px-8 lg:px-12 lg:pt-7">
        {/* Brand Emblem & Institute Name */}
        <Link
          href="/"
          aria-label={config.instituteName}
          className="group flex items-center gap-2.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
        >
          <svg
            width="30"
            height="30"
            viewBox="0 0 30 30"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className="shrink-0 transition-transform duration-300 group-hover:rotate-90"
          >
            <path
              d="M25 10.5C23.3 7.2 19.9 5 16 5C10.5 5 6 9.5 6 15C6 20.5 10.5 25 16 25C19.9 25 23.3 22.8 25 19.5"
              stroke="#C8A24B"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            <circle cx="16" cy="15" r="3.2" fill="#C8A24B" />
          </svg>
          <div className="flex flex-col">
            <span className="font-serif text-base sm:text-lg font-medium tracking-tight text-ivory leading-none">
              {config.brandName}
            </span>
            <span className="mt-0.5 text-[9px] uppercase tracking-[0.2em] text-gold-champagne/85">
              Hotel Management Institute
            </span>
          </div>
        </Link>

        {/* Compact Pill Navigation (Desktop) */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-2"
        >
          {config.navigation.map((item) => {
            const isActive = activeHref === item.href;
            const Icon =
              navIcons[item.href as keyof typeof navIcons] ?? Compass;

            return (
              <MagneticButton key={item.href} strength={0.2}>
                <a
                  href={item.href}
                  aria-current={isActive ? "location" : undefined}
                  className={cn(
                    "flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold",
                    isActive
                      ? "bg-ivory text-forest-night hover:scale-[1.03]"
                      : "border border-ivory/20 text-ivory/82 hover:bg-white/5 hover:text-ivory"
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{item.label}</span>
                </a>
              </MagneticButton>
            );
          })}
        </nav>

        {/* Enrolment CTA & Mobile Trigger */}
        <div className="flex items-center gap-2.5">
          <MagneticButton className="hidden sm:inline-block" strength={0.22}>
            <a
              href={config.headerCta.href}
              className="flex items-center gap-1.5 rounded-full bg-gold px-4 py-2 text-xs font-medium text-forest-night transition-all duration-150 hover:scale-[1.03] hover:bg-gold-champagne focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
            >
              <ArrowUpRight className="h-3.5 w-3.5" />
              <span>{config.headerCta.label}</span>
            </a>
          </MagneticButton>

          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={mobileOpen}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-ivory/25 bg-white/5 text-ivory transition-colors hover:border-gold md:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
          >
            <Menu className="h-4 w-4" />
          </button>
        </div>
      </header>

      <MobileNavigation
        isOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
        config={config}
      />
    </>
  );
}
