import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/db/connection";
import { HotelModel, type IHotel } from "@/models/Hotel";
import type { AdminSession } from "@/lib/auth/session";
import {
  hotelCreateSchema,
  hotelUpdateSchema,
} from "@/lib/validation/hotel";
import {
  AppError,
  ConflictError,
  ValidationError,
} from "@/lib/errors/app-error";
import { recordAuditLog } from "@/lib/services/audit.service";
import { revalidateHotelPublicPages } from "@/lib/cache/academic-revalidate";

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function buildHotelPublishedSnapshot(hotel: IHotel): Record<string, unknown> {
  return {
    id: hotel._id.toString(),
    slug: hotel.slug,
    name: hotel.name,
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
    highlights: hotel.highlights,
    heroImageUrl: hotel.heroImageUrl,
    cardImageUrl: hotel.cardImageUrl || hotel.heroImageUrl,
    gallery: hotel.gallery,
    featured: hotel.featured,
    displayOrder: hotel.displayOrder,
  };
}

export async function listAdminHotels(params: {
  page?: number;
  limit?: number;
  search?: string;
  status?: "DRAFT" | "PUBLISHED" | "ARCHIVED" | "ALL";
} = {}) {
  await connectToDatabase();
  const page = Math.max(1, params.page ?? 1);
  const limit = Math.min(50, Math.max(1, params.limit ?? 10));
  const skip = (page - 1) * limit;
  const filter: Record<string, unknown> = {};
  if (params.status && params.status !== "ALL") {
    filter.publicationStatus = params.status;
  }
  if (params.search?.trim()) {
    const safe = new RegExp(escapeRegex(params.search.trim()), "i");
    filter.$or = [{ name: safe }, { slug: safe }, { city: safe }];
  }
  const [items, total] = await Promise.all([
    HotelModel.find(filter)
      .sort({ displayOrder: 1, updatedAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    HotelModel.countDocuments(filter),
  ]);
  return {
    items,
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

export async function getAdminHotelById(id: string) {
  if (!mongoose.isValidObjectId(id)) {
    throw new ValidationError("Invalid hotel ID.");
  }
  await connectToDatabase();
  const hotel = await HotelModel.findById(id).lean();
  if (!hotel) {
    throw new AppError("Hotel not found.", "NOT_FOUND", 404);
  }
  return hotel;
}

export async function createHotel(rawInput: unknown, admin: AdminSession) {
  const parsed = hotelCreateSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new ValidationError(
      parsed.error.issues[0]?.message ?? "Invalid hotel payload."
    );
  }
  await connectToDatabase();
  const data = parsed.data;
  const duplicate = await HotelModel.exists({ slug: data.slug });
  if (duplicate) {
    throw new ConflictError(`A hotel with slug "${data.slug}" already exists.`);
  }
  const created = await HotelModel.create({
    ...data,
    websiteUrl: data.websiteUrl || "",
    mapsUrl: data.mapsUrl || "",
    cardImageUrl: data.cardImageUrl || data.heroImageUrl,
    publicationStatus: "DRAFT",
    revision: 1,
  });
  await recordAuditLog({
    adminId: admin.userId,
    adminEmail: admin.email,
    action: "HOTEL_CREATED",
    resourceType: "Hotel",
    resourceId: created._id.toString(),
    metadata: { slug: created.slug },
  });
  return created.toObject();
}

export async function updateHotel(
  id: string,
  rawInput: unknown,
  admin: AdminSession
) {
  const parsed = hotelUpdateSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new ValidationError(
      parsed.error.issues[0]?.message ?? "Invalid hotel update."
    );
  }
  if (!mongoose.isValidObjectId(id)) {
    throw new ValidationError("Invalid hotel ID.");
  }
  await connectToDatabase();
  const { expectedRevision, ...updates } = parsed.data;
  const existing = await HotelModel.findById(id);
  if (!existing) {
    throw new AppError("Hotel not found.", "NOT_FOUND", 404);
  }
  if (existing.revision !== expectedRevision) {
    throw new ConflictError("Concurrent update conflict detected.");
  }
  if (updates.slug && updates.slug !== existing.slug) {
    const taken = await HotelModel.exists({
      slug: updates.slug,
      _id: { $ne: existing._id },
    });
    if (taken) {
      throw new ConflictError(`Slug "${updates.slug}" is already in use.`);
    }
  }
  Object.assign(existing, updates);
  if (updates.cardImageUrl === "" && existing.heroImageUrl) {
    existing.cardImageUrl = existing.heroImageUrl;
  }
  existing.revision += 1;
  await existing.save();
  await recordAuditLog({
    adminId: admin.userId,
    adminEmail: admin.email,
    action: "HOTEL_UPDATED",
    resourceType: "Hotel",
    resourceId: id,
    metadata: { revision: existing.revision },
  });
  return existing.toObject();
}

export async function publishHotel(id: string, admin: AdminSession) {
  if (!mongoose.isValidObjectId(id)) {
    throw new ValidationError("Invalid hotel ID.");
  }
  await connectToDatabase();
  const hotel = await HotelModel.findById(id);
  if (!hotel) {
    throw new AppError("Hotel not found.", "NOT_FOUND", 404);
  }
  if (!hotel.name || !hotel.slug || !hotel.description || !hotel.city) {
    throw new ValidationError(
      "Name, slug, city, and description are required before publishing."
    );
  }
  if (!hotel.heroImageUrl && !hotel.cardImageUrl) {
    throw new ValidationError("Add a hero or card image before publishing.");
  }
  const snapshot = buildHotelPublishedSnapshot(hotel);
  hotel.publicationStatus = "PUBLISHED";
  hotel.publishedSnapshot = snapshot;
  hotel.publishedAt = new Date();
  hotel.revision += 1;
  await hotel.save();
  await recordAuditLog({
    adminId: admin.userId,
    adminEmail: admin.email,
    action: "HOTEL_PUBLISHED",
    resourceType: "Hotel",
    resourceId: id,
    metadata: { slug: hotel.slug },
  });
  revalidateHotelPublicPages();
  return hotel.toObject();
}

export async function archiveHotel(id: string, admin: AdminSession) {
  if (!mongoose.isValidObjectId(id)) {
    throw new ValidationError("Invalid hotel ID.");
  }
  await connectToDatabase();
  const updated = await HotelModel.findByIdAndUpdate(
    id,
    {
      $set: { publicationStatus: "ARCHIVED", publishedSnapshot: null },
      $inc: { revision: 1 },
    },
    { new: true }
  ).lean();
  if (!updated) {
    throw new AppError("Hotel not found.", "NOT_FOUND", 404);
  }
  await recordAuditLog({
    adminId: admin.userId,
    adminEmail: admin.email,
    action: "HOTEL_ARCHIVED",
    resourceType: "Hotel",
    resourceId: id,
    metadata: { slug: updated.slug },
  });
  revalidateHotelPublicPages();
  return updated;
}

export async function deleteHotel(id: string, admin: AdminSession) {
  if (!mongoose.isValidObjectId(id)) {
    throw new ValidationError("Invalid hotel ID.");
  }
  await connectToDatabase();
  const hotel = await HotelModel.findById(id).lean();
  if (!hotel) {
    throw new AppError("Hotel not found.", "NOT_FOUND", 404);
  }
  if (hotel.publicationStatus === "PUBLISHED") {
    throw new ValidationError(
      "Archive published hotels before deleting, or unpublish first."
    );
  }
  await HotelModel.deleteOne({ _id: hotel._id });
  await recordAuditLog({
    adminId: admin.userId,
    adminEmail: admin.email,
    action: "HOTEL_DELETED",
    resourceType: "Hotel",
    resourceId: id,
    metadata: { slug: hotel.slug },
  });
  revalidateHotelPublicPages();
  return { deleted: true };
}