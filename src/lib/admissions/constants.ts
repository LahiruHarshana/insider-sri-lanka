export const APPLICATION_STATUSES = [
  "NEW",
  "CONTACTED",
  "IN_REVIEW",
  "APPROVED",
  "REJECTED",
  "CANCELLED",
] as const;

export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];

/**
 * Central application status transition policy.
 * - Approval from NEW is disallowed until reviewed/contacted.
 * - APPROVED, REJECTED, and CANCELLED are terminal under normal workflow.
 */
export const APPLICATION_ALLOWED_TRANSITIONS: Record<
  ApplicationStatus,
  readonly ApplicationStatus[]
> = {
  NEW: ["CONTACTED", "IN_REVIEW", "REJECTED", "CANCELLED"],
  CONTACTED: ["IN_REVIEW", "APPROVED", "REJECTED", "CANCELLED"],
  IN_REVIEW: ["CONTACTED", "APPROVED", "REJECTED", "CANCELLED"],
  APPROVED: [],
  REJECTED: [],
  CANCELLED: [],
};

export const ENQUIRY_KINDS = [
  "STUDENT_COURSE_ENQUIRY",
  "GENERAL_ENQUIRY",
  "HOTEL_PARTNER_INTEREST",
] as const;

export type EnquiryKind = (typeof ENQUIRY_KINDS)[number];

export const ENQUIRY_STATUSES = [
  "NEW",
  "CONTACTED",
  "IN_PROGRESS",
  "RESOLVED",
  "CLOSED",
  "ARCHIVED",
] as const;

export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number];

export const ENQUIRY_ALLOWED_TRANSITIONS: Record<
  EnquiryStatus,
  readonly EnquiryStatus[]
> = {
  NEW: ["CONTACTED", "IN_PROGRESS", "RESOLVED", "CLOSED"],
  CONTACTED: ["IN_PROGRESS", "RESOLVED", "CLOSED"],
  IN_PROGRESS: ["CONTACTED", "RESOLVED", "CLOSED"],
  RESOLVED: ["IN_PROGRESS", "CLOSED", "ARCHIVED"],
  CLOSED: ["ARCHIVED"],
  ARCHIVED: [],
};

export const PUBLIC_INQUIRY_LABELS = [
  "Eco-Tourism Course",
  "OTA Management Course",
  "Hospitality English Pathway",
  "Hotel Management Course",
  "General Course Enquiry",
  "Hotel Partner Early Interest",
] as const;

export type PublicInquiryLabel = (typeof PUBLIC_INQUIRY_LABELS)[number];

export const COURSE_SLUG_TO_INQUIRY_LABEL: Partial<
  Record<string, PublicInquiryLabel>
> = {
  "professional-foundation-in-eco-tourism": "Eco-Tourism Course",
  "ota-management-for-hoteliers": "OTA Management Course",
  "hospitality-english-pathway": "Hospitality English Pathway",
  "hotel-management-for-hoteliers": "Hotel Management Course",
};

export function mapInquiryLabelToKind(label: PublicInquiryLabel): EnquiryKind {
  if (label === "Hotel Partner Early Interest") {
    return "HOTEL_PARTNER_INTEREST";
  }
  if (label === "General Course Enquiry") {
    return "GENERAL_ENQUIRY";
  }
  return "STUDENT_COURSE_ENQUIRY";
}

export function isValidApplicationTransition(
  from: ApplicationStatus,
  to: ApplicationStatus
): boolean {
  if (from === to) return false;
  return APPLICATION_ALLOWED_TRANSITIONS[from].includes(to);
}

export function isValidEnquiryTransition(
  from: EnquiryStatus,
  to: EnquiryStatus
): boolean {
  if (from === to) return false;
  return ENQUIRY_ALLOWED_TRANSITIONS[from].includes(to);
}
