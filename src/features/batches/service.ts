import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/db/connection";
import {
  CourseBatchModel,
  type BatchStatus,
} from "@/models/CourseBatch";
import { CourseModel } from "@/models/Course";
import type { AdminSession } from "@/lib/auth/session";
import {
  batchCreateSchema,
  batchTransitionSchema,
  batchUpdateSchema,
  isValidBatchTransition,
} from "@/lib/validation/academic";
import {
  AppError,
  ConflictError,
  ValidationError,
} from "@/lib/errors/app-error";
import { recordAuditLog } from "@/lib/services/audit.service";
import { revalidateAcademicPublicPages } from "@/lib/cache/academic-revalidate";

export interface BatchListParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: BatchStatus | "ALL";
  courseId?: string;
}

export async function listAdminBatches(params: BatchListParams = {}) {
  await connectToDatabase();
  const page = Math.max(1, params.page ?? 1);
  const limit = Math.min(50, Math.max(1, params.limit ?? 10));
  const skip = (page - 1) * limit;

  const filter: Record<string, unknown> = {};
  if (params.status && params.status !== "ALL") {
    filter.status = params.status;
  }
  if (params.courseId && mongoose.isValidObjectId(params.courseId)) {
    filter.courseId = new mongoose.Types.ObjectId(params.courseId);
  }
  if (params.search && params.search.trim().length > 0) {
    const safe = new RegExp(
      params.search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      "i"
    );
    filter.$or = [{ batchName: safe }, { batchReference: safe }];
  }

  const [items, total] = await Promise.all([
    CourseBatchModel.find(filter)
      .populate("courseId", "title slug publicationStatus")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    CourseBatchModel.countDocuments(filter),
  ]);

  return {
    items,
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

export async function getAdminBatchById(id: string) {
  if (!mongoose.isValidObjectId(id)) {
    throw new ValidationError("Invalid batch ID.");
  }
  await connectToDatabase();
  const batch = await CourseBatchModel.findById(id)
    .populate("courseId", "title slug publicationStatus")
    .lean();
  if (!batch) {
    throw new AppError("Batch not found.", "NOT_FOUND", 404);
  }
  return batch;
}

export async function createBatch(rawInput: unknown, admin: AdminSession) {
  const parsed = batchCreateSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new ValidationError(
      parsed.error.issues[0]?.message ?? "Invalid batch payload."
    );
  }

  const data = parsed.data;
  if (!mongoose.isValidObjectId(data.courseId)) {
    throw new ValidationError("Invalid course reference.");
  }

  await connectToDatabase();

  const course = await CourseModel.findById(data.courseId).lean();
  if (!course) {
    throw new ValidationError("Referenced course does not exist.");
  }

  const dup = await CourseBatchModel.exists({
    batchReference: data.batchReference,
  });
  if (dup) {
    throw new ConflictError(
      `Batch reference "${data.batchReference}" already exists.`
    );
  }

  const created = await CourseBatchModel.create({
    courseId: course._id,
    batchName: data.batchName,
    batchReference: data.batchReference,
    startDate: data.startDate ? new Date(data.startDate) : null,
    endDate: data.endDate ? new Date(data.endDate) : null,
    applicationOpenDate: data.applicationOpenDate
      ? new Date(data.applicationOpenDate)
      : null,
    applicationCloseDate: data.applicationCloseDate
      ? new Date(data.applicationCloseDate)
      : null,
    schedule: data.schedule,
    deliveryMode: data.deliveryMode,
    capacity: data.capacity,
    internalNotes: data.internalNotes,
    status: "DRAFT",
    applicationsOpen: false,
    revision: 1,
  });

  await recordAuditLog({
    adminId: admin.userId,
    adminEmail: admin.email,
    action: "BATCH_CREATED",
    resourceType: "course_batches",
    resourceId: created._id.toString(),
    metadata: { batchReference: created.batchReference },
  });

  return created.toObject();
}

export async function updateBatch(
  id: string,
  rawInput: unknown,
  admin: AdminSession
) {
  if (!mongoose.isValidObjectId(id)) {
    throw new ValidationError("Invalid batch ID.");
  }
  const parsed = batchUpdateSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new ValidationError(
      parsed.error.issues[0]?.message ?? "Invalid batch update payload."
    );
  }

  await connectToDatabase();
  const { expectedRevision, ...updates } = parsed.data;

  const existing = await CourseBatchModel.findById(id);
  if (!existing) {
    throw new AppError("Batch not found.", "NOT_FOUND", 404);
  }
  if (existing.revision !== expectedRevision) {
    throw new ConflictError("Batch was modified by another session.");
  }

  const setPayload: Record<string, unknown> = { ...updates };
  if (updates.startDate !== undefined) {
    setPayload.startDate = updates.startDate ? new Date(updates.startDate) : null;
  }
  if (updates.endDate !== undefined) {
    setPayload.endDate = updates.endDate ? new Date(updates.endDate) : null;
  }
  if (updates.applicationOpenDate !== undefined) {
    setPayload.applicationOpenDate = updates.applicationOpenDate
      ? new Date(updates.applicationOpenDate)
      : null;
  }
  if (updates.applicationCloseDate !== undefined) {
    setPayload.applicationCloseDate = updates.applicationCloseDate
      ? new Date(updates.applicationCloseDate)
      : null;
  }

  const updated = await CourseBatchModel.findOneAndUpdate(
    { _id: existing._id, revision: expectedRevision },
    { $set: setPayload, $inc: { revision: 1 } },
    { new: true }
  ).lean();

  if (!updated) {
    throw new ConflictError("Concurrent batch update detected.");
  }

  await recordAuditLog({
    adminId: admin.userId,
    adminEmail: admin.email,
    action: "BATCH_UPDATED",
    resourceType: "course_batches",
    resourceId: id,
    metadata: { revision: updated.revision },
  });

  revalidateAcademicPublicPages("batches");
  return updated;
}

export async function transitionBatchStatus(
  id: string,
  rawInput: unknown,
  admin: AdminSession
) {
  if (!mongoose.isValidObjectId(id)) {
    throw new ValidationError("Invalid batch ID.");
  }
  const parsed = batchTransitionSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new ValidationError("Invalid batch status transition.");
  }

  await connectToDatabase();
  const batch = await CourseBatchModel.findById(id);
  if (!batch) {
    throw new AppError("Batch not found.", "NOT_FOUND", 404);
  }

  const { nextStatus, applicationsOpen } = parsed.data;
  if (!isValidBatchTransition(batch.status, nextStatus)) {
    throw new ValidationError(
      `Invalid batch status transition from ${batch.status} to ${nextStatus}.`
    );
  }

  const wantsOpen =
    nextStatus === "OPEN" || applicationsOpen === true;

  if (wantsOpen) {
    if (nextStatus === "CANCELLED" || nextStatus === "COMPLETED") {
      throw new ValidationError(
        "Cancelled or completed batches cannot accept applications."
      );
    }
    const course = await CourseModel.findById(batch.courseId).lean();
    if (!course || course.publicationStatus !== "PUBLISHED") {
      throw new ValidationError(
        "Applications can only be opened for a published course."
      );
    }
  }

  const finalApplicationsOpen =
    nextStatus === "CANCELLED" ||
    nextStatus === "COMPLETED" ||
    nextStatus === "CLOSED"
      ? false
      : applicationsOpen !== undefined
        ? applicationsOpen
        : nextStatus === "OPEN";

  const updated = await CourseBatchModel.findByIdAndUpdate(
    batch._id,
    {
      $set: {
        status: nextStatus,
        applicationsOpen: finalApplicationsOpen,
      },
      $inc: { revision: 1 },
    },
    { new: true }
  ).lean();

  await recordAuditLog({
    adminId: admin.userId,
    adminEmail: admin.email,
    action: "BATCH_STATUS_CHANGED",
    resourceType: "course_batches",
    resourceId: id,
    metadata: {
      from: batch.status,
      to: nextStatus,
      applicationsOpen: finalApplicationsOpen,
    },
  });

  revalidateAcademicPublicPages("batches");
  return updated;
}
