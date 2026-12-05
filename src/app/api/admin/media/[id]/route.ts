import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { requireSuperAdminApi } from "@/lib/auth/session";
import { connectToDatabase } from "@/lib/db/connection";
import { MediaAssetModel } from "@/models/MediaAsset";
import { CourseModel } from "@/models/Course";
import { FacultyModel } from "@/models/Faculty";
import {
  AppError,
  ConflictError,
  toSafeErrorResponse,
} from "@/lib/errors/app-error";
import { recordAuditLog } from "@/lib/services/audit.service";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function DELETE(_req: Request, context: RouteContext) {
  try {
    const admin = await requireSuperAdminApi();
    const { id } = await context.params;
    if (!mongoose.isValidObjectId(id)) {
      throw new AppError("Invalid media asset ID.", "VALIDATION_ERROR", 400);
    }

    await connectToDatabase();
    const assetObjectId = new mongoose.Types.ObjectId(id);

    const [courseRef, facultyRef] = await Promise.all([
      CourseModel.exists({ imageAssetId: assetObjectId }),
      FacultyModel.exists({ imageAssetId: assetObjectId }),
    ]);

    if (courseRef || facultyRef) {
      throw new ConflictError(
        "Cannot delete this media asset because it is currently referenced by a course or faculty profile."
      );
    }

    const deleted = await MediaAssetModel.findByIdAndDelete(id).lean();
    if (!deleted) {
      throw new AppError("Media asset not found.", "NOT_FOUND", 404);
    }

    await recordAuditLog({
      adminId: admin.userId,
      adminEmail: admin.email,
      action: "MEDIA_ASSET_DELETED",
      resourceType: "media_assets",
      resourceId: id,
      metadata: { publicId: deleted.publicId },
    });

    return NextResponse.json(
      { deletedId: id },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    const safe = toSafeErrorResponse(err);
    return NextResponse.json(safe.body, {
      status: safe.status,
      headers: { "Cache-Control": "no-store" },
    });
  }
}
