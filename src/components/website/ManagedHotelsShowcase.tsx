import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  Building2,
  MapPin,
  Phone,
  Star,
} from "lucide-react";
import { RevealWords } from "@/components/motion/RevealWords";
import { RevealImage } from "@/components/motion/RevealImage";
import { ParallaxMedia } from "@/components/motion/ParallaxMedia";
import { TiltCard } from "@/components/motion/TiltCard";
import type { PublishedHotel } from "@/types/hotels";

export interface ManagedHotelsShowcaseContent {
  eyebrow: string;
  headline: string;
  intro: string;
  hotels: PublishedHotel[];
}

export function ManagedHotelsShowcase({
  content,
}: {
  content: ManagedHotelsShowcaseContent;
}) {
  if (content.hotels.length === 0) {
    return null;
  }

  return (
    <section
      id="managed-hotels"
      className="relative z-10 scroll-mt-24 border-t border-white/10 px-5 py-16 sm:px-8 lg:px-12 lg:py-24"
    >
      <div className="max-w-2xl">
        <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-gold/35 bg-gold/10 px-3.5 py-1.5 text-xs font-medium text-ivory/90">
          <Building2 className="h-3.5 w-3.5 text-gold" />
          <span>{content.eyebrow}</span>
        </span>
        <h2 className="font-geist text-3xl leading-[1.1] text-ivory sm:text-4xl lg:text-5xl">
          <RevealWords
            text={content.headline}
            highlight="Insider Sri Lanka"
            highlightClassName="text-gold-champagne"
          />
        </h2>
        <p className="mt-4 text-sm leading-relaxed text-ivory/72 sm:text-[15px]">
          {content.intro}
        </p>
      </div>

      <div className="mt-12 space-y-16 lg:space-y-24">
        {content.hotels.map((hotel, index) => {
          const reversed = index % 2 === 1;
          const heroImage =
            hotel.heroImageUrl ||
            hotel.cardImageUrl ||
            hotel.gallery[0]?.url ||
            "";

          return (
            <article
              key={hotel.slug}
              id={`hotel-${hotel.slug}`}
              className="scroll-mt-28"
            >
              <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
                <div className={`lg:col-span-6 ${reversed ? "lg:order-2" : ""}`}>
                  <RevealImage className="overflow-hidden rounded-[28px] border border-white/12 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.55)]">
                    <ParallaxMedia distance={reversed ? 18 : 24} className="aspect-[4/3] w-full">
                      {heroImage ? (
                        <Image
                          src={heroImage}
                          alt={hotel.name}
                          fill
                          sizes="(max-width: 1024px) 100vw, 50vw"
                          className="object-cover"
                        />
                      ) : (
                        <div className="h-full w-full bg-forest-night/80" />
                      )}
                    </ParallaxMedia>
                  </RevealImage>
                </div>

                <div className={`lg:col-span-6 ${reversed ? "lg:order-1" : ""}`}>
                  <TiltCard maxTilt={2}>
                    <div className="glass-panel-gold rounded-[28px] p-6 sm:p-8">
                      <div className="flex flex-wrap items-center gap-2 text-[10px] font-medium uppercase tracking-[0.18em] text-gold-champagne">
                        <span>{hotel.propertyType}</span>
                        <span className="text-ivory/35">·</span>
                        <span>{hotel.city}</span>
                        {hotel.ratingLabel ? (
                          <>
                            <span className="text-ivory/35">·</span>
                            <span className="inline-flex items-center gap-1 normal-case tracking-normal text-ivory/85">
                              <Star className="h-3 w-3 text-gold" />
                              {hotel.ratingLabel}
                              {hotel.reviewSummary
                                ? ` (${hotel.reviewSummary})`
                                : ""}
                            </span>
                          </>
                        ) : null}
                      </div>
                      <h3 className="mt-3 font-geist text-2xl text-ivory sm:text-3xl">
                        {hotel.name}
                      </h3>
                      <p className="mt-3 text-sm leading-relaxed text-ivory/78">
                        {hotel.shortDescription || hotel.description}
                      </p>
                      {hotel.locationLine || hotel.address ? (
                        <p className="mt-4 flex items-start gap-2 text-xs text-ivory/68">
                          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold" />
                          <span>
                            {[hotel.locationLine, hotel.address]
                              .filter(Boolean)
                              .join(", ")}
                          </span>
                        </p>
                      ) : null}
                      {hotel.highlights.length > 0 ? (
                        <ul className="mt-4 flex flex-wrap gap-2">
                          {hotel.highlights.map((item) => (
                            <li
                              key={item}
                              className="rounded-full border border-white/12 bg-white/[0.05] px-3 py-1 text-[11px] text-ivory/80"
                            >
                              {item}
                            </li>
                          ))}
                        </ul>
                      ) : null}
                      <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
                        {hotel.websiteUrl ? (
                          <a
                            href={hotel.websiteUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-gold px-5 py-2.5 text-xs font-medium text-forest-night"
                          >
                            <span>Visit property</span>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </a>
                        ) : null}
                        {hotel.mapsUrl ? (
                          <a
                            href={hotel.mapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-white/20 bg-white/5 px-5 py-2.5 text-xs font-medium text-ivory"
                          >
                            <span>Open in Maps</span>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </a>
                        ) : null}
                        {hotel.phone ? (
                          <a
                            href={`tel:${hotel.phone.replace(/\s/g, "")}`}
                            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-white/20 bg-white/5 px-5 py-2.5 text-xs font-medium text-ivory"
                          >
                            <Phone className="h-3.5 w-3.5" />
                            <span>{hotel.phone}</span>
                          </a>
                        ) : null}
                      </div>
                    </div>
                  </TiltCard>

                  {hotel.gallery.length > 1 ? (
                    <div className="mt-4 grid gap-3 sm:grid-cols-3">
                      {hotel.gallery.slice(0, 3).map((image, imageIndex) => (
                        <RevealImage
                          key={`${hotel.slug}-${image.url}`}
                          className="overflow-hidden rounded-2xl border border-white/10"
                        >
                          <ParallaxMedia
                            distance={10 + imageIndex * 4}
                            className="relative aspect-[4/3]"
                          >
                            <Image
                              src={image.url}
                              alt={image.alt || hotel.name}
                              fill
                              sizes="(max-width: 640px) 33vw, 180px"
                              className="object-cover"
                            />
                          </ParallaxMedia>
                        </RevealImage>
                      ))}
                    </div>
                  ) : null}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <div className="mt-12 text-center">
        <Link
          href="/contact"
          className="inline-flex items-center gap-2 text-sm text-gold-champagne hover:text-gold"
        >
          <span>Hotel partner enquiries</span>
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>
    </section>
  );
}