import { z } from "zod";

export const INQUIRY_TYPES = [
  "Eco-Tourism Course",
  "OTA Management Course",
  "Hospitality English Pathway",
  "Hotel Management Course",
  "General Course Enquiry",
  "Hotel Partner Early Interest",
] as const;

export const enquirySchema = z.object({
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
  inquirySelection: z
    .string()
    .trim()
    .min(1, "Please select an inquiry topic"),
  message: z
    .string()
    .trim()
    .max(1000, "Message must be under 1000 characters")
    .optional()
    .or(z.literal("")),
});

export type EnquiryInput = z.infer<typeof enquirySchema>;