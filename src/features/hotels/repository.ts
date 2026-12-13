import { connectToDatabase, isDatabaseConfigured } from "@/lib/db/connection";
import { asLocalWebp } from "@/lib/media/local-webp";
import { HotelModel } from "@/models/Hotel";
import type { PublishedHotel } from "@/types/hotels";

function mapSnapshotToPublishedHotel(
  snap: Record<string, unknown>
): PublishedHotel {
  const galleryRaw = Array.isArray(snap.gallery) ? snap.gallery : [];
  return {
    id: String(snap.id ?? ""),
    slug: String(snap.slug ?? ""),
    name: String(snap.name ?? ""),
    propertyType: String(snap.propertyType ?? "Hotel"),
    shortDescription: String(snap.shortDescription ?? ""),
    description: String(snap.description ?? ""),
    city: String(snap.city ?? ""),
    locationLine: String(snap.locationLine ?? ""),
    address: String(snap.address ?? ""),
    phone: String(snap.phone ?? ""),
    websiteUrl: String(snap.websiteUrl ?? ""),
    mapsUrl: String(snap.mapsUrl ?? ""),
    ratingLabel: String(snap.ratingLabel ?? ""),
    reviewSummary: String(snap.reviewSummary ?? ""),
    highlights: Array.isArray(snap.highlights)
      ? snap.highlights.map((h) => String(h))
      : [],
    heroImageUrl: asLocalWebp(String(snap.heroImageUrl ?? "")),
    cardImageUrl: asLocalWebp(String(snap.cardImageUrl ?? snap.heroImageUrl ?? "")),
    gallery: galleryRaw
      .map((item) => {
        if (!item || typeof item !== "object") return null;
        const row = item as Record<string, unknown>;
        const url = asLocalWebp(String(row.url ?? ""));
        if (!url) return null;
        return { url, alt: String(row.alt ?? "") };
      })
      .filter((item): item is { url: string; alt: string } => Boolean(item)),
    featured: Boolean(snap.featured),
    displayOrder: Number(snap.displayOrder ?? 0),
  };
}

export async function listPublishedHotels(): Promise<PublishedHotel[]> {
  if (!isDatabaseConfigured()) {
    return [];
  }
  try {
    await connectToDatabase();
    const docs = await HotelModel.find({
      publicationStatus: "PUBLISHED",
      publishedSnapshot: { $ne: null },
    })
      .sort({ displayOrder: 1, createdAt: 1 })
      .select("publishedSnapshot")
      .lean();

    return docs
      .map((doc) => doc.publishedSnapshot)
      .filter((snap): snap is Record<string, unknown> => Boolean(snap))
      .map(mapSnapshotToPublishedHotel)
      .filter((hotel) => hotel.slug && hotel.name);
  } catch {
    return [];
  }
}

export async function getPublishedHotelBySlug(
  slug: string
): Promise<PublishedHotel | null> {
  if (!isDatabaseConfigured()) {
    return null;
  }
  try {
    await connectToDatabase();
    const doc = await HotelModel.findOne({
      slug: slug.toLowerCase(),
      publicationStatus: "PUBLISHED",
      publishedSnapshot: { $ne: null },
    })
      .select("publishedSnapshot")
      .lean();
    if (!doc?.publishedSnapshot) return null;
    return mapSnapshotToPublishedHotel(
      doc.publishedSnapshot as Record<string, unknown>
    );
  } catch {
    return null;
  }
}