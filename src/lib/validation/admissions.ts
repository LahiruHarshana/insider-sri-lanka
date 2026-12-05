import { z } from "zod";
import {
  APPLICATION_STATUSES,
  ENQUIRY_STATUSES,
  PUBLIC_INQUIRY_LABELS,
} from "@/lib/admissions/constants";

export const publicEnquirySubmitSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Please enter your full name")
    .max(120, "Name is too long"),
  whatsappNumber: z
    .string()
    .trim()
    .min(7, "Please enter a valid WhatsApp number")
    .max(24, "Phone number is too long"),
  cityDistrict: z
    .string()
    .trim()
    .min(2, "Please enter your city or district")
    .max(80, "City / district is too long"),
  inquiryType: z.enum(PUBLIC_INQUIRY_LABELS, {
    message: "Please select an inquiry type",
  }),
  courseId: z.string().trim().optional().nullable().default(null),
  message: z
    .string()
    .trim()
    .max(1000, "Message must be under 1000 characters")
    .optional()
    .default(""),
  idempotencyKey: z.string().trim().min(8).max(120).optional(),
});

export type PublicEnquirySubmitInput = z.infer<typeof publicEnquirySubmitSchema>;

export const publicApplicationSubmitSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Please enter your full name")
    .max(140, "Full name is too long"),
  whatsappNumber: z
    .string()
    .trim()
    .min(7, "Please enter a valid WhatsApp number")
    .max(24, "WhatsApp number is too long"),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address")
    .max(160)
    .optional()
    .or(z.literal("")),
  cityDistrict: z
    .string()
    .trim()
    .min(2, "Please enter your city or district")
    .max(100, "City / district is too long"),
  courseId: z.string().trim().min(12, "Please select a programme"),
  batchId: z.string().trim().optional().nullable().default(null),
  message: z
    .string()
    .trim()
    .max(1500, "Supporting message must be under 1500 characters")
    .optional()
    .default(""),
  privacyAcknowledged: z.literal(true, {
    message: "Please acknowledge the applicant privacy notice",
  }),
  accuracyConfirmed: z.literal(true, {
    message: "Please confirm that your submitted details are accurate",
  }),
  idempotencyKey: z.string().trim().min(8).max(120).optional(),
});

export type PublicApplicationSubmitInput = z.infer<
  typeof publicApplicationSubmitSchema
>;

export const applicationTransitionSchema = z.object({
  nextStatus: z.enum(APPLICATION_STATUSES),
  decisionNote: z.string().trim().max(1000).optional().default(""),
  expectedRevision: z.number().int().min(1).optional(),
});

export const applicationUpdateSchema = z.object({
  expectedRevision: z.number().int().min(1),
  internalNotes: z.string().trim().max(4000).optional(),
});

export const applicationNoteSchema = z.object({
  note: z.string().trim().min(1, "Note cannot be empty").max(2000),
  expectedRevision: z.number().int().min(1).optional(),
});

export const enquiryTransitionSchema = z.object({
  nextStatus: z.enum(ENQUIRY_STATUSES),
  note: z.string().trim().max(1000).optional().default(""),
  expectedRevision: z.number().int().min(1).optional(),
});

export const enquiryUpdateSchema = z.object({
  expectedRevision: z.number().int().min(1),
  internalNotes: z.string().trim().max(4000).optional(),
  nextFollowUpAt: z.string().trim().nullable().optional(),
});

export const enquiryFollowUpCreateSchema = z.object({
  note: z.string().trim().min(2, "Follow-up note is required").max(1500),
  contactMethod: z
    .enum(["WHATSAPP", "PHONE_CALL", "EMAIL", "IN_PERSON", "INTERNAL_NOTE"])
    .default("WHATSAPP"),
  outcome: z.string().trim().max(300).optional().default(""),
  scheduledFor: z.string().trim().nullable().optional().default(null),
  markCompleted: z.boolean().optional().default(false),
});

export const enquiryFollowUpUpdateSchema = z.object({
  completed: z.boolean().optional(),
  outcome: z.string().trim().max(300).optional(),
  note: z.string().trim().min(2).max(1500).optional(),
});
