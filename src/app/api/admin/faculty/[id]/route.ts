import { NextResponse } from "next/server";
import { requireSuperAdminApi } from "@/lib/auth/session";
import {
  getAdminFacultyById,
  updateFaculty,
} from "@/features/faculty/service";
import { toSafeErrorResponse } from "@/lib/errors/app-error";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_req: Request, context: RouteContext) {
  try {
    await requireSuperAdminApi();
    const { id } = await context.params;
    const member = await getAdminFacultyById(id);
    return NextResponse.json(
      { faculty: member },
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
    const member = await updateFaculty(id, body, admin);
    return NextResponse.json(
      { faculty: member },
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
