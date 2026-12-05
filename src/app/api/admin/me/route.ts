import { NextResponse } from "next/server";
import { requireSuperAdminApi } from "@/lib/auth/session";
import { toSafeErrorResponse } from "@/lib/errors/app-error";

export async function GET() {
  try {
    const admin = await requireSuperAdminApi();
    return NextResponse.json(
      { user: admin },
      {
        status: 200,
        headers: { "Cache-Control": "no-store" },
      }
    );
  } catch (err) {
    const safe = toSafeErrorResponse(err);
    return NextResponse.json(safe.body, {
      status: safe.status,
      headers: { "Cache-Control": "no-store" },
    });
  }
}
