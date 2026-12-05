import Image from "next/image";
import { Building2 } from "lucide-react";
import type { InstituteIntroContent } from "@/types/cms";
import { RevealWords } from "@/components/motion/RevealWords";
import { RevealImage } from "@/components/motion/RevealImage";
import { ParallaxMedia } from "@/components/motion/ParallaxMedia";
import { TiltCard } from "@/components/motion/TiltCard";

interface InstituteIntroSectionProps {
  content: InstituteIntroContent;
}

export function InstituteIntroSection({
  content,
}: InstituteIntroSectionProps) {
  return (
    <section
      id="institute"
      className="relative z-10 border-t border-white/10 px-5 py-16 sm:px-8 lg:px-12 lg:py-24"
    >
      <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        {/* Left: Rounded Architectural Editorial Visual + Floating Glass Badge */}
        <div className="relative order-2 lg:order-1">
          <RevealImage className="rounded-[28px] border border-white/14 shadow-[0_24px_50px_-12px_rgba(0,0,0,0.4)]">
            <ParallaxMedia distance={20} className="aspect-[4/5] w-full">
              <Image
                src={content.media.src}
                alt={content.media.alt}
                width={content.media.width}
                height={content.media.height}
                sizes="(max-width: 1024px) 100vw, 45vw"
                className="h-full w-full object-cover"
              />
            </ParallaxMedia>
          </RevealImage>

          <div className="glass-panel mt-4 rounded-2xl p-4 sm:absolute sm:-bottom-5 sm:left-6 sm:mt-0 sm:max-w-xs sm:bg-forest-night/90">
            <p className="text-xs font-medium text-gold-champagne">
              {content.media.caption ?? "Editorial Visual Direction"}
            </p>
            <p className="mt-1 text-[11px] leading-snug text-ivory/70">
              Associated Center: {content.academicCenterName}
            </p>
          </div>
        </div>

        {/* Right: Existing Institute Narrative & Glass Highlight Tiles */}
        <div className="order-1 max-w-xl lg:order-2">
          <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-gold/35 bg-gold/10 px-3.5 py-1.5 text-xs font-medium text-ivory/90">
            <Building2 className="h-3.5 w-3.5 text-gold" />
            <span>{content.eyebrow}</span>
          </span>

          <h2 className="font-geist text-3xl font-normal leading-[1.1] tracking-[-0.02em] text-ivory sm:text-4xl lg:text-5xl">
            <RevealWords
              text={content.headline}
              highlight="hospitality scholarship."
              highlightClassName="text-gold-champagne"
            />
          </h2>

          <p className="mt-6 font-geist text-xl leading-snug text-gold-champagne/90">
            {content.leadStatement}
          </p>

          <div className="mt-4 space-y-4 text-sm leading-relaxed text-ivory/70 sm:text-[15px]">
            {content.bodyParagraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>

          <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {content.highlights.map((item) => (
              <TiltCard key={item.label} maxTilt={3}>
                <div className="h-full rounded-2xl border border-white/12 bg-white/[0.06] p-4 transition-colors hover:bg-white/[0.09]">
                  <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-gold-champagne">
                    {item.label}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-ivory/85">
                    {item.value}
                  </p>
                </div>
              </TiltCard>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
