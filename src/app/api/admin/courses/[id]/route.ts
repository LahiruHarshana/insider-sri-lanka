import { NextResponse } from "next/server";
import { requireSuperAdminApi } from "@/lib/auth/session";
import {
  getAdminCourseById,
  updateCourse,
} from "@/features/courses/service";
import { toSafeErrorResponse } from "@/lib/errors/app-error";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_req: Request, context: RouteContext) {
  try {
    await requireSuperAdminApi();
    const { id } = await context.params;
    const course = await getAdminCourseById(id);
    return NextResponse.json(
      { course },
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

export async function PATCH(req: Request, context: RouteContext) {
  try {
    const admin = await requireSuperAdminApi();
    const { id } = await context.params;
    const body: unknown = await req.json().catch(() => null);
    const course = await updateCourse(id, body, admin);
    return NextResponse.json(
      { course },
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
