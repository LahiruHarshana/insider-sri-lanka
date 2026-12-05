import { NextResponse } from "next/server";
import { requireSuperAdminApi } from "@/lib/auth/session";
import { listAdminApplications } from "@/features/applications/service";
import { toSafeErrorResponse } from "@/lib/errors/app-error";
import type { ApplicationStatus } from "@/lib/admissions/constants";

export async function GET(req: Request) {
  try {
    await requireSuperAdminApi();
    const { searchParams } = new URL(req.url);
    const page = Number(searchParams.get("page") ?? "1") || 1;
    const limit = Number(searchParams.get("limit") ?? "15") || 15;
    const search = searchParams.get("search") ?? "";
    const status = (searchParams.get("status") ?? "ALL") as
      | ApplicationStatus
      | "ALL";
    const courseId = searchParams.get("courseId") ?? undefined;
    const batchId = searchParams.get("batchId") ?? undefined;
    const fromDate = searchParams.get("fromDate") ?? undefined;
    const toDate = searchParams.get("toDate") ?? undefined;
    const sort = (searchParams.get("sort") ?? "newest") as "newest" | "oldest";

    const result = await listAdminApplications({
      page,
      limit,
      search,
      status,
      courseId,
      batchId,
      fromDate,
      toDate,
      sort,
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
