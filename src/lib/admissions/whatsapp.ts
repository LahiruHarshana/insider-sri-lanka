import { siteConfig, buildWhatsAppUrl } from "@/content/site";

export interface WhatsAppNotificationResult {
  deliveryMode: "MANUAL_USER_ACTION";
  delivered: false;
  url: string;
  previewText: string;
}

export interface WhatsAppNotificationProvider {
  prepareMessage(
    recipientPhone: string | null,
    messageText: string
  ): WhatsAppNotificationResult;
}

/**
 * Sanitizes a phone number into digits-only international format for wa.me links.
 */
export function toWaMeDigits(phone: string): string {
  const cleaned = phone.replace(/[^\d]/g, "");
  if (cleaned.startsWith("0") && cleaned.length === 10) {
    return `94${cleaned.slice(1)}`;
  }
  return cleaned;
}

export function buildApplicantApplicationMessage(params: {
  referenceCode: string;
  fullName: string;
  courseTitle: string;
  batchLabel?: string | null;
}): string {
  const lines = [
    `Hello ${siteConfig.instituteName},`,
    "",
    `Application Reference: ${params.referenceCode}`,
    `Applicant Name: ${params.fullName}`,
    `Programme: ${params.courseTitle}`,
  ];
  if (params.batchLabel) {
    lines.push(`Selected Batch: ${params.batchLabel}`);
  }
  lines.push(
    "Current Status: NEW (Pending Manual Review)",
    "I have submitted my formal application online and would like to follow up on admissions."
  );
  return lines.join("\n");
}

export function buildEnrollmentInquiryWhatsAppMessage(params: {
  referenceCode?: string | null;
  fullName: string;
  age: number;
  employment: string;
  courseTitle: string;
  notes?: string | null;
  paymentSlipUrl: string;
}): string {
  const lines = ["New Enrollment Inquiry", ""];
  if (params.referenceCode) {
    lines.push(`Reference: ${params.referenceCode}`, "");
  }
  lines.push(
    `Full Name: ${params.fullName}`,
    `Age: ${params.age}`,
    `Employment: ${params.employment}`,
    `Course: ${params.courseTitle}`
  );
  if (params.notes && params.notes.trim().length > 0) {
    lines.push(`Notes: ${params.notes.trim()}`);
  }
  lines.push("", `Payment Slip: ${params.paymentSlipUrl}`);
  return lines.join("\n");
}

export function buildApplicantEnquiryMessage(params: {
  enquiryReference?: string | null;
  inquiryType: string;
  fullName: string;
  whatsappNumber: string;
  cityDistrict: string;
  courseTitle?: string | null;
  message?: string | null;
}): string {
  const lines = [`Hello ${siteConfig.instituteName},`, ""];
  if (params.enquiryReference) {
    lines.push(`Enquiry Reference: ${params.enquiryReference}`);
  }
  lines.push(
    `Enquiry Type: ${params.inquiryType}`,
    `Full Name: ${params.fullName}`,
    `WhatsApp Number: ${params.whatsappNumber}`,
    `City / District: ${params.cityDistrict}`
  );
  if (params.courseTitle) {
    lines.push(`Related Course: ${params.courseTitle}`);
  }
  if (params.message && params.message.trim().length > 0) {
    lines.push(`Message: ${params.message.trim()}`);
  }
  return lines.join("\n");
}

export function buildAdminApplicationReplyMessage(params: {
  referenceCode: string;
  applicantName: string;
  courseTitle: string;
  batchLabel?: string | null;
  status: string;
}): string {
  const lines = [
    `Hello ${params.applicantName},`,
    "",
    `Greetings from ${siteConfig.instituteName} Admissions Desk.`,
    `Regarding your application (${params.referenceCode}) for ${params.courseTitle}${params.batchLabel ? ` — ${params.batchLabel}` : ""}:`,
    `Current Application Status: ${params.status}.`,
    "",
    "Please let us know a convenient time to speak regarding the next steps.",
  ];
  return lines.join("\n");
}

export function buildAdminEnquiryReplyMessage(params: {
  enquiryReference: string;
  fullName: string;
  inquiryLabel: string;
  courseTitle?: string | null;
}): string {
  const lines = [
    `Hello ${params.fullName},`,
    "",
    `Thank you for contacting ${siteConfig.instituteName} (${params.enquiryReference}).`,
    `We are following up regarding your ${params.inquiryLabel}${params.courseTitle ? ` (${params.courseTitle})` : ""}.`,
    "",
    "How may our Enrolment Desk assist you further?",
  ];
  return lines.join("\n");
}

/**
 * Default WhatsApp link provider.
 * Generates an optional manual wa.me link without claiming automated delivery.
 */
export const manualWhatsAppProvider: WhatsAppNotificationProvider = {
  prepareMessage(recipientPhone: string | null, messageText: string) {
    const encoded = encodeURIComponent(messageText);
    const url = recipientPhone
      ? `https://wa.me/${toWaMeDigits(recipientPhone)}?text=${encoded}`
      : buildWhatsAppUrl(messageText);
    return {
      deliveryMode: "MANUAL_USER_ACTION",
      delivered: false,
      url,
      previewText: messageText,
    };
  },
};
