import { z } from "zod";

const imagePathOrUrlSchema = z
  .string()
  .trim()
  .min(1, "Image URL is required")
  .max(500)
  .refine(
    (value) => value.startsWith("/") || /^https?:\/\//i.test(value),
    "Image path must start with / or be an absolute URL"
  );

export const hotelGalleryImageSchema = z.object({
  url: imagePathOrUrlSchema,
  alt: z.string().trim().max(200).optional().default(""),
});

export const hotelCreateSchema = z.object({
  name: z.string().trim().min(2, "Hotel name is required").max(180),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9-]+$/, "Slug must use lowercase letters, numbers, and hyphens")
    .min(3)
    .max(140),
  propertyType: z.string().trim().min(2).max(80).default("Hotel"),
  shortDescription: z.string().trim().max(400).optional().default(""),
  description: z.string().trim().min(10, "Description is required").max(4000),
  city: z.string().trim().min(2, "City is required").max(120),
  locationLine: z.string().trim().max(200).optional().default(""),
  address: z.string().trim().max(300).optional().default(""),
  phone: z.string().trim().max(40).optional().default(""),
  websiteUrl: z
    .string()
    .trim()
    .url("Website URL is invalid")
    .max(300)
    .optional()
    .or(z.literal("")),
  mapsUrl: z
    .string()
    .trim()
    .url("Maps URL is invalid")
    .max(500)
    .optional()
    .or(z.literal("")),
  ratingLabel: z.string().trim().max(20).optional().default(""),
  reviewSummary: z.string().trim().max(120).optional().default(""),
  highlights: z.array(z.string().trim().min(1).max(120)).default([]),
  heroImageUrl: imagePathOrUrlSchema.optional().or(z.literal("")).default(""),
  cardImageUrl: imagePathOrUrlSchema.optional().or(z.literal("")).default(""),
  gallery: z.array(hotelGalleryImageSchema).default([]),
  featured: z.boolean().default(true),
  displayOrder: z.coerce.number().int().min(0).max(999).default(0),
});

export const hotelUpdateSchema = hotelCreateSchema.partial().extend({
  expectedRevision: z.number().int().min(1),
});

export type HotelCreateInput = z.infer<typeof hotelCreateSchema>;
export type HotelUpdateInput = z.infer<typeof hotelUpdateSchema>;