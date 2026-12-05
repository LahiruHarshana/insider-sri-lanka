import mongoose from "mongoose";
import { connectToDatabase, isDatabaseConfigured } from "@/lib/db/connection";
import { ApplicationModel, type IApplication } from "@/models/Application";
import { CourseModel } from "@/models/Course";
import { CourseBatchModel } from "@/models/CourseBatch";
import {
  isValidApplicationTransition,
  type ApplicationStatus,
} from "@/lib/admissions/constants";
import {
  generateApplicationReference,
  normalizePhoneNumber,
} from "@/lib/admissions/references";
import { enforcePublicSubmissionRateLimit } from "@/lib/admissions/rate-limit";
import {
  buildApplicantApplicationMessage,
  manualWhatsAppProvider,
} from "@/lib/admissions/whatsapp";
import {
  applicationNoteSchema,
  applicationTransitionSchema,
  applicationUpdateSchema,
  publicApplicationSubmitSchema,
} from "@/lib/validation/admissions";
import {
  AppError,
  ConfigurationError,
  ConflictError,
  ValidationError,
} from "@/lib/errors/app-error";
import { recordAuditLog } from "@/lib/services/audit.service";
import type { AdminSession } from "@/lib/auth/session";

export function buildBatchCapacityReservationFilter(
  batchId: mongoose.Types.ObjectId,
  courseId: mongoose.Types.ObjectId
): Record<string, unknown> {
  return {
    _id: batchId,
    courseId,
    status: { $nin: ["CANCELLED", "COMPLETED"] },
    $or: [
      { capacity: null },
      { $expr: { $lt: ["$reservedSeats", "$capacity"] } },
    ],
  };
}

export function buildApplicationApprovalGuardFilter(
  applicationId: string,
  expectedRevision?: number
): Record<string, unknown> {
  return {
    _id: applicationId,
    status: { $in: ["CONTACTED", "IN_REVIEW"] },
    ...(expectedRevision ? { revision: expectedRevision } : {}),
  };
}

export function isBatchEligibleForApplication(batch: {
  courseId: mongoose.Types.ObjectId | string;
  status: string;
  applicationsOpen: boolean;
  applicationOpenDate?: Date | null;
  applicationCloseDate?: Date | null;
}, expectedCourseId: string, now: Date = new Date()): {
  eligible: boolean;
  reason?: string;
} {
  if (batch.courseId.toString() !== expectedCourseId) {
    return {
      eligible: false,
      reason: "Selected batch does not belong to the chosen course.",
    };
  }
  if (!["UPCOMING", "OPEN"].includes(batch.status)) {
    return {
      eligible: false,
      reason: "Selected batch is not currently open for applications.",
    };
  }
  if (!batch.applicationsOpen) {
    return {
      eligible: false,
      reason: "Applications are currently paused for the selected batch.",
    };
  }
  if (batch.applicationOpenDate && now < new Date(batch.applicationOpenDate)) {
    return {
      eligible: false,
      reason: "The application window for this batch has not opened yet.",
    };
  }
  if (batch.applicationCloseDate && now > new Date(batch.applicationCloseDate)) {
    return {
      eligible: false,
      reason: "The application window for this batch has closed.",
    };
  }
  return { eligible: true };
}

export async function submitPublicApplication(
  rawBody: unknown,
  meta: { ipAddress: string }
) {
  const parsed = publicApplicationSubmitSchema.safeParse(rawBody);
  if (!parsed.success) {
    throw new ValidationError(
      parsed.error.issues[0]?.message ?? "Invalid application submission."
    );
  }

  if (!isDatabaseConfigured()) {
    throw new ConfigurationError(
      "Online application persistence is temporarily unavailable. Your application was not saved — please contact our Enrolment Desk via WhatsApp."
    );
  }

  const input = parsed.data;
  await connectToDatabase();
  await enforcePublicSubmissionRateLimit("application", meta.ipAddress);

  if (input.idempotencyKey) {
    const existing = await ApplicationModel.findOne({
      idempotencyKey: input.idempotencyKey,
    })
      .populate("courseId", "title")
      .populate("batchId", "batchName batchReference")
      .lean();
    if (existing) {
      const courseDoc = existing.courseId as unknown as { title?: string } | null;
      const batchDoc = existing.batchId as unknown as {
        batchName?: string;
        batchReference?: string;
      } | null;
      const batchLabel = batchDoc?.batchName
        ? `${batchDoc.batchName} (${batchDoc.batchReference ?? ""})`
        : null;
      const preview = buildApplicantApplicationMessage({
        referenceCode: existing.referenceCode,
        fullName: existing.fullName,
        courseTitle: courseDoc?.title ?? "Selected Programme",
        batchLabel,
      });
      return {
        deduplicated: true,
        referenceCode: existing.referenceCode,
        status: existing.status,
        courseTitle: courseDoc?.title ?? "Selected Programme",
        batchLabel,
        whatsapp: manualWhatsAppProvider.prepareMessage(null, preview),
      };
    }
  }

  if (!mongoose.isValidObjectId(input.courseId)) {
    throw new ValidationError("Selected course ID is invalid.");
  }

  const course = await CourseModel.findOne({
    _id: input.courseId,
    publicationStatus: "PUBLISHED",
  })
    .select({ _id: 1, title: 1 })
    .lean();

  if (!course) {
    throw new ValidationError(
      "Selected programme is not published or unavailable for applications."
    );
  }

  let batchObjectId: mongoose.Types.ObjectId | null = null;
  let batchLabel: string | null = null;

  if (input.batchId) {
    if (!mongoose.isValidObjectId(input.batchId)) {
      throw new ValidationError("Selected batch ID is invalid.");
    }
    const batch = await CourseBatchModel.findById(input.batchId).lean();
    if (!batch) {
      throw new ValidationError("Selected batch does not exist.");
    }

    const eligibility = isBatchEligibleForApplication(
      batch,
      course._id.toString()
    );
    if (!eligibility.eligible) {
      throw new ValidationError(eligibility.reason ?? "Batch is ineligible.");
    }

    if (batch.capacity !== null && batch.capacity > 0) {
      const approvedCount = await ApplicationModel.countDocuments({
        batchId: batch._id,
        status: "APPROVED",
      });
      const takenSeats = Math.max(batch.reservedSeats ?? 0, approvedCount);
      if (takenSeats >= batch.capacity) {
        throw new ConflictError(
          "This batch has reached its approved seat capacity. Please submit a general course enquiry or select another batch."
        );
      }
    }

    batchObjectId = batch._id;
    batchLabel = `${batch.batchName} (${batch.batchReference})`;
  }

  const normalizedPhone = normalizePhoneNumber(input.whatsappNumber);
  const referenceCode = generateApplicationReference();
  const now = new Date();

  const created = await ApplicationModel.create({
    referenceCode,
    fullName: input.fullName,
    whatsappNumber: normalizedPhone,
    email: input.email ? input.email.trim().toLowerCase() : "",
    cityDistrict: input.cityDistrict,
    courseId: course._id,
    batchId: batchObjectId,
    message: input.message,
    status: "NEW",
    internalNotes: "",
    ...(input.idempotencyKey ? { idempotencyKey: input.idempotencyKey } : {}),
    privacyAcknowledged: true,
    accuracyConfirmed: true,
    submittedAt: now,
    statusHistory: [
      {
        fromStatus: null,
        toStatus: "NEW",
        changedBy: null,
        changedByEmail: "public_applicant",
        note: "Submitted via online application form (pending manual review)",
        changedAt: now,
      },
    ],
    revision: 1,
  });

  await recordAuditLog({
    adminId: null,
    adminEmail: "public_applicant",
    action: "PUBLIC_APPLICATION_SUBMITTED",
    resourceType: "Application",
    resourceId: created._id.toString(),
    metadata: {
      referenceCode,
      courseId: course._id.toString(),
      batchId: batchObjectId ? batchObjectId.toString() : null,
    },
  });

  const previewText = buildApplicantApplicationMessage({
    referenceCode,
    fullName: input.fullName,
    courseTitle: course.title,
    batchLabel,
  });

  return {
    deduplicated: false,
    referenceCode,
    status: created.status,
    courseTitle: course.title,
    batchLabel,
    whatsapp: manualWhatsAppProvider.prepareMessage(null, previewText),
  };
}

export async function listAdminApplications(params: {
  page?: number;
  limit?: number;
  search?: string;
  status?: ApplicationStatus | "ALL";
  courseId?: string;
  batchId?: string;
  fromDate?: string;
  toDate?: string;
  sort?: "newest" | "oldest";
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
  if (params.courseId && mongoose.isValidObjectId(params.courseId)) {
    filter.courseId = new mongoose.Types.ObjectId(params.courseId);
  }
  if (params.batchId && mongoose.isValidObjectId(params.batchId)) {
    filter.batchId = new mongoose.Types.ObjectId(params.batchId);
  }
  if (params.fromDate || params.toDate) {
    const dateRange: Record<string, Date> = {};
    if (params.fromDate) {
      const from = new Date(params.fromDate);
      if (!Number.isNaN(from.getTime())) dateRange.$gte = from;
    }
    if (params.toDate) {
      const to = new Date(params.toDate);
      if (!Number.isNaN(to.getTime())) {
        to.setHours(23, 59, 59, 999);
        dateRange.$lte = to;
      }
    }
    if (Object.keys(dateRange).length > 0) {
      filter.submittedAt = dateRange;
    }
  }
  if (params.search && params.search.trim().length > 0) {
    const escaped = params.search
      .trim()
      .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const safeRegex = new RegExp(escaped, "i");
    filter.$or = [
      { referenceCode: safeRegex },
      { fullName: safeRegex },
      { whatsappNumber: safeRegex },
      { cityDistrict: safeRegex },
    ];
  }

  const sortOrder: Record<string, 1 | -1> =
    params.sort === "oldest" ? { submittedAt: 1 } : { submittedAt: -1 };

  const [items, total] = await Promise.all([
    ApplicationModel.find(filter)
      .populate("courseId", "title slug")
      .populate("batchId", "batchName batchReference status capacity")
      .sort(sortOrder)
      .skip(skip)
      .limit(limit)
      .lean(),
    ApplicationModel.countDocuments(filter),
  ]);

  return {
    items,
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

export async function getAdminApplicationById(id: string) {
  if (!isDatabaseConfigured()) {
    throw new ConfigurationError("MONGODB_URI is not configured.");
  }
  if (!mongoose.isValidObjectId(id)) {
    throw new ValidationError("Invalid application ID.");
  }
  await connectToDatabase();
  const doc = await ApplicationModel.findById(id)
    .populate("courseId", "title slug publicationStatus feeLabel")
    .populate(
      "batchId",
      "batchName batchReference status capacity applicationsOpen startDate schedule"
    )
    .populate("reviewedBy", "name email")
    .lean();

  if (!doc) {
    throw new ValidationError("Application not found.");
  }

  let batchApprovedCount = 0;
  if (doc.batchId) {
    const batchObj = doc.batchId as unknown as { _id: mongoose.Types.ObjectId };
    batchApprovedCount = await ApplicationModel.countDocuments({
      batchId: batchObj._id,
      status: "APPROVED",
    });
  }

  return { application: doc, batchApprovedCount };
}

export async function updateAdminApplication(
  id: string,
  rawBody: unknown,
  admin: AdminSession
) {
  if (!isDatabaseConfigured()) {
    throw new ConfigurationError("MONGODB_URI is not configured.");
  }
  if (!mongoose.isValidObjectId(id)) {
    throw new ValidationError("Invalid application ID.");
  }
  const parsed = applicationUpdateSchema.safeParse(rawBody);
  if (!parsed.success) {
    throw new ValidationError(
      parsed.error.issues[0]?.message ?? "Invalid application update payload."
    );
  }

  await connectToDatabase();
  const updated = await ApplicationModel.findOneAndUpdate(
    { _id: id, revision: parsed.data.expectedRevision },
    {
      $set: {
        ...(parsed.data.internalNotes !== undefined
          ? { internalNotes: parsed.data.internalNotes }
          : {}),
      },
      $inc: { revision: 1 },
    },
    { new: true }
  ).lean();

  if (!updated) {
    const exists = await ApplicationModel.exists({ _id: id });
    if (!exists) throw new ValidationError("Application not found.");
    throw new ConflictError(
      "Application was modified by another session. Refresh and retry."
    );
  }

  await recordAuditLog({
    adminId: admin.userId,
    adminEmail: admin.email,
    action: "APPLICATION_UPDATED",
    resourceType: "Application",
    resourceId: id,
    metadata: { referenceCode: updated.referenceCode },
  });

  return updated;
}

export async function addApplicationInternalNote(
  id: string,
  rawBody: unknown,
  admin: AdminSession
) {
  if (!isDatabaseConfigured()) {
    throw new ConfigurationError("MONGODB_URI is not configured.");
  }
  if (!mongoose.isValidObjectId(id)) {
    throw new ValidationError("Invalid application ID.");
  }
  const parsed = applicationNoteSchema.safeParse(rawBody);
  if (!parsed.success) {
    throw new ValidationError(
      parsed.error.issues[0]?.message ?? "Invalid note."
    );
  }

  await connectToDatabase();
  const doc = await ApplicationModel.findById(id);
  if (!doc) {
    throw new ValidationError("Application not found.");
  }
  if (
    parsed.data.expectedRevision &&
    doc.revision !== parsed.data.expectedRevision
  ) {
    throw new ConflictError(
      "Application was modified by another session. Refresh and retry."
    );
  }

  const stamp = new Date().toISOString();
  const prefix = `[${stamp} · ${admin.email}]`;
  doc.internalNotes = doc.internalNotes
    ? `${doc.internalNotes}\n${prefix} ${parsed.data.note}`
    : `${prefix} ${parsed.data.note}`;
  doc.statusHistory.push({
    fromStatus: doc.status,
    toStatus: doc.status,
    changedBy: new mongoose.Types.ObjectId(admin.userId),
    changedByEmail: admin.email,
    note: `Internal note added: ${parsed.data.note.slice(0, 120)}`,
    changedAt: new Date(),
  });
  doc.revision += 1;
  await doc.save();

  await recordAuditLog({
    adminId: admin.userId,
    adminEmail: admin.email,
    action: "APPLICATION_NOTE_ADDED",
    resourceType: "Application",
    resourceId: id,
    metadata: { referenceCode: doc.referenceCode },
  });

  return doc.toObject();
}

export async function transitionApplicationStatus(
  id: string,
  rawBody: unknown,
  admin: AdminSession
) {
  if (!isDatabaseConfigured()) {
    throw new ConfigurationError("MONGODB_URI is not configured.");
  }
  if (!mongoose.isValidObjectId(id)) {
    throw new ValidationError("Invalid application ID.");
  }
  const parsed = applicationTransitionSchema.safeParse(rawBody);
  if (!parsed.success) {
    throw new ValidationError(
      parsed.error.issues[0]?.message ?? "Invalid transition request."
    );
  }

  await connectToDatabase();
  const { nextStatus, decisionNote, expectedRevision } = parsed.data;
  const adminObjectId = new mongoose.Types.ObjectId(admin.userId);

  const executeTransition = async (session?: mongoose.ClientSession) => {
    const appQuery = ApplicationModel.findById(id);
    if (session) appQuery.session(session);
    const app = await appQuery;

    if (!app) {
      throw new ValidationError("Application not found.");
    }
    if (expectedRevision && app.revision !== expectedRevision) {
      throw new ConflictError(
        "Application was modified by another session. Refresh and retry."
      );
    }
    if (!isValidApplicationTransition(app.status, nextStatus)) {
      throw new ValidationError(
        `Transition from ${app.status} to ${nextStatus} is not allowed.`
      );
    }

    const now = new Date();
    const fromStatus = app.status;

    if (nextStatus === "APPROVED") {
      if (!session) {
        throw new AppError(
          "Atomic seat reservation requires a MongoDB replica set or Atlas cluster supporting multi-document transactions.",
          "TRANSACTIONS_UNSUPPORTED",
          503
        );
      }

      const course = await CourseModel.findById(app.courseId).session(session);
      if (!course || course.publicationStatus !== "PUBLISHED") {
        throw new ValidationError(
          "Cannot approve application: linked course is not published."
        );
      }

      const approvalHistoryEntry = {
        fromStatus,
        toStatus: nextStatus,
        changedBy: adminObjectId,
        changedByEmail: admin.email,
        note: decisionNote,
        changedAt: now,
      };

      const guardedApp = await ApplicationModel.findOneAndUpdate(
        buildApplicationApprovalGuardFilter(id, expectedRevision),
        {
          $set: {
            status: "APPROVED",
            approvedAt: now,
            reviewedAt: app.reviewedAt ?? now,
            reviewedBy: adminObjectId,
            decisionMeta: {
              decidedBy: adminObjectId,
              decidedAt: now,
              reason: decisionNote || "Manually approved by Super Admin.",
            },
          },
          $inc: { revision: 1 },
          $push: { statusHistory: approvalHistoryEntry },
        },
        { new: true, session }
      );

      if (!guardedApp) {
        throw new ConflictError(
          "Application could not be approved because its status or revision changed concurrently. Refresh and retry."
        );
      }

      if (guardedApp.batchId) {
        const reservedBatch = await CourseBatchModel.findOneAndUpdate(
          buildBatchCapacityReservationFilter(
            guardedApp.batchId,
            guardedApp.courseId
          ),
          { $inc: { reservedSeats: 1 } },
          { new: true, session }
        );

        if (!reservedBatch) {
          const existingBatch = await CourseBatchModel.findById(
            guardedApp.batchId
          ).session(session);
          if (!existingBatch) {
            throw new ValidationError(
              "Cannot approve application: linked batch no longer exists."
            );
          }
          if (existingBatch.courseId.toString() !== guardedApp.courseId.toString()) {
            throw new ValidationError(
              "Cannot approve application: batch does not belong to the selected course."
            );
          }
          if (
            existingBatch.status === "CANCELLED" ||
            existingBatch.status === "COMPLETED"
          ) {
            throw new ValidationError(
              `Cannot approve application into a ${existingBatch.status} batch.`
            );
          }
          throw new ConflictError(
            `Batch seat capacity (${existingBatch.capacity ?? 0}) is full. Cannot approve additional applicants.`
          );
        }
      }

      return { updated: guardedApp.toObject(), fromStatus };
    } else if (nextStatus === "REJECTED") {
      app.rejectedAt = now;
      app.reviewedAt = app.reviewedAt ?? now;
      app.reviewedBy = adminObjectId;
      app.decisionMeta = {
        decidedBy: adminObjectId,
        decidedAt: now,
        reason: decisionNote || "Rejected by Super Admin.",
      };
    } else if (nextStatus === "CANCELLED") {
      app.reviewedAt = app.reviewedAt ?? now;
      app.reviewedBy = adminObjectId;
      app.decisionMeta = {
        decidedBy: adminObjectId,
        decidedAt: now,
        reason: decisionNote || "Cancelled by Super Admin.",
      };
    } else if (nextStatus === "IN_REVIEW" || nextStatus === "CONTACTED") {
      app.reviewedAt = app.reviewedAt ?? now;
      app.reviewedBy = adminObjectId;
    }

    app.status = nextStatus;
    app.statusHistory.push({
      fromStatus,
      toStatus: nextStatus,
      changedBy: adminObjectId,
      changedByEmail: admin.email,
      note: decisionNote,
      changedAt: now,
    });
    app.revision += 1;

    await app.save(session ? { session } : undefined);
    return { updated: app.toObject(), fromStatus };
  };

  let result: { updated: IApplication; fromStatus: ApplicationStatus };
  const session = await mongoose.startSession();
  try {
    let txResult:
      | { updated: IApplication; fromStatus: ApplicationStatus }
      | undefined;
    try {
      await session.withTransaction(async () => {
        txResult = await executeTransition(session);
      });
      result = txResult!;
    } catch (txErr) {
      const msg = txErr instanceof Error ? txErr.message : "";
      if (msg.includes("Transaction numbers are only allowed on a replica set")) {
        if (nextStatus === "APPROVED") {
          throw new AppError(
            "Atomic seat reservation requires a MongoDB replica set or Atlas cluster supporting multi-document transactions.",
            "TRANSACTIONS_UNSUPPORTED",
            503
          );
        }
        result = await executeTransition();
      } else {
        throw txErr;
      }
    }
  } finally {
    await session.endSession();
  }

  const actionMap: Record<ApplicationStatus, string> = {
    NEW: "APPLICATION_STATUS_CHANGED",
    CONTACTED: "APPLICATION_CONTACTED",
    IN_REVIEW: "APPLICATION_IN_REVIEW",
    APPROVED: "APPLICATION_APPROVED",
    REJECTED: "APPLICATION_REJECTED",
    CANCELLED: "APPLICATION_CANCELLED",
  };

  await recordAuditLog({
    adminId: admin.userId,
    adminEmail: admin.email,
    action: actionMap[nextStatus],
    resourceType: "Application",
    resourceId: id,
    metadata: {
      referenceCode: String(result.updated.referenceCode ?? ""),
      fromStatus: result.fromStatus,
      toStatus: nextStatus,
    },
  });

  return result.updated;
}
