import Link from "next/link";
import Image from "next/image";
import { toTelHref } from "@/content/site";
import type { CourseProgram, SiteConfig } from "@/types/cms";

interface SiteFooterProps {
  config: SiteConfig;
  courses: CourseProgram[];
}

export function SiteFooter({ config, courses }: SiteFooterProps) {
  return (
    <footer className="relative z-10 border-t border-white/10 bg-black/20 px-5 pt-14 pb-28 sm:px-8 sm:pb-24 lg:px-12 lg:pb-10">
      <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-5">
        {/* Brand Column */}
        <div className="lg:col-span-2">
          <Link
            href="/"
            className="inline-flex items-center gap-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-gold/40 bg-ivory p-1">
              <Image
                src="/images1/logo crop isl.webp"
                alt={config.instituteName}
                width={44}
                height={44}
                className="h-full w-full object-contain"
              />
            </span>
            <span className="font-geist text-lg font-medium tracking-[0.04em] text-ivory uppercase">
              {config.brandName}
            </span>
          </Link>

          <p className="mt-2 text-[10px] uppercase tracking-[0.2em] text-gold-champagne">
            {config.instituteName}
          </p>
          <p className="mt-3 max-w-xs text-xs leading-relaxed text-ivory/60">
            Associated Academic Center: {config.academicCenterName}
          </p>
          <p className="mt-2 text-xs text-ivory/70">{config.address}</p>
        </div>

        {/* Explore */}
        <nav aria-label="Footer Explore">
          <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-ivory/45">
            Explore
          </p>
          <ul className="mt-4 space-y-2.5 text-xs">
            {config.navigation.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="inline-flex min-h-10 items-center text-sm text-ivory/65 transition-colors hover:text-gold-champagne"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Programmes */}
        <nav aria-label="Footer Programmes">
          <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-ivory/45">
            Programmes
          </p>
          <ul className="mt-4 space-y-2.5 text-xs">
            {courses.map((course) => (
              <li key={course.id}>
                <Link
                  href={`/courses#${course.id}`}
                  className="inline-flex min-h-10 items-center text-sm text-ivory/65 transition-colors hover:text-gold-champagne"
                >
                  {course.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Enrolment Desk */}
        <div>
          <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-ivory/45">
            Enrolment Desk
          </p>
          <ul className="mt-4 space-y-2.5 text-xs">
            <li>
              <a
                href={toTelHref(config.whatsappDisplayNumber)}
                className="inline-flex min-h-10 items-center text-sm text-ivory/65 transition-colors hover:text-gold-champagne"
              >
                {config.whatsappDisplayNumber}
              </a>
            </li>
            <li>
              <a
                href={toTelHref(config.secondaryPhoneDisplay)}
                className="inline-flex min-h-10 items-center text-sm text-ivory/65 transition-colors hover:text-gold-champagne"
              >
                {config.secondaryPhoneDisplay}
              </a>
            </li>
            <li>
              <a
                href={config.whatsappPrimaryHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center border-b border-gold/50 text-sm text-gold-champagne transition-colors hover:border-gold hover:text-gold"
              >
                WhatsApp Desk
              </a>
            </li>
          </ul>
        </div>
      </div>

      {/* Mandatory Regulatory Disclaimer */}
      <div className="mt-12 border-t border-white/10 pt-6">
        <p className="text-xs leading-relaxed text-ivory/60">
          {config.regulatoryDisclaimer}
        </p>
      </div>
    </footer>
  );
}
