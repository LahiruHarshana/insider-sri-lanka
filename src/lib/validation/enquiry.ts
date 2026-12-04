import { z } from "zod";

export const enquirySchema = z.object({
  fullName: z.string().trim().min(2, "Please enter your full name").max(120),
  phone: z
    .string()
    .trim()
    .min(7, "Please enter a valid contact number")
    .max(24),
  email: z.string().trim().email("Please enter a valid email").optional().or(z.literal("")),
  programSlug: z.string().trim().optional(),
  message: z.string().trim().min(10, "Please share a brief enquiry").max(1500),
});

export type EnquiryInput = z.infer<typeof enquirySchema>;
