import { NextResponse } from "next/server";
import { requireSuperAdminApi } from "@/lib/auth/session";
import {
  getAdminApplicationById,
  updateAdminApplication,
} from "@/features/applications/service";
import { toSafeErrorResponse } from "@/lib/errors/app-error";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireSuperAdminApi();
    const { id } = await context.params;
    const data = await getAdminApplicationById(id);
    return NextResponse.json(data, {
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

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireSuperAdminApi();
    const { id } = await context.params;
    const body: unknown = await req.json().catch(() => null);
    const application = await updateAdminApplication(id, body, admin);
    return NextResponse.json(
      { application },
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
