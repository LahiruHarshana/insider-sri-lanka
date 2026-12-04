import Image from "next/image";
import { Users } from "lucide-react";
import type { FacultySpotlightContent } from "@/types/cms";
import { RevealWords } from "@/components/motion/RevealWords";
import { TiltCard } from "@/components/motion/TiltCard";

interface FacultySpotlightProps {
  content: FacultySpotlightContent;
}

export function FacultySpotlight({ content }: FacultySpotlightProps) {
  return (
    <section
      id="faculty"
      className="relative z-10 border-t border-white/10 px-5 py-16 sm:px-8 lg:px-12 lg:py-24"
    >
      {/* Centered Header (Template #about composition) */}
      <div className="mx-auto max-w-2xl text-center">
        <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-gold/35 bg-gold/10 px-3.5 py-1.5 text-xs font-medium text-ivory/90">
          <Users className="h-3.5 w-3.5 text-gold" />
          <span>{content.eyebrow}</span>
        </span>

        <h2 className="font-serif text-3xl font-normal leading-[1.1] tracking-[-0.02em] text-ivory sm:text-4xl lg:text-5xl">
          <RevealWords
            text={content.headline}
            highlight="academic voices."
            highlightClassName="text-gold-champagne"
          />
        </h2>

        <p className="mx-auto mt-5 max-w-lg text-sm leading-relaxed text-ivory/70 sm:text-[15px]">
          {content.intro}
        </p>
      </div>

      {/* Compact Translucent Glass Faculty Cards */}
      <div className="mx-auto mt-12 grid max-w-5xl grid-cols-1 gap-5 sm:grid-cols-3">
        {content.members.map((member) => (
          <TiltCard key={member.id} maxTilt={3.5} className="flex">
            <article className="glass-panel group flex w-full flex-col items-center rounded-2xl p-6 text-center transition-all duration-300 hover:-translate-y-1.5 hover:bg-white/[0.12]">
              {/* Compact Circular Portrait / Monogram Seal */}
              <div className="relative flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border-2 border-gold/45 bg-forest-night/80 transition-transform duration-300 group-hover:scale-105">
                {member.portraitUrl ? (
                  <Image
                    src={member.portraitUrl}
                    alt={member.name}
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                ) : (
                  <span className="font-serif text-2xl tracking-wider text-gold-champagne">
                    {member.monogram}
                  </span>
                )}
              </div>

              <h3 className="mt-4 font-serif text-xl leading-snug text-ivory sm:text-2xl">
                {member.name}
              </h3>
              <p className="mt-1 text-xs font-medium text-gold-champagne">
                {member.roleLabel}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-ivory/65">
                {member.focusArea}
              </p>
            </article>
          </TiltCard>
        ))}
      </div>

      <p className="mx-auto mt-8 max-w-2xl text-center text-xs text-ivory/55">
        {content.cmsNote}
      </p>
    </section>
  );
}
