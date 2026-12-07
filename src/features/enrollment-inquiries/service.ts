import mongoose from "mongoose";
import { connectToDatabase, isDatabaseConfigured } from "@/lib/db/connection";
import { CourseModel } from "@/models/Course";
import { EnrollmentInquiryModel } from "@/models/EnrollmentInquiry";
import { enforcePublicSubmissionRateLimit } from "@/lib/admissions/rate-limit";
import { generateEnrollmentInquiryReference } from "@/lib/admissions/references";
import {
  buildEnrollmentInquiryWhatsAppMessage,
  manualWhatsAppProvider,
} from "@/lib/admissions/whatsapp";
import { isTrustedPaymentSlipUrl } from "@/lib/cloudinary/upload";
import { publicEnrollmentInquirySubmitSchema } from "@/lib/validation/enrollment-inquiry";
import {
  ConfigurationError,
  ValidationError,
} from "@/lib/errors/app-error";
import { recordAuditLog } from "@/lib/services/audit.service";

export async function submitPublicEnrollmentInquiry(
  rawBody: unknown,
  meta: { ipAddress: string }
) {
  const parsed = publicEnrollmentInquirySubmitSchema.safeParse(rawBody);
  if (!parsed.success) {
    throw new ValidationError(
      parsed.error.issues[0]?.message ?? "Invalid enrollment inquiry."
    );
  }

  if (!isDatabaseConfigured()) {
    throw new ConfigurationError(
      "Enrollment inquiry persistence is temporarily unavailable. Please contact our Enrolment Desk via WhatsApp."
    );
  }

  const input = parsed.data;
  if (!isTrustedPaymentSlipUrl(input.paymentSlipUrl)) {
    throw new ValidationError("Payment slip URL is not valid.");
  }

  await connectToDatabase();
  await enforcePublicSubmissionRateLimit("enrollment_inquiry", meta.ipAddress);

  if (input.idempotencyKey) {
    const existing = await EnrollmentInquiryModel.findOne({
      idempotencyKey: input.idempotencyKey,
    }).lean();
    if (existing) {
      const preview = buildEnrollmentInquiryWhatsAppMessage({
        referenceCode: existing.referenceCode,
        fullName: existing.fullName,
        age: existing.age,
        employment: existing.employment,
        courseTitle: existing.courseTitle,
        notes: existing.notes,
        paymentSlipUrl: existing.paymentSlipUrl,
      });
      return {
        deduplicated: true,
        referenceCode: existing.referenceCode,
        courseTitle: existing.courseTitle,
        whatsapp: manualWhatsAppProvider.prepareMessage(null, preview),
      };
    }
  }

  if (!mongoose.isValidObjectId(input.courseId)) {
    throw new ValidationError("Selected programme reference is invalid.");
  }

  const course = await CourseModel.findOne({
    _id: input.courseId,
    publicationStatus: "PUBLISHED",
  })
    .select({ _id: 1, title: 1 })
    .lean();
  if (!course) {
    throw new ValidationError("Selected programme is not currently available.");
  }

  const referenceCode = generateEnrollmentInquiryReference();
  const created = await EnrollmentInquiryModel.create({
    referenceCode,
    fullName: input.fullName,
    age: input.age,
    employment: input.employment,
    courseId: course._id,
    courseTitle: course.title,
    paymentSlipUrl: input.paymentSlipUrl.trim(),
    paymentSlipPublicId: input.paymentSlipPublicId?.trim() ?? "",
    notes: input.notes,
    ...(input.idempotencyKey ? { idempotencyKey: input.idempotencyKey } : {}),
  });

  await recordAuditLog({
    adminId: null,
    adminEmail: "public_enrollee",
    action: "PUBLIC_ENROLLMENT_INQUIRY_SUBMITTED",
    resourceType: "EnrollmentInquiry",
    resourceId: created._id.toString(),
    metadata: {
      referenceCode,
      courseTitle: course.title,
    },
  });

  const previewText = buildEnrollmentInquiryWhatsAppMessage({
    referenceCode,
    fullName: input.fullName,
    age: input.age,
    employment: input.employment,
    courseTitle: course.title,
    notes: input.notes,
    paymentSlipUrl: input.paymentSlipUrl.trim(),
  });

  return {
    deduplicated: false,
    referenceCode,
    courseTitle: course.title,
    whatsapp: manualWhatsAppProvider.prepareMessage(null, previewText),
  };
}