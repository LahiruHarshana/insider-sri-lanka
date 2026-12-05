import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/db/connection";
import { CourseModel, type ICourse, type PublicationStatus } from "@/models/Course";
import { MediaAssetModel } from "@/models/MediaAsset";
import type { AdminSession } from "@/lib/auth/session";
import {
  courseCreateSchema,
  courseUpdateSchema,
  computeFeeLabel,
} from "@/lib/validation/academic";
import {
  AppError,
  ConflictError,
  ValidationError,
} from "@/lib/errors/app-error";
import { recordAuditLog } from "@/lib/services/audit.service";
import { revalidateAcademicPublicPages } from "@/lib/cache/academic-revalidate";

export interface CourseListParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: PublicationStatus | "ALL";
  sort?: "displayOrder" | "updatedAt" | "title";
}

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function buildCoursePublishedSnapshot(course: ICourse): Record<string, unknown> {
  return {
    id: course._id.toString(),
    title: course.title,
    slug: course.slug,
    shortDescription: course.shortDescription,
    description: course.description,
    academicDivision: course.academicDivision,
    durationValue: course.durationValue,
    durationUnit: course.durationUnit,
    duration: course.duration,
    lectureHours: course.lectureHours,
    deliveryMode: course.deliveryMode,
    targetAudience: course.targetAudience,
    outcomes: course.outcomes,
    scheduleDays: course.scheduleDays,
    sessionStartTime: course.sessionStartTime,
    sessionEndTime: course.sessionEndTime,
    timezone: course.timezone,
    schedule: course.schedule,
    feeCurrency: course.feeCurrency,
    feeDisplayMode: course.feeDisplayMode,
    feeAmount: course.feeAmount,
    feeDescription: course.feeDescription,
    feeLabel: course.feeLabel,
    curriculumType: course.curriculumType,
    modules: course.modules,
    levels: course.levels,
    facultyRefs: course.facultyRefs.map((id) => id.toString()),
    imageUrl: course.imageUrl,
    featured: course.featured,
    displayOrder: course.displayOrder,
    seo: course.seo,
  };
}

export async function listAdminCourses(params: CourseListParams = {}) {
  await connectToDatabase();
  const page = Math.max(1, params.page ?? 1);
  const limit = Math.min(50, Math.max(1, params.limit ?? 10));
  const skip = (page - 1) * limit;

  const filter: Record<string, unknown> = {};
  if (params.status && params.status !== "ALL") {
    filter.publicationStatus = params.status;
  }
  if (params.search && params.search.trim().length > 0) {
    const safeRegex = new RegExp(escapeRegex(params.search.trim()), "i");
    filter.$or = [
      { title: safeRegex },
      { slug: safeRegex },
      { academicDivision: safeRegex },
    ];
  }

  const sortField: Record<string, 1 | -1> =
    params.sort === "title"
      ? { title: 1 }
      : params.sort === "updatedAt"
        ? { updatedAt: -1 }
        : { displayOrder: 1, createdAt: 1 };

  const [items, total] = await Promise.all([
    CourseModel.find(filter).sort(sortField).skip(skip).limit(limit).lean(),
    CourseModel.countDocuments(filter),
  ]);

  return {
    items,
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

export async function getAdminCourseById(id: string) {
  if (!mongoose.isValidObjectId(id)) {
    throw new ValidationError("Invalid course ID.");
  }
  await connectToDatabase();
  const course = await CourseModel.findById(id).lean();
  if (!course) {
    throw new AppError("Course not found.", "NOT_FOUND", 404);
  }
  return course;
}

export async function createCourse(rawInput: unknown, admin: AdminSession) {
  const parsed = courseCreateSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new ValidationError(
      parsed.error.issues[0]?.message ?? "Invalid course payload."
    );
  }

  await connectToDatabase();
  const data = parsed.data;

  const duplicate = await CourseModel.exists({ slug: data.slug });
  if (duplicate) {
    throw new ConflictError(`A course with slug "${data.slug}" already exists.`);
  }

  let resolvedImageUrl = data.imageUrl;
  let imageObjectId: mongoose.Types.ObjectId | null = null;
  if (data.imageAssetId && mongoose.isValidObjectId(data.imageAssetId)) {
    const asset = await MediaAssetModel.findById(data.imageAssetId).lean();
    if (!asset) {
      throw new ValidationError("Referenced media asset does not exist.");
    }
    imageObjectId = asset._id;
    resolvedImageUrl = asset.secureUrl;
  }

  const feeLabel = computeFeeLabel(
    data.feeDisplayMode,
    data.feeAmount,
    data.feeDescription
  );

  const created = await CourseModel.create({
    ...data,
    feeLabel,
    imageAssetId: imageObjectId,
    imageUrl: resolvedImageUrl,
    facultyRefs: data.facultyRefs
      .filter((id) => mongoose.isValidObjectId(id))
      .map((id) => new mongoose.Types.ObjectId(id)),
    publicationStatus: "DRAFT",
    revision: 1,
    publishedSnapshot: null,
    publishedAt: null,
    seo: {
      title: data.seoTitle,
      description: data.seoDescription,
      ogImage: data.ogImage,
    },
  });

  await recordAuditLog({
    adminId: admin.userId,
    adminEmail: admin.email,
    action: "COURSE_CREATED",
    resourceType: "courses",
    resourceId: created._id.toString(),
    metadata: { slug: created.slug },
  });

  return created.toObject();
}

export async function updateCourse(
  id: string,
  rawInput: unknown,
  admin: AdminSession
) {
  if (!mongoose.isValidObjectId(id)) {
    throw new ValidationError("Invalid course ID.");
  }

  const parsed = courseUpdateSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new ValidationError(
      parsed.error.issues[0]?.message ?? "Invalid course update payload."
    );
  }

  await connectToDatabase();
  const { expectedRevision, ...updates } = parsed.data;

  const existing = await CourseModel.findById(id);
  if (!existing) {
    throw new AppError("Course not found.", "NOT_FOUND", 404);
  }

  if (existing.revision !== expectedRevision) {
    throw new ConflictError(
      "This course was modified by another session. Reload before saving."
    );
  }

  if (updates.slug && updates.slug !== existing.slug) {
    const slugTaken = await CourseModel.exists({
      slug: updates.slug,
      _id: { $ne: existing._id },
    });
    if (slugTaken) {
      throw new ConflictError(`Slug "${updates.slug}" is already in use.`);
    }
  }

  const nextFeeMode = updates.feeDisplayMode ?? existing.feeDisplayMode;
  const nextFeeAmount =
    updates.feeAmount !== undefined ? updates.feeAmount : existing.feeAmount;
  const nextFeeDesc =
    updates.feeDescription !== undefined
      ? updates.feeDescription
      : existing.feeDescription;

  if (
    nextFeeMode === "FIXED_PRICE" &&
    (nextFeeAmount === null || nextFeeAmount === undefined || nextFeeAmount <= 0)
  ) {
    throw new ValidationError(
      "Fixed price mode requires a positive LKR fee amount."
    );
  }

  const setPayload: Record<string, unknown> = {
    ...updates,
    feeLabel: computeFeeLabel(nextFeeMode, nextFeeAmount, nextFeeDesc),
  };

  if (updates.imageAssetId !== undefined) {
    if (updates.imageAssetId && mongoose.isValidObjectId(updates.imageAssetId)) {
      const asset = await MediaAssetModel.findById(updates.imageAssetId).lean();
      if (!asset) {
        throw new ValidationError("Referenced media asset does not exist.");
      }
      setPayload.imageAssetId = asset._id;
      setPayload.imageUrl = asset.secureUrl;
    } else {
      setPayload.imageAssetId = null;
    }
  }

  if (updates.facultyRefs) {
    setPayload.facultyRefs = updates.facultyRefs
      .filter((fid) => mongoose.isValidObjectId(fid))
      .map((fid) => new mongoose.Types.ObjectId(fid));
  }

  if (
    updates.seoTitle !== undefined ||
    updates.seoDescription !== undefined ||
    updates.ogImage !== undefined
  ) {
    setPayload.seo = {
      title: updates.seoTitle ?? existing.seo.title,
      description: updates.seoDescription ?? existing.seo.description,
      ogImage: updates.ogImage ?? existing.seo.ogImage,
    };
  }

  const updated = await CourseModel.findOneAndUpdate(
    { _id: existing._id, revision: expectedRevision },
    { $set: setPayload, $inc: { revision: 1 } },
    { new: true }
  ).lean();

  if (!updated) {
    throw new ConflictError("Concurrent update conflict detected.");
  }

  await recordAuditLog({
    adminId: admin.userId,
    adminEmail: admin.email,
    action:
      updates.modules || updates.levels ? "CURRICULUM_UPDATED" : "COURSE_UPDATED",
    resourceType: "courses",
    resourceId: id,
    metadata: { revision: updated.revision },
  });

  return updated;
}

export async function publishCourse(id: string, admin: AdminSession) {
  if (!mongoose.isValidObjectId(id)) {
    throw new ValidationError("Invalid course ID.");
  }
  await connectToDatabase();

  const course = await CourseModel.findById(id);
  if (!course) {
    throw new AppError("Course not found.", "NOT_FOUND", 404);
  }

  if (
    !course.title ||
    !course.slug ||
    !course.description ||
    !course.duration ||
    !course.schedule
  ) {
    throw new ValidationError(
      "Cannot publish incomplete course. Title, slug, description, duration, and schedule are required."
    );
  }

  if (
    course.curriculumType === "MODULES" &&
    course.modules.length === 0
  ) {
    throw new ValidationError(
      "Add at least one curriculum module before publishing."
    );
  }

  if (
    course.curriculumType === "TIERED_LEVELS" &&
    course.levels.length === 0
  ) {
    throw new ValidationError(
      "Add at least one academic level before publishing."
    );
  }

  const snapshot = buildCoursePublishedSnapshot(course);
  const updated = await CourseModel.findByIdAndUpdate(
    course._id,
    {
      $set: {
        publicationStatus: "PUBLISHED",
        publishedSnapshot: snapshot,
        publishedAt: new Date(),
      },
      $inc: { revision: 1 },
    },
    { new: true }
  ).lean();

  await recordAuditLog({
    adminId: admin.userId,
    adminEmail: admin.email,
    action: "COURSE_PUBLISHED",
    resourceType: "courses",
    resourceId: id,
    metadata: { slug: course.slug, revision: updated?.revision ?? course.revision },
  });

  revalidateAcademicPublicPages("courses");
  return updated;
}

export async function unpublishCourse(id: string, admin: AdminSession) {
  if (!mongoose.isValidObjectId(id)) {
    throw new ValidationError("Invalid course ID.");
  }
  await connectToDatabase();

  const updated = await CourseModel.findByIdAndUpdate(
    id,
    {
      $set: {
        publicationStatus: "DRAFT",
        publishedSnapshot: null,
      },
      $inc: { revision: 1 },
    },
    { new: true }
  ).lean();

  if (!updated) {
    throw new AppError("Course not found.", "NOT_FOUND", 404);
  }

  await recordAuditLog({
    adminId: admin.userId,
    adminEmail: admin.email,
    action: "COURSE_UNPUBLISHED",
    resourceType: "courses",
    resourceId: id,
    metadata: { slug: updated.slug },
  });

  revalidateAcademicPublicPages("courses");
  return updated;
}

export async function archiveCourse(id: string, admin: AdminSession) {
  if (!mongoose.isValidObjectId(id)) {
    throw new ValidationError("Invalid course ID.");
  }
  await connectToDatabase();

  const updated = await CourseModel.findByIdAndUpdate(
    id,
    {
      $set: {
        publicationStatus: "ARCHIVED",
        publishedSnapshot: null,
      },
      $inc: { revision: 1 },
    },
    { new: true }
  ).lean();

  if (!updated) {
    throw new AppError("Course not found.", "NOT_FOUND", 404);
  }

  await recordAuditLog({
    adminId: admin.userId,
    adminEmail: admin.email,
    action: "COURSE_ARCHIVED",
    resourceType: "courses",
    resourceId: id,
    metadata: { slug: updated.slug },
  });

  revalidateAcademicPublicPages("courses");
  return updated;
}
