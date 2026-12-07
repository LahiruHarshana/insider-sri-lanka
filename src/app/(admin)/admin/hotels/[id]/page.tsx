import type { Metadata } from "next";
import { notFound } from "next/navigation";
import mongoose from "mongoose";
import { requireSuperAdmin } from "@/lib/auth/session";
import { connectToDatabase, isDatabaseConfigured } from "@/lib/db/connection";
import { HotelModel } from "@/models/Hotel";
import { AdminWorkspaceShell } from "@/components/admin/AdminWorkspaceShell";
import { HotelFormClient } from "@/components/admin/hotels/HotelFormClient";

export const metadata: Metadata = {
  title: "Edit Hotel | Insider Sri Lanka Admin",
  robots: { index: false, follow: false },
};

export default async function AdminEditHotelPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const admin = await requireSuperAdmin();
  const { id } = await params;

  if (!isDatabaseConfigured() || !mongoose.isValidObjectId(id)) {
    notFound();
  }

  await connectToDatabase();
  const hotel = await HotelModel.findById(id).lean();
  if (!hotel) notFound();

  return (
    <AdminWorkspaceShell
      admin={admin}
      title={hotel.name}
      subtitle={`/${hotel.slug}`}
    >
      <HotelFormClient
        mode="edit"
        initialData={{
          id: hotel._id.toString(),
          name: hotel.name,
          slug: hotel.slug,
          propertyType: hotel.propertyType,
          shortDescription: hotel.shortDescription,
          description: hotel.description,
          city: hotel.city,
          locationLine: hotel.locationLine,
          address: hotel.address,
          phone: hotel.phone,
          websiteUrl: hotel.websiteUrl,
          mapsUrl: hotel.mapsUrl,
          ratingLabel: hotel.ratingLabel,
          reviewSummary: hotel.reviewSummary,
          highlights: hotel.highlights ?? [],
          heroImageUrl: hotel.heroImageUrl,
          cardImageUrl: hotel.cardImageUrl,
          gallery: hotel.gallery ?? [],
          featured: hotel.featured,
          displayOrder: hotel.displayOrder,
          publicationStatus: hotel.publicationStatus,
          revision: hotel.revision,
        }}
      />
    </AdminWorkspaceShell>
  );
}