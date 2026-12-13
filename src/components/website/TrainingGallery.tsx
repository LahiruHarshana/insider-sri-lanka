import Image from "next/image";
import { Camera } from "lucide-react";
import { RevealWords } from "@/components/motion/RevealWords";
import { TiltCard } from "@/components/motion/TiltCard";

interface GalleryItem {
  src: string;
  title: string;
  category: string;
}

const trainingGalleryItems: GalleryItem[] = [
  {
    src: "/images1/hotel-management-cause/WhatsApp Image 2026-08-08 at 1.09.44 PM.webp",
    title: "Culinary Kitchen Practicals",
    category: "Food Production",
  },
  {
    src: "/images1/hotel-management-cause/503502849_122125758674829722_1702584939242948290_n.webp",
    title: "Dining & Table Service Etiquette",
    category: "Food & Beverage",
  },
  {
    src: "/images1/hotel-management-cause/WhatsApp Image 2026-08-08 at 1.09.52 PM.webp",
    title: "Front Office & Reception Operations",
    category: "Guest Relations",
  },
  {
    src: "/images1/hotel-management-cause/WhatsApp Image 2026-08-08 at 1.09.35 PM.webp",
    title: "Housekeeping & Room Presentation",
    category: "Accommodation Ops",
  },
  {
    src: "/images1/hotel-management-cause/500015613_122124366338829722_7689081866861285799_n.webp",
    title: "Beverage & Bar Operations",
    category: "Hospitality Service",
  },
  {
    src: "/images1/hotel-management-cause/503634735_122125758428829722_1943811920230512314_n.webp",
    title: "Guest Lounge Communication Briefing",
    category: "Service English",
  },
  {
    src: "/images1/hotel-management-cause/503606217_122125758560829722_6932149369640580734_n.webp",
    title: "Hotel Industry Field Exposure",
    category: "Industry Visit",
  },
  {
    src: "/images1/hotel-management-cause/WhatsApp Image 2026-08-08 at 1.09.31 PM.webp",
    title: "Interactive Classroom Seminar",
    category: "Hospitality Management",
  },
  {
    src: "/images1/hotel-management-cause/WhatsApp Image 2026-08-08 at 1.09.45 PM.webp",
    title: "Hospitality Student Cohort",
    category: "Campus Training",
  },
  {
    src: "/images1/hotel-management-cause/WhatsApp Image 2026-08-08 at 1.09.47 PM.webp",
    title: "Faculty & Student Cohort",
    category: "Practical Orientation",
  },
  {
    src: "/images1/hotel-management-cause/WhatsApp Image 2026-08-08 at 1.09.53 PM.webp",
    title: "Certificate Award Ceremony 2024 — 1st Batch",
    category: "Graduation",
  },
  {
    src: "/images1/eco-managment-cause/DSC02899.webp",
    title: "Eco-Tourism Field Workshop Cohort",
    category: "Eco-Tourism",
  },
];

export function TrainingGallery() {
  return (
    <section className="relative z-10 border-t border-white/10 px-5 py-16 sm:px-8 lg:px-12 lg:py-24">
      <div className="max-w-2xl">
        <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-gold/35 bg-gold/10 px-3.5 py-1.5 text-xs font-medium text-ivory/90">
          <Camera className="h-3.5 w-3.5 text-gold" />
          <span>Practical Training &amp; Cohorts</span>
        </span>
        <h2 className="font-geist text-3xl leading-[1.1] text-ivory sm:text-4xl lg:text-5xl">
          <RevealWords
            text="Real moments from our hospitality cohorts."
            highlight="hospitality cohorts."
            highlightClassName="text-gold-champagne"
          />
        </h2>
        <p className="mt-4 text-sm leading-relaxed text-ivory/70 sm:text-[15px]">
          Hands-on culinary, food &amp; beverage, housekeeping, front office,
          and eco-tourism field workshops conducted with our students and
          instructors.
        </p>
      </div>

      <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {trainingGalleryItems.map((item) => (
          <TiltCard key={item.src} maxTilt={2.5} className="flex min-w-0">
            <figure className="glass-panel group flex w-full flex-col overflow-hidden rounded-2xl p-3 transition-all duration-300 hover:bg-white/[0.11]">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-forest-night">
                <Image
                  src={item.src}
                  alt={item.title}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <figcaption className="px-1.5 pt-3 pb-1">
                <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-gold-champagne">
                  {item.category}
                </p>
                <p className="mt-0.5 font-geist text-lg leading-snug text-ivory">
                  {item.title}
                </p>
              </figcaption>
            </figure>
          </TiltCard>
        ))}
      </div>
    </section>
  );
}
