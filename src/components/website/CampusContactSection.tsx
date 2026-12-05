import { MapPin, Phone, MessageCircle, ArrowUpRight } from "lucide-react";
import type { CampusContactContent } from "@/types/cms";
import { RevealWords } from "@/components/motion/RevealWords";
import { MagneticButton } from "@/components/motion/MagneticButton";

interface CampusContactSectionProps {
  content: CampusContactContent;
}

export function CampusContactSection({ content }: CampusContactSectionProps) {
  return (
    <section
      id="contact"
      className="relative z-10 px-5 py-16 sm:px-8 lg:px-12 lg:py-20"
    >
      <div className="glass-panel-gold relative overflow-hidden rounded-[28px] p-7 sm:p-12 lg:p-14">
        {/* Radial Top Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(200,162,75,0.16)_0%,transparent_60%)]"
        />

        <div className="relative grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Narrative & Pill CTAs */}
          <div className="lg:col-span-7">
            <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-3.5 py-1.5 text-xs font-medium text-gold-champagne">
              <MapPin className="h-3.5 w-3.5 text-gold" />
              <span>{content.eyebrow}</span>
            </span>

            <h2 className="font-geist text-3xl font-normal leading-[1.1] tracking-[-0.02em] text-ivory sm:text-4xl lg:text-5xl">
              <RevealWords
                text={content.headline}
                highlight="Bandarawela campus."
                highlightClassName="text-gold-champagne"
              />
            </h2>

            <p className="mt-5 max-w-xl text-sm leading-relaxed text-ivory/75 sm:text-[15px]">
              {content.intro}
            </p>

            <div className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3.5">
              <MagneticButton strength={0.22} className="w-full sm:w-auto">
                <a
                  href={content.primaryCta.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-gold px-6 py-3 text-sm font-medium text-forest-night shadow-[0_8px_24px_-6px_rgba(200,162,75,0.45)] transition-all duration-150 hover:scale-[1.03] hover:bg-gold-champagne focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold sm:w-auto"
                >
                  <ArrowUpRight className="h-4 w-4" />
                  <span>{content.primaryCta.label}</span>
                </a>
              </MagneticButton>

              <MagneticButton strength={0.2} className="w-full sm:w-auto">
                <a
                  href={content.secondaryCta.href}
                  className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-ivory/22 bg-white/5 px-6 py-3 text-sm font-medium text-ivory/90 transition-colors duration-150 hover:bg-white/10 hover:text-ivory focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold sm:w-auto"
                >
                  <Phone className="h-4 w-4 text-gold" />
                  <span>{content.secondaryCta.label}</span>
                </a>
              </MagneticButton>
            </div>
          </div>

          {/* Right Translucent Campus & Phone Ledger */}
          <div className="lg:col-span-5">
            <div className="space-y-4 rounded-2xl border border-white/14 bg-forest-night/55 p-6 backdrop-blur-md">
              <div className="flex items-start gap-3.5 border-b border-white/10 pb-4">
                <MapPin className="mt-1 h-4 w-4 shrink-0 text-gold" />
                <div>
                  <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-gold-champagne">
                    Bandarawela Campus
                  </p>
                  <p className="mt-1 font-geist text-lg text-ivory">
                    {content.campusAddress}
                  </p>
                  <p className="text-xs text-ivory/65">
                    {content.cityRegion} ({content.postalCode})
                  </p>
                </div>
              </div>

              {content.phones.map((phone) => (
                <div
                  key={phone.display}
                  className="flex items-start gap-3.5 border-b border-white/10 pb-4 last:border-b-0 last:pb-0"
                >
                  <Phone className="mt-1 h-4 w-4 shrink-0 text-gold" />
                  <div className="flex-1">
                    <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-gold-champagne">
                      {phone.label}
                    </p>
                    <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
                      <a
                        href={phone.telHref}
                        className="inline-flex min-h-11 items-center font-geist text-lg text-ivory transition-colors hover:text-gold-champagne focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                      >
                        {phone.display}
                      </a>
                      <a
                        href={phone.whatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-gold/40 px-4 text-[11px] uppercase tracking-[0.16em] text-gold hover:text-gold-champagne"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        <span>WhatsApp</span>
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
