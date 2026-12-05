import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { requireSuperAdminApi } from "@/lib/auth/session";
import { connectToDatabase } from "@/lib/db/connection";
import { MediaAssetModel } from "@/models/MediaAsset";
import { mediaRegisterSchema } from "@/lib/validation/admin";
import { ValidationError, toSafeErrorResponse } from "@/lib/errors/app-error";
import { recordAuditLog } from "@/lib/services/audit.service";

export async function GET() {
  try {
    await requireSuperAdminApi();
    await connectToDatabase();

    const assets = await MediaAssetModel.find()
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    return NextResponse.json(
      { assets },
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

export async function POST(req: Request) {
  try {
    const admin = await requireSuperAdminApi();
    const body: unknown = await req.json().catch(() => null);
    const parsed = mediaRegisterSchema.safeParse(body);
    if (!parsed.success) {
      throw new ValidationError(
        parsed.error.issues[0]?.message ?? "Invalid media asset payload."
      );
    }

    await connectToDatabase();
    const created = await MediaAssetModel.create({
      ...parsed.data,
      uploadedBy: mongoose.isValidObjectId(admin.userId)
        ? new mongoose.Types.ObjectId(admin.userId)
        : null,
    });

    await recordAuditLog({
      adminId: admin.userId,
      adminEmail: admin.email,
      action: "MEDIA_ASSET_REGISTERED",
      resourceType: "media_assets",
      resourceId: created._id.toString(),
      metadata: { publicId: created.publicId },
    });

    return NextResponse.json(
      { asset: created },
      { status: 201, headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    const safe = toSafeErrorResponse(err);
    return NextResponse.json(safe.body, {
      status: safe.status,
      headers: { "Cache-Control": "no-store" },
    });
  }
}
