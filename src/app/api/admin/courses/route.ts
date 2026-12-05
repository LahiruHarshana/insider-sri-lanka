import { NextResponse } from "next/server";
import { requireSuperAdminApi } from "@/lib/auth/session";
import { createCourse, listAdminCourses } from "@/features/courses/service";
import { toSafeErrorResponse } from "@/lib/errors/app-error";
import type { PublicationStatus } from "@/models/Course";

export async function GET(req: Request) {
  try {
    await requireSuperAdminApi();
    const { searchParams } = new URL(req.url);
    const page = Number(searchParams.get("page") ?? "1") || 1;
    const limit = Number(searchParams.get("limit") ?? "10") || 10;
    const search = searchParams.get("search") ?? "";
    const status = (searchParams.get("status") ?? "ALL") as
      | PublicationStatus
      | "ALL";
    const sort = (searchParams.get("sort") ?? "displayOrder") as
      | "displayOrder"
      | "updatedAt"
      | "title";

    const result = await listAdminCourses({ page, limit, search, status, sort });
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
    const course = await createCourse(body, admin);
    return NextResponse.json(
      { course },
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
