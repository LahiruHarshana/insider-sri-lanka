import Link from "next/link";
import type { CourseProgram, SiteConfig } from "@/types/cms";

interface SiteFooterProps {
  config: SiteConfig;
  courses: CourseProgram[];
}

export function SiteFooter({ config, courses }: SiteFooterProps) {
  return (
    <footer className="relative z-10 border-t border-white/10 bg-black/20 px-5 pt-14 pb-8 sm:px-8 lg:px-12">
      <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-5">
        {/* Brand Column */}
        <div className="lg:col-span-2">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
          >
            <svg
              width="28"
              height="28"
              viewBox="0 0 30 30"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path
                d="M25 10.5C23.3 7.2 19.9 5 16 5C10.5 5 6 9.5 6 15C6 20.5 10.5 25 16 25C19.9 25 23.3 22.8 25 19.5"
                stroke="#C8A24B"
                strokeWidth="2.8"
                strokeLinecap="round"
              />
              <circle cx="16" cy="15" r="3.2" fill="#C8A24B" />
            </svg>
            <span className="font-serif text-lg font-medium tracking-tight text-ivory">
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
                <a
                  href={item.href}
                  className="text-ivory/65 transition-colors hover:text-gold-champagne"
                >
                  {item.label}
                </a>
              </li>
            ))}
            <li>
              <a
                href="#contact"
                className="text-ivory/65 transition-colors hover:text-gold-champagne"
              >
                Contact
              </a>
            </li>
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
                <a
                  href="#courses"
                  className="text-ivory/65 transition-colors hover:text-gold-champagne"
                >
                  {course.title}
                </a>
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
                href="tel:+94712366797"
                className="text-ivory/65 transition-colors hover:text-gold-champagne"
              >
                {config.whatsappDisplayNumber}
              </a>
            </li>
            <li>
              <a
                href="tel:+94706269669"
                className="text-ivory/65 transition-colors hover:text-gold-champagne"
              >
                {config.secondaryPhoneDisplay}
              </a>
            </li>
            <li>
              <a
                href={config.whatsappPrimaryHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block border-b border-gold/50 pb-0.5 text-gold-champagne transition-colors hover:border-gold hover:text-gold"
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
