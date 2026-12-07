import crypto from "node:crypto";

/**
 * Generates a collision-resistant, non-guessable Application Reference.
 * Format: INS-APP-<10 uppercase hex chars>
 */
export function generateApplicationReference(): string {
  const token = crypto.randomBytes(5).toString("hex").toUpperCase();
  return `INS-APP-${token}`;
}

/**
 * Generates a collision-resistant, non-guessable Enquiry Reference.
 * Format: INS-ENQ-<10 uppercase hex chars>
 */
export function generateEnquiryReference(): string {
  const token = crypto.randomBytes(5).toString("hex").toUpperCase();
  return `INS-ENQ-${token}`;
}

/**
 * Format: INS-ENR-<10 uppercase hex chars>
 */
export function generateEnrollmentInquiryReference(): string {
  const token = crypto.randomBytes(5).toString("hex").toUpperCase();
  return `INS-ENR-${token}`;
}

/**
 * Normalizes a WhatsApp / phone number while preserving international prefix.
 */
export function normalizePhoneNumber(input: string): string {
  const trimmed = input.trim().replace(/[^\d+]/g, "");
  if (trimmed.startsWith("00")) {
    return `+${trimmed.slice(2)}`;
  }
  if (trimmed.startsWith("0") && trimmed.length === 10) {
    return `+94${trimmed.slice(1)}`;
  }
  return trimmed;
}

/**
 * Formats a UTC Date in Asia/Colombo timezone for human-readable displays.
 */
export function formatColomboDateTime(date: Date | string | null): string {
  if (!date) return "Not scheduled";
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return "Invalid date";
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Colombo",
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(d);
}
