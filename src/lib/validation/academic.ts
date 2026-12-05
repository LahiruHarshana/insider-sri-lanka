import { z } from "zod";
import {
  BATCH_ALLOWED_TRANSITIONS,
  BATCH_STATUSES,
  CURRICULUM_TYPES,
  FEE_DISPLAY_MODES,
  type BatchStatus,
  type FeeDisplayMode,
} from "@/lib/academic/constants";

export function computeFeeLabel(
  mode: FeeDisplayMode,
  amount: number | null | undefined,
  customDescription?: string
): string {
  if (customDescription && customDescription.trim().length > 0) {
    return customDescription.trim();
  }
  if (mode === "FIXED_PRICE" && typeof amount === "number" && amount > 0) {
    return `Rs. ${amount.toLocaleString("en-US")}`;
  }
  if (mode === "ENQUIRE_FOR_FEE") {
    return "Fee available on enquiry";
  }
  return "Fee not confirmed — enquire";
}

export function isValidBatchTransition(
  from: BatchStatus,
  to: BatchStatus
): boolean {
  if (from === to) return true;
  return BATCH_ALLOWED_TRANSITIONS[from].includes(to);
}

export const courseModuleSchema = z.object({
  number: z.string().trim().min(1).max(16),
  title: z.string().trim().min(2, "Module title is required").max(180),
  summary: z.string().trim().min(2, "Module summary is required").max(1200),
  topics: z.array(z.string().trim().min(1).max(200)).default([]),
});

export const courseLevelSchema = z.object({
  levelCode: z.string().trim().min(1).max(40),
  title: z.string().trim().min(2).max(140),
  duration: z.string().trim().min(1).max(80),
  liveHours: z.string().trim().max(80).optional().default(""),
  practicalCamp: z.string().trim().min(1).max(120),
  feeDisplayMode: z.enum(FEE_DISPLAY_MODES).default("NOT_CONFIRMED"),
  feeAmount: z.number().positive().nullable().optional().default(null),
  feeLabel: z.string().trim().min(1).max(120),
  summary: z.string().trim().min(2).max(600),
});

const courseBaseSchema = z.object({
  title: z.string().trim().min(3, "Course title is required").max(180),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9-]+$/, "Slug must contain lowercase letters, numbers, and hyphens")
    .min(3)
    .max(140),
  shortDescription: z.string().trim().max(400).optional().default(""),
  description: z.string().trim().min(10, "Description is required").max(3000),
  academicDivision: z.string().trim().min(2, "Academic division is required").max(160),
  durationValue: z.number().int().positive().nullable().optional().default(null),
  durationUnit: z.string().trim().max(40).optional().default("Weeks"),
  duration: z.string().trim().min(1, "Duration is required").max(100),
  lectureHours: z.string().trim().max(80).optional().default(""),
  deliveryMode: z.string().trim().max(160).optional().default(""),
  targetAudience: z.string().trim().max(240).optional().default(""),
  outcomes: z.array(z.string().trim().min(1).max(300)).default([]),
  scheduleDays: z.string().trim().max(160).optional().default(""),
  sessionStartTime: z.string().trim().max(40).optional().default(""),
  sessionEndTime: z.string().trim().max(40).optional().default(""),
  timezone: z.string().trim().max(60).optional().default("Asia/Colombo"),
  schedule: z.string().trim().min(2, "Schedule is required").max(200),
  feeCurrency: z.string().trim().max(10).optional().default("LKR"),
  feeDisplayMode: z.enum(FEE_DISPLAY_MODES).default("NOT_CONFIRMED"),
  feeAmount: z.number().positive().nullable().optional().default(null),
  feeDescription: z.string().trim().max(120).optional().default(""),
  curriculumType: z.enum(CURRICULUM_TYPES).default("MODULES"),
  modules: z.array(courseModuleSchema).default([]),
  levels: z.array(courseLevelSchema).default([]),
  facultyRefs: z.array(z.string().trim()).default([]),
  imageAssetId: z.string().trim().nullable().optional().default(null),
  imageUrl: z.string().trim().max(500).optional().default(""),
  featured: z.boolean().default(true),
  displayOrder: z.number().int().min(0).default(0),
  seoTitle: z.string().trim().max(160).optional().default(""),
  seoDescription: z.string().trim().max(320).optional().default(""),
  ogImage: z.string().trim().max(500).optional().default(""),
});

export const courseCreateSchema = courseBaseSchema.superRefine((data, ctx) => {
  if (
    data.feeDisplayMode === "FIXED_PRICE" &&
    (data.feeAmount === null || data.feeAmount === undefined || data.feeAmount <= 0)
  ) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["feeAmount"],
      message: "Fixed price mode requires a positive LKR fee amount.",
    });
  }
});

export const courseUpdateSchema = courseBaseSchema.partial().extend({
  expectedRevision: z.number().int().min(1),
});

export const batchCreateSchema = z
  .object({
    courseId: z.string().trim().min(1, "Course selection is required"),
    batchName: z.string().trim().min(2, "Batch name is required").max(140),
    batchReference: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z0-9-]+$/, "Reference must use uppercase letters, numbers, and hyphens")
      .min(3)
      .max(60),
    startDate: z.string().trim().nullable().optional().default(null),
    endDate: z.string().trim().nullable().optional().default(null),
    applicationOpenDate: z.string().trim().nullable().optional().default(null),
    applicationCloseDate: z.string().trim().nullable().optional().default(null),
    schedule: z.string().trim().min(2, "Schedule is required").max(200),
    deliveryMode: z.string().trim().max(120).optional().default("Online & Practical"),
    capacity: z.number().int().positive("Capacity must be positive").nullable().optional().default(null),
    internalNotes: z.string().trim().max(1000).optional().default(""),
  })
  .superRefine((data, ctx) => {
    if (data.startDate && data.endDate) {
      if (new Date(data.endDate) < new Date(data.startDate)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["endDate"],
          message: "End date cannot precede start date.",
        });
      }
    }
    if (data.applicationOpenDate && data.applicationCloseDate) {
      if (new Date(data.applicationCloseDate) < new Date(data.applicationOpenDate)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["applicationCloseDate"],
          message: "Closing date cannot precede opening date.",
        });
      }
    }
  });

export const batchUpdateSchema = z
  .object({
    expectedRevision: z.number().int().min(1),
    batchName: z.string().trim().min(2).max(140).optional(),
    startDate: z.string().trim().nullable().optional(),
    endDate: z.string().trim().nullable().optional(),
    applicationOpenDate: z.string().trim().nullable().optional(),
    applicationCloseDate: z.string().trim().nullable().optional(),
    schedule: z.string().trim().min(2).max(200).optional(),
    deliveryMode: z.string().trim().max(120).optional(),
    capacity: z.number().int().positive().nullable().optional(),
    internalNotes: z.string().trim().max(1000).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.startDate && data.endDate) {
      if (new Date(data.endDate) < new Date(data.startDate)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["endDate"],
          message: "End date cannot precede start date.",
        });
      }
    }
    if (data.applicationOpenDate && data.applicationCloseDate) {
      if (new Date(data.applicationCloseDate) < new Date(data.applicationOpenDate)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["applicationCloseDate"],
          message: "Closing date cannot precede opening date.",
        });
      }
    }
  });

export const batchTransitionSchema = z.object({
  nextStatus: z.enum(BATCH_STATUSES),
  applicationsOpen: z.boolean().optional(),
});

export const facultyCreateSchema = z.object({
  name: z.string().trim().min(2, "Full name is required").max(160),
  professionalTitle: z.string().trim().max(160).optional().default(""),
  academicTitle: z.string().trim().min(2, "Academic title is required").max(160),
  shortBio: z.string().trim().max(400).optional().default(""),
  biography: z.string().trim().max(3000).optional().default(""),
  specialization: z.string().trim().min(2, "Specialization is required").max(200),
  specializations: z.array(z.string().trim().min(1).max(120)).default([]),
  qualifications: z.array(z.string().trim().min(1).max(200)).default([]),
  imageAssetId: z.string().trim().nullable().optional().default(null),
  portraitUrl: z.string().trim().max(500).optional().default(""),
  assignedCourses: z.array(z.string().trim()).default([]),
  displayOrder: z.number().int().min(0).default(0),
});

export const facultyUpdateSchema = facultyCreateSchema.partial().extend({
  expectedRevision: z.number().int().min(1),
});
