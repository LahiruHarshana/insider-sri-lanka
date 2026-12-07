import { z } from "zod";

const paymentSlipUrlSchema = z
  .string()
  .trim()
  .url("Payment slip URL is invalid.")
  .max(500)
  .refine(
    (url) => url.startsWith("https://res.cloudinary.com/"),
    "Payment slip must be uploaded through the enrollment form."
  );

export const publicEnrollmentInquirySubmitSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Please enter your full name")
    .max(140, "Name is too long"),
  age: z.coerce
    .number()
    .int("Age must be a whole number")
    .min(15, "Age must be at least 15")
    .max(80, "Age must be 80 or under"),
  employment: z
    .string()
    .trim()
    .min(2, "Please enter your employment or occupation")
    .max(160, "Employment description is too long"),
  courseId: z.string().trim().min(12, "Please select a programme"),
  paymentSlipUrl: paymentSlipUrlSchema,
  paymentSlipPublicId: z.string().trim().max(200).optional().default(""),
  notes: z
    .string()
    .trim()
    .max(1500, "Notes must be under 1500 characters")
    .optional()
    .default(""),
  idempotencyKey: z.string().trim().min(8).max(120).optional(),
});

export type PublicEnrollmentInquirySubmitInput = z.infer<
  typeof publicEnrollmentInquirySubmitSchema
>;