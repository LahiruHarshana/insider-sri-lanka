"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  Home,
  BookOpen,
  Compass,
  Mail,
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
  "/": Home,
  "/courses": BookOpen,
  "/about": Compass,
  "/contact": Mail,
} as const;

export function SiteHeader({ config }: SiteHeaderProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  return (
    <>
      <header className="relative z-20 flex items-center justify-between gap-3 px-4 pt-5 sm:gap-4 sm:px-8 sm:pt-6 lg:grid lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:items-center lg:px-12 lg:pt-7">
        {/* Brand Logo & Institute Name */}
        <Link
          href="/"
          aria-label={config.instituteName}
          className="group flex min-w-0 items-center gap-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-gold/40 bg-ivory p-1 shadow-xs transition-transform duration-300 group-hover:scale-105">
            <Image
              src="/images1/logo crop isl.webp"
              alt={config.instituteName}
              width={40}
              height={40}
              className="h-full w-full object-contain"
              priority
            />
          </span>
          <div className="flex min-w-0 flex-col">
            <span className="truncate font-geist text-base font-medium leading-none tracking-[0.04em] text-ivory uppercase sm:text-lg">
              {config.brandName}
            </span>
            <span className="mt-0.5 truncate text-[8px] uppercase tracking-[0.12em] text-gold-champagne/85 sm:text-[9px] sm:tracking-[0.2em]">
              Hotel Management Institute
            </span>
          </div>
        </Link>

        {/* Compact Pill Navigation (Desktop lg+) */}
        <nav
          aria-label="Primary Navigation"
          className="hidden items-center justify-center gap-2 lg:flex lg:justify-self-center"
        >
          {config.navigation.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            const Icon =
              navIcons[item.href as keyof typeof navIcons] ?? Compass;

            return (
              <MagneticButton key={item.href} strength={0.2}>
                <Link
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "font-geist flex items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-medium transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold",
                    isActive
                      ? "bg-ivory text-forest-night hover:scale-[1.03]"
                      : "border border-ivory/20 text-ivory/82 hover:bg-white/5 hover:text-ivory"
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{item.label}</span>
                </Link>
              </MagneticButton>
            );
          })}
        </nav>

        {/* Enrolment CTA & Mobile Trigger */}
        <div className="flex items-center justify-end gap-2.5 lg:justify-self-end">
          <MagneticButton className="hidden lg:inline-block" strength={0.22}>
            <Link
              href={config.headerCta.href}
              className="font-geist flex items-center gap-1.5 whitespace-nowrap rounded-full bg-gold px-4 py-2 text-xs font-medium text-forest-night transition-all duration-150 hover:scale-[1.03] hover:bg-gold-champagne focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
            >
              <ArrowUpRight className="h-3.5 w-3.5" />
              <span>{config.headerCta.label}</span>
            </Link>
          </MagneticButton>

          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={mobileOpen}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-ivory/25 bg-white/5 text-ivory transition-colors hover:border-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold lg:hidden"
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
