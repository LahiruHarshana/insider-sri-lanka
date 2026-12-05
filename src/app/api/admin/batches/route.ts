import { NextResponse } from "next/server";
import { requireSuperAdminApi } from "@/lib/auth/session";
import { createBatch, listAdminBatches } from "@/features/batches/service";
import { toSafeErrorResponse } from "@/lib/errors/app-error";
import type { BatchStatus } from "@/models/CourseBatch";

export async function GET(req: Request) {
  try {
    await requireSuperAdminApi();
    const { searchParams } = new URL(req.url);
    const page = Number(searchParams.get("page") ?? "1") || 1;
    const limit = Number(searchParams.get("limit") ?? "10") || 10;
    const search = searchParams.get("search") ?? "";
    const status = (searchParams.get("status") ?? "ALL") as BatchStatus | "ALL";
    const courseId = searchParams.get("courseId") ?? undefined;

    const result = await listAdminBatches({
      page,
      limit,
      search,
      status,
      courseId,
    });
    return NextResponse.json(result, {
      status: 200,
      headers: { "Cache-Control": "no-store" },
    });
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
    const batch = await createBatch(body, admin);
    return NextResponse.json(
      { batch },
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
