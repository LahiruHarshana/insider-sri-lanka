import { managedHotelSeeds } from "@/content/hotel-seeds";
import type { PublishedHotel } from "@/types/hotels";

export interface CinematicStay {
  id: string;
  name: string;
  city: string;
  description: string;
  imageUrl: string;
  imageAlt: string;
  href: string;
  external: boolean;
  objectPosition: string;
  mobileObjectPosition?: string;
}

const FILM_STAYS: Array<{
  match: RegExp;
  name: string;
  city: string;
  imageUrl: string;
  imageAlt: string;
  objectPosition: string;
  mobileObjectPosition?: string;
}> = [
  {
    match: /magnolia/i,
    name: "Villa Magnolia",
    city: "Bandarawela",
    imageUrl: "/images/hotels/hotel-1.webp",
    imageAlt: "Villa Magnolia, a hillside garden villa in Bandarawela at sunset",
    objectPosition: "center 62%",
  },
  {
    match: /lavee/i,
    name: "Lavee Villa",
    city: "Ella",
    imageUrl: "/images/hotels/hotel-2.webp",
    imageAlt: "Lavee Villa, a modern villa set into misty green hills near Ella",
    objectPosition: "center 46%",
    mobileObjectPosition: "24% 92%",
  },
];

function linkFor(hotel: {
  websiteUrl?: string;
  mapsUrl?: string;
} | undefined): { href: string; external: boolean } {
  const website = hotel?.websiteUrl?.trim();
  if (website) return { href: website, external: true };
  const maps = hotel?.mapsUrl?.trim();
  if (maps) return { href: maps, external: true };
  return { href: "/about#managed-hotels", external: false };
}

function seedFor(name: string) {
  return managedHotelSeeds.find((hotel) =>
    hotel.name.toLowerCase().includes(name.toLowerCase().split(" ")[0] ?? "")
  );
}

export function cinematicStaysFromHotels(
  published: PublishedHotel[]
): CinematicStay[] {
  const used = new Set<string>();

  const featured = FILM_STAYS.map((shot) => {
    const hotel = published.find((item) => shot.match.test(item.name));
    if (hotel) used.add(hotel.slug);
    const seed = managedHotelSeeds.find((item) => shot.match.test(item.name));
    const link = linkFor(hotel ?? seed);
    return {
      id: hotel?.slug ?? shot.name.toLowerCase().replace(/\s+/g, "-"),
      name: shot.name,
      city: hotel?.city || seed?.city || shot.city,
      description:
        hotel?.shortDescription ||
        seed?.shortDescription ||
        "",
      imageUrl: shot.imageUrl,
      imageAlt: shot.imageAlt,
      href: link.href,
      external: link.external,
      objectPosition: shot.objectPosition,
      mobileObjectPosition: shot.mobileObjectPosition,
    };
  });

  const extras = published
    .filter((hotel) => !used.has(hotel.slug))
    .map((hotel) => {
      const seed = seedFor(hotel.name);
      const link = linkFor(hotel);
      const image =
        hotel.heroImageUrl || hotel.cardImageUrl || seed?.heroImageUrl || "";
      return {
        id: hotel.slug,
        name: hotel.name,
        city: hotel.city,
        description: hotel.shortDescription || seed?.shortDescription || "",
        imageUrl: image,
        imageAlt: hotel.name,
        href: link.href,
        external: link.external,
        objectPosition: "center center",
      };
    })
    .filter((stay) => stay.imageUrl);

  return [...featured, ...extras];
}
