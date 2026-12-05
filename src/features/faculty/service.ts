import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/db/connection";
import { FacultyModel, type IFaculty } from "@/models/Faculty";
import { type PublicationStatus } from "@/models/Course";
import { MediaAssetModel } from "@/models/MediaAsset";
import type { AdminSession } from "@/lib/auth/session";
import {
  facultyCreateSchema,
  facultyUpdateSchema,
} from "@/lib/validation/academic";
import {
  AppError,
  ConflictError,
  ValidationError,
} from "@/lib/errors/app-error";
import { recordAuditLog } from "@/lib/services/audit.service";
import { revalidateAcademicPublicPages } from "@/lib/cache/academic-revalidate";

export interface FacultyListParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: PublicationStatus | "ALL";
}

function buildFacultyPublishedSnapshot(member: IFaculty): Record<string, unknown> {
  return {
    id: member._id.toString(),
    name: member.name,
    professionalTitle: member.professionalTitle,
    academicTitle: member.academicTitle,
    shortBio: member.shortBio,
    biography: member.biography,
    specialization: member.specialization,
    specializations: member.specializations,
    qualifications: member.qualifications,
    portraitUrl: member.portraitUrl || null,
    assignedCourses: member.assignedCourses.map((id) => id.toString()),
    displayOrder: member.displayOrder,
  };
}

export async function listAdminFaculty(params: FacultyListParams = {}) {
  await connectToDatabase();
  const page = Math.max(1, params.page ?? 1);
  const limit = Math.min(50, Math.max(1, params.limit ?? 10));
  const skip = (page - 1) * limit;

  const filter: Record<string, unknown> = {};
  if (params.status && params.status !== "ALL") {
    filter.publicationStatus = params.status;
  }
  if (params.search && params.search.trim().length > 0) {
    const safe = new RegExp(
      params.search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      "i"
    );
    filter.$or = [
      { name: safe },
      { academicTitle: safe },
      { specialization: safe },
    ];
  }

  const [items, total] = await Promise.all([
    FacultyModel.find(filter)
      .sort({ displayOrder: 1, createdAt: 1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    FacultyModel.countDocuments(filter),
  ]);

  return {
    items,
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

export async function getAdminFacultyById(id: string) {
  if (!mongoose.isValidObjectId(id)) {
    throw new ValidationError("Invalid faculty ID.");
  }
  await connectToDatabase();
  const member = await FacultyModel.findById(id).lean();
  if (!member) {
    throw new AppError("Faculty profile not found.", "NOT_FOUND", 404);
  }
  return member;
}

export async function createFaculty(rawInput: unknown, admin: AdminSession) {
  const parsed = facultyCreateSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new ValidationError(
      parsed.error.issues[0]?.message ?? "Invalid faculty payload."
    );
  }

  await connectToDatabase();
  const data = parsed.data;

  let resolvedPortraitUrl = data.portraitUrl;
  let imageObjectId: mongoose.Types.ObjectId | null = null;
  if (data.imageAssetId && mongoose.isValidObjectId(data.imageAssetId)) {
    const asset = await MediaAssetModel.findById(data.imageAssetId).lean();
    if (!asset) {
      throw new ValidationError("Referenced media asset does not exist.");
    }
    imageObjectId = asset._id;
    resolvedPortraitUrl = asset.secureUrl;
  }

  const created = await FacultyModel.create({
    ...data,
    imageAssetId: imageObjectId,
    portraitUrl: resolvedPortraitUrl,
    assignedCourses: data.assignedCourses
      .filter((cid) => mongoose.isValidObjectId(cid))
      .map((cid) => new mongoose.Types.ObjectId(cid)),
    publicationStatus: "DRAFT",
    revision: 1,
    publishedSnapshot: null,
    publishedAt: null,
  });

  await recordAuditLog({
    adminId: admin.userId,
    adminEmail: admin.email,
    action: "FACULTY_CREATED",
    resourceType: "faculty",
    resourceId: created._id.toString(),
    metadata: { name: created.name },
  });

  return created.toObject();
}

export async function updateFaculty(
  id: string,
  rawInput: unknown,
  admin: AdminSession
) {
  if (!mongoose.isValidObjectId(id)) {
    throw new ValidationError("Invalid faculty ID.");
  }
  const parsed = facultyUpdateSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new ValidationError(
      parsed.error.issues[0]?.message ?? "Invalid faculty update payload."
    );
  }

  await connectToDatabase();
  const { expectedRevision, ...updates } = parsed.data;

  const existing = await FacultyModel.findById(id);
  if (!existing) {
    throw new AppError("Faculty profile not found.", "NOT_FOUND", 404);
  }
  if (existing.revision !== expectedRevision) {
    throw new ConflictError("Faculty profile was modified by another session.");
  }

  const setPayload: Record<string, unknown> = { ...updates };

  if (updates.imageAssetId !== undefined) {
    if (updates.imageAssetId && mongoose.isValidObjectId(updates.imageAssetId)) {
      const asset = await MediaAssetModel.findById(updates.imageAssetId).lean();
      if (!asset) {
        throw new ValidationError("Referenced media asset does not exist.");
      }
      setPayload.imageAssetId = asset._id;
      setPayload.portraitUrl = asset.secureUrl;
    } else {
      setPayload.imageAssetId = null;
      setPayload.portraitUrl = "";
    }
  }

  if (updates.assignedCourses) {
    setPayload.assignedCourses = updates.assignedCourses
      .filter((cid) => mongoose.isValidObjectId(cid))
      .map((cid) => new mongoose.Types.ObjectId(cid));
  }

  const updated = await FacultyModel.findOneAndUpdate(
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
    action: "FACULTY_UPDATED",
    resourceType: "faculty",
    resourceId: id,
    metadata: { revision: updated.revision },
  });

  return updated;
}

export async function publishFaculty(id: string, admin: AdminSession) {
  if (!mongoose.isValidObjectId(id)) {
    throw new ValidationError("Invalid faculty ID.");
  }
  await connectToDatabase();

  const member = await FacultyModel.findById(id);
  if (!member) {
    throw new AppError("Faculty profile not found.", "NOT_FOUND", 404);
  }

  if (!member.name || !member.academicTitle || !member.specialization) {
    throw new ValidationError(
      "Name, academic title, and specialization are required before publishing."
    );
  }

  const snapshot = buildFacultyPublishedSnapshot(member);
  const updated = await FacultyModel.findByIdAndUpdate(
    member._id,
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
    action: "FACULTY_PUBLISHED",
    resourceType: "faculty",
    resourceId: id,
    metadata: { name: member.name },
  });

  revalidateAcademicPublicPages("faculty");
  return updated;
}

export async function archiveFaculty(id: string, admin: AdminSession) {
  if (!mongoose.isValidObjectId(id)) {
    throw new ValidationError("Invalid faculty ID.");
  }
  await connectToDatabase();

  const updated = await FacultyModel.findByIdAndUpdate(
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
    throw new AppError("Faculty profile not found.", "NOT_FOUND", 404);
  }

  await recordAuditLog({
    adminId: admin.userId,
    adminEmail: admin.email,
    action: "FACULTY_ARCHIVED",
    resourceType: "faculty",
    resourceId: id,
    metadata: { name: updated.name },
  });

  revalidateAcademicPublicPages("faculty");
  return updated;
}
