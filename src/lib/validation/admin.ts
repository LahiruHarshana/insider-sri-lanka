import { z } from "zod";

export const ALLOWED_PAGE_SLUGS = ["home", "courses", "about", "contact"] as const;

export const cmsPageUpdateSchema = z.object({
  title: z.string().trim().min(2, "Title is required").max(160),
  draft: z.record(z.string(), z.unknown()),
  seoTitle: z.string().trim().max(160).optional(),
  seoDescription: z.string().trim().max(320).optional(),
});

export const siteSettingsUpdateSchema = z.object({
  brandName: z.string().trim().min(2).max(100),
  instituteName: z.string().trim().min(2).max(180),
  academicCenterName: z.string().trim().min(2).max(180),
  whatsappPrimary: z.string().trim().min(7).max(24),
  whatsappSecondary: z.string().trim().min(7).max(24),
  address: z.string().trim().min(5).max(240),
  seoTitle: z.string().trim().min(2).max(160),
  seoDescription: z.string().trim().min(10).max(320),
  regulatoryFooter: z.string().trim().min(10).max(500),
});

export const mediaRegisterSchema = z.object({
  publicId: z.string().trim().min(1).max(240),
  secureUrl: z.string().trim().url(),
  resourceType: z.enum(["image", "video", "raw"]).default("image"),
  width: z.number().int().min(0),
  height: z.number().int().min(0),
  fileSize: z.number().int().min(0),
  altText: z.string().trim().min(1, "Alt text is required").max(300),
});

export const mediaSignSchema = z.object({
  folder: z
    .string()
    .trim()
    .regex(
      /^insider-sri-lanka(\/[a-z0-9][a-z0-9_-]{0,40}){0,3}$/,
      "Folder must stay inside insider-sri-lanka"
    )
    .default("insider-sri-lanka"),
});
