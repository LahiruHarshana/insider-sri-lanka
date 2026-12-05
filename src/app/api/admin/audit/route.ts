import { NextResponse } from "next/server";
import { requireSuperAdminApi } from "@/lib/auth/session";
import { connectToDatabase } from "@/lib/db/connection";
import { AdminAuditLogModel } from "@/models/AdminAuditLog";
import { toSafeErrorResponse } from "@/lib/errors/app-error";

export async function GET() {
  try {
    await requireSuperAdminApi();
    await connectToDatabase();
    const logs = await AdminAuditLogModel.find()
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    return NextResponse.json(
      { logs },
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
