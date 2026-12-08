import Image from "next/image";
import { Users } from "lucide-react";
import type { FacultyMember, FacultySpotlightContent } from "@/types/cms";
import { RevealWords } from "@/components/motion/RevealWords";
import { TiltCard } from "@/components/motion/TiltCard";

interface FacultySpotlightProps {
  content: FacultySpotlightContent;
}

function FacultyCard({
  member,
  prominent = false,
}: {
  member: FacultyMember;
  prominent?: boolean;
}) {
  return (
    <TiltCard maxTilt={prominent ? 2.5 : 3.5} className="flex">
      <article
        className={`glass-panel group flex w-full flex-col items-center rounded-2xl p-6 text-center transition-all duration-300 hover:-translate-y-1.5 hover:bg-white/[0.12] ${
          prominent
            ? "border-gold/45 bg-gradient-to-b from-gold/[0.08] to-white/[0.06] shadow-[0_20px_48px_-18px_rgba(216,184,117,0.25)]"
            : ""
        }`}
      >
        <div
          className={`relative flex w-full items-center justify-center overflow-hidden rounded-2xl border bg-forest-night/80 ${
            prominent
              ? "aspect-[4/5] max-w-[280px] border-gold/50"
              : "aspect-[3/4] border-gold/35"
          }`}
        >
          {member.portraitUrl ? (
            <Image
              src={member.portraitUrl}
              alt={member.name}
              fill
              sizes={
                prominent
                  ? "(min-width: 640px) 280px, 80vw"
                  : "(min-width: 640px) 240px, 80vw"
              }
              className="object-cover object-top"
              style={
                member.portraitCrop
                  ? {
                      objectPosition:
                        member.portraitCrop.objectPosition ?? "50% 0%",
                      transform: member.portraitCrop.scale
                        ? `scale(${member.portraitCrop.scale})`
                        : undefined,
                      transformOrigin:
                        member.portraitCrop.objectPosition ?? "50% 0%",
                    }
                  : undefined
              }
            />
          ) : (
            <span className="font-geist text-2xl tracking-wider text-gold-champagne">
              {member.monogram}
            </span>
          )}
        </div>

        <h3
          className={`mt-4 font-geist leading-snug text-ivory ${
            prominent ? "text-2xl sm:text-3xl" : "text-xl sm:text-2xl"
          }`}
        >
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
  );
}

export function FacultySpotlight({ content }: FacultySpotlightProps) {
  const leadership = content.members.filter(
    (member) => member.profileKind === "leadership"
  );
  const academic = content.members.filter(
    (member) => member.profileKind !== "leadership"
  );

  return (
    <section
      id="faculty"
      className="relative z-10 border-t border-white/10 px-5 py-16 sm:px-8 lg:px-12 lg:py-24"
    >
      <div className="mx-auto max-w-2xl text-center">
        <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-gold/35 bg-gold/10 px-3.5 py-1.5 text-xs font-medium text-ivory/90">
          <Users className="h-3.5 w-3.5 text-gold" />
          <span>{content.eyebrow}</span>
        </span>

        <h2 className="font-geist text-3xl font-normal leading-[1.1] tracking-[-0.02em] text-ivory sm:text-4xl lg:text-5xl">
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

      {leadership.length > 0 ? (
        <div className="mx-auto mt-12 flex max-w-md justify-center">
          {leadership.map((member) => (
            <FacultyCard key={member.id} member={member} prominent />
          ))}
        </div>
      ) : null}

      {academic.length > 0 ? (
        <div className="mx-auto mt-10 grid max-w-5xl grid-cols-1 gap-5 sm:grid-cols-3">
          {academic.map((member) => (
            <FacultyCard key={member.id} member={member} />
          ))}
        </div>
      ) : null}

      <p className="mx-auto mt-8 max-w-2xl text-center text-xs text-ivory/55">
        {content.cmsNote}
      </p>
    </section>
  );
}