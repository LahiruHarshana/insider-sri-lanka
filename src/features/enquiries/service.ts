import mongoose from "mongoose";
import { connectToDatabase, isDatabaseConfigured } from "@/lib/db/connection";
import { EnquiryModel, type FollowUpContactMethod } from "@/models/Enquiry";
import { CourseModel } from "@/models/Course";
import {
  isValidEnquiryTransition,
  mapInquiryLabelToKind,
  type EnquiryStatus,
} from "@/lib/admissions/constants";
import {
  generateEnquiryReference,
  normalizePhoneNumber,
} from "@/lib/admissions/references";
import { enforcePublicSubmissionRateLimit } from "@/lib/admissions/rate-limit";
import {
  buildApplicantEnquiryMessage,
  manualWhatsAppProvider,
} from "@/lib/admissions/whatsapp";
import {
  enquiryFollowUpCreateSchema,
  enquiryFollowUpUpdateSchema,
  enquiryTransitionSchema,
  enquiryUpdateSchema,
  publicEnquirySubmitSchema,
} from "@/lib/validation/admissions";
import {
  ConfigurationError,
  ConflictError,
  ValidationError,
} from "@/lib/errors/app-error";
import { recordAuditLog } from "@/lib/services/audit.service";
import type { AdminSession } from "@/lib/auth/session";

export async function submitPublicEnquiry(
  rawBody: unknown,
  meta: { ipAddress: string }
) {
  const parsed = publicEnquirySubmitSchema.safeParse(rawBody);
  if (!parsed.success) {
    throw new ValidationError(
      parsed.error.issues[0]?.message ?? "Invalid enquiry submission."
    );
  }

  if (!isDatabaseConfigured()) {
    throw new ConfigurationError(
      "Enquiry persistence is temporarily unavailable. Your enquiry was not saved — please contact our Enrolment Desk via WhatsApp."
    );
  }

  const input = parsed.data;
  await connectToDatabase();
  await enforcePublicSubmissionRateLimit("enquiry", meta.ipAddress);

  if (input.idempotencyKey) {
    const existing = await EnquiryModel.findOne({
      idempotencyKey: input.idempotencyKey,
    })
      .populate("courseId", "title")
      .lean();
    if (existing) {
      const courseDoc = existing.courseId as unknown as { title?: string } | null;
      const preview = buildApplicantEnquiryMessage({
        enquiryReference: existing.enquiryReference,
        inquiryType: existing.inquiryLabel,
        fullName: existing.fullName,
        whatsappNumber: existing.whatsappNumber,
        cityDistrict: existing.cityDistrict,
        courseTitle: courseDoc?.title ?? null,
        message: existing.message,
      });
      return {
        deduplicated: true,
        enquiryReference: existing.enquiryReference,
        status: existing.status,
        inquiryLabel: existing.inquiryLabel,
        whatsapp: manualWhatsAppProvider.prepareMessage(null, preview),
      };
    }
  }

  let courseObjectId: mongoose.Types.ObjectId | null = null;
  let courseTitle: string | null = null;
  if (input.courseId) {
    if (!mongoose.isValidObjectId(input.courseId)) {
      throw new ValidationError("Selected course reference is invalid.");
    }
    const course = await CourseModel.findOne({
      _id: input.courseId,
      publicationStatus: "PUBLISHED",
    })
      .select({ _id: 1, title: 1 })
      .lean();
    if (!course) {
      throw new ValidationError("Selected course is not currently available.");
    }
    courseObjectId = course._id;
    courseTitle = course.title;
  }

  const normalizedPhone = normalizePhoneNumber(input.whatsappNumber);
  const enquiryReference = generateEnquiryReference();

  const created = await EnquiryModel.create({
    enquiryReference,
    inquiryType: mapInquiryLabelToKind(input.inquiryType),
    inquiryLabel: input.inquiryType,
    courseId: courseObjectId,
    fullName: input.fullName,
    whatsappNumber: normalizedPhone,
    cityDistrict: input.cityDistrict,
    message: input.message,
    status: "NEW",
    internalNotes: "",
    ...(input.idempotencyKey ? { idempotencyKey: input.idempotencyKey } : {}),
    statusHistory: [
      {
        fromStatus: null,
        toStatus: "NEW",
        changedBy: null,
        changedByEmail: "public_enquirer",
        note: "Submitted via public enquiry form",
        changedAt: new Date(),
      },
    ],
    revision: 1,
  });

  await recordAuditLog({
    adminId: null,
    adminEmail: "public_enquirer",
    action: "PUBLIC_ENQUIRY_SUBMITTED",
    resourceType: "Enquiry",
    resourceId: created._id.toString(),
    metadata: {
      enquiryReference,
      inquiryType: created.inquiryType,
    },
  });

  const previewText = buildApplicantEnquiryMessage({
    enquiryReference,
    inquiryType: input.inquiryType,
    fullName: input.fullName,
    whatsappNumber: normalizedPhone,
    cityDistrict: input.cityDistrict,
    courseTitle,
    message: input.message,
  });

  return {
    deduplicated: false,
    enquiryReference,
    status: created.status,
    inquiryLabel: created.inquiryLabel,
    whatsapp: manualWhatsAppProvider.prepareMessage(null, previewText),
  };
}

export async function listAdminEnquiries(params: {
  page?: number;
  limit?: number;
  search?: string;
  status?: EnquiryStatus | "ALL";
  overdueOnly?: boolean;
}) {
  if (!isDatabaseConfigured()) {
    throw new ConfigurationError("MONGODB_URI is not configured.");
  }
  await connectToDatabase();

  const page = Math.max(1, params.page ?? 1);
  const limit = Math.min(50, Math.max(1, params.limit ?? 15));
  const skip = (page - 1) * limit;

  const filter: Record<string, unknown> = {};
  if (params.status && params.status !== "ALL") {
    filter.status = params.status;
  }
  if (params.overdueOnly) {
    filter.nextFollowUpAt = { $ne: null, $lt: new Date() };
    filter.status = { $nin: ["RESOLVED", "CLOSED", "ARCHIVED"] };
  }
  if (params.search && params.search.trim().length > 0) {
    const escaped = params.search
      .trim()
      .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const safeRegex = new RegExp(escaped, "i");
    filter.$or = [
      { enquiryReference: safeRegex },
      { fullName: safeRegex },
      { whatsappNumber: safeRegex },
      { cityDistrict: safeRegex },
      { inquiryLabel: safeRegex },
    ];
  }

  const [items, total] = await Promise.all([
    EnquiryModel.find(filter)
      .populate("courseId", "title slug")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    EnquiryModel.countDocuments(filter),
  ]);

  return {
    items,
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

export async function getAdminEnquiryById(id: string) {
  if (!isDatabaseConfigured()) {
    throw new ConfigurationError("MONGODB_URI is not configured.");
  }
  if (!mongoose.isValidObjectId(id)) {
    throw new ValidationError("Invalid enquiry ID.");
  }
  await connectToDatabase();
  const doc = await EnquiryModel.findById(id)
    .populate("courseId", "title slug")
    .lean();
  if (!doc) {
    throw new ValidationError("Enquiry not found.");
  }
  return doc;
}

export async function updateAdminEnquiry(
  id: string,
  rawBody: unknown,
  admin: AdminSession
) {
  if (!isDatabaseConfigured()) {
    throw new ConfigurationError("MONGODB_URI is not configured.");
  }
  if (!mongoose.isValidObjectId(id)) {
    throw new ValidationError("Invalid enquiry ID.");
  }
  const parsed = enquiryUpdateSchema.safeParse(rawBody);
  if (!parsed.success) {
    throw new ValidationError(
      parsed.error.issues[0]?.message ?? "Invalid enquiry update payload."
    );
  }

  await connectToDatabase();
  const updateSet: Record<string, unknown> = {};
  if (parsed.data.internalNotes !== undefined) {
    updateSet.internalNotes = parsed.data.internalNotes;
  }
  if (parsed.data.nextFollowUpAt !== undefined) {
    updateSet.nextFollowUpAt = parsed.data.nextFollowUpAt
      ? new Date(parsed.data.nextFollowUpAt)
      : null;
  }

  const updated = await EnquiryModel.findOneAndUpdate(
    { _id: id, revision: parsed.data.expectedRevision },
    { $set: updateSet, $inc: { revision: 1 } },
    { new: true }
  )
    .populate("courseId", "title slug")
    .lean();

  if (!updated) {
    const exists = await EnquiryModel.exists({ _id: id });
    if (!exists) throw new ValidationError("Enquiry not found.");
    throw new ConflictError(
      "Enquiry was modified by another session. Refresh and retry."
    );
  }

  await recordAuditLog({
    adminId: admin.userId,
    adminEmail: admin.email,
    action: "ENQUIRY_UPDATED",
    resourceType: "Enquiry",
    resourceId: id,
    metadata: { enquiryReference: updated.enquiryReference },
  });

  return updated;
}

export async function transitionEnquiryStatus(
  id: string,
  rawBody: unknown,
  admin: AdminSession
) {
  if (!isDatabaseConfigured()) {
    throw new ConfigurationError("MONGODB_URI is not configured.");
  }
  if (!mongoose.isValidObjectId(id)) {
    throw new ValidationError("Invalid enquiry ID.");
  }
  const parsed = enquiryTransitionSchema.safeParse(rawBody);
  if (!parsed.success) {
    throw new ValidationError(
      parsed.error.issues[0]?.message ?? "Invalid transition payload."
    );
  }

  await connectToDatabase();
  const doc = await EnquiryModel.findById(id);
  if (!doc) {
    throw new ValidationError("Enquiry not found.");
  }

  if (
    parsed.data.expectedRevision &&
    doc.revision !== parsed.data.expectedRevision
  ) {
    throw new ConflictError(
      "Enquiry was modified by another session. Refresh and retry."
    );
  }

  if (!isValidEnquiryTransition(doc.status, parsed.data.nextStatus)) {
    throw new ValidationError(
      `Transition from ${doc.status} to ${parsed.data.nextStatus} is not permitted.`
    );
  }

  const fromStatus = doc.status;
  doc.status = parsed.data.nextStatus;
  if (parsed.data.nextStatus === "CONTACTED") {
    doc.lastContactedAt = new Date();
  }
  if (
    parsed.data.nextStatus === "RESOLVED" ||
    parsed.data.nextStatus === "CLOSED"
  ) {
    doc.nextFollowUpAt = null;
  }
  doc.assignedAdminId = new mongoose.Types.ObjectId(admin.userId);
  doc.statusHistory.push({
    fromStatus,
    toStatus: parsed.data.nextStatus,
    changedBy: new mongoose.Types.ObjectId(admin.userId),
    changedByEmail: admin.email,
    note: parsed.data.note,
    changedAt: new Date(),
  });
  doc.revision += 1;
  await doc.save();

  await recordAuditLog({
    adminId: admin.userId,
    adminEmail: admin.email,
    action:
      parsed.data.nextStatus === "CLOSED"
        ? "ENQUIRY_CLOSED"
        : "ENQUIRY_STATUS_CHANGED",
    resourceType: "Enquiry",
    resourceId: id,
    metadata: {
      enquiryReference: doc.enquiryReference,
      fromStatus,
      toStatus: doc.status,
    },
  });

  return doc.toObject();
}

export async function addEnquiryFollowUp(
  id: string,
  rawBody: unknown,
  admin: AdminSession
) {
  if (!isDatabaseConfigured()) {
    throw new ConfigurationError("MONGODB_URI is not configured.");
  }
  if (!mongoose.isValidObjectId(id)) {
    throw new ValidationError("Invalid enquiry ID.");
  }
  const parsed = enquiryFollowUpCreateSchema.safeParse(rawBody);
  if (!parsed.success) {
    throw new ValidationError(
      parsed.error.issues[0]?.message ?? "Invalid follow-up payload."
    );
  }

  await connectToDatabase();
  const doc = await EnquiryModel.findById(id);
  if (!doc) {
    throw new ValidationError("Enquiry not found.");
  }

  const now = new Date();
  const scheduledFor = parsed.data.scheduledFor
    ? new Date(parsed.data.scheduledFor)
    : null;
  if (scheduledFor && Number.isNaN(scheduledFor.getTime())) {
    throw new ValidationError("Invalid follow-up date/time.");
  }

  doc.followUps.push({
    _id: new mongoose.Types.ObjectId(),
    note: parsed.data.note,
    contactMethod: parsed.data.contactMethod as FollowUpContactMethod,
    outcome: parsed.data.outcome,
    scheduledFor,
    completedAt: parsed.data.markCompleted ? now : null,
    createdBy: new mongoose.Types.ObjectId(admin.userId),
    createdByEmail: admin.email,
    createdAt: now,
  });

  if (parsed.data.contactMethod !== "INTERNAL_NOTE") {
    doc.lastContactedAt = now;
  }
  if (scheduledFor && !parsed.data.markCompleted) {
    doc.nextFollowUpAt = scheduledFor;
  }
  doc.assignedAdminId = new mongoose.Types.ObjectId(admin.userId);
  doc.revision += 1;
  await doc.save();

  await recordAuditLog({
    adminId: admin.userId,
    adminEmail: admin.email,
    action: "ENQUIRY_FOLLOWUP_CREATED",
    resourceType: "Enquiry",
    resourceId: id,
    metadata: {
      enquiryReference: doc.enquiryReference,
      contactMethod: parsed.data.contactMethod,
    },
  });

  return doc.toObject();
}

export async function updateEnquiryFollowUp(
  id: string,
  followUpId: string,
  rawBody: unknown,
  admin: AdminSession
) {
  if (!isDatabaseConfigured()) {
    throw new ConfigurationError("MONGODB_URI is not configured.");
  }
  if (
    !mongoose.isValidObjectId(id) ||
    !mongoose.isValidObjectId(followUpId)
  ) {
    throw new ValidationError("Invalid enquiry or follow-up ID.");
  }
  const parsed = enquiryFollowUpUpdateSchema.safeParse(rawBody);
  if (!parsed.success) {
    throw new ValidationError(
      parsed.error.issues[0]?.message ?? "Invalid follow-up update."
    );
  }

  await connectToDatabase();
  const doc = await EnquiryModel.findById(id);
  if (!doc) {
    throw new ValidationError("Enquiry not found.");
  }

  const item = doc.followUps.find(
    (entry) => entry._id.toString() === followUpId
  );
  if (!item) {
    throw new ValidationError("Follow-up entry not found.");
  }

  if (parsed.data.completed !== undefined) {
    item.completedAt = parsed.data.completed ? new Date() : null;
    if (
      parsed.data.completed &&
      doc.nextFollowUpAt &&
      item.scheduledFor &&
      doc.nextFollowUpAt.getTime() === item.scheduledFor.getTime()
    ) {
      doc.nextFollowUpAt = null;
    }
  }
  if (parsed.data.outcome !== undefined) {
    item.outcome = parsed.data.outcome;
  }
  if (parsed.data.note !== undefined) {
    item.note = parsed.data.note;
  }

  doc.revision += 1;
  await doc.save();

  await recordAuditLog({
    adminId: admin.userId,
    adminEmail: admin.email,
    action: parsed.data.completed
      ? "ENQUIRY_FOLLOWUP_COMPLETED"
      : "ENQUIRY_FOLLOWUP_UPDATED",
    resourceType: "Enquiry",
    resourceId: id,
    metadata: {
      enquiryReference: doc.enquiryReference,
      followUpId,
    },
  });

  return doc.toObject();
}
