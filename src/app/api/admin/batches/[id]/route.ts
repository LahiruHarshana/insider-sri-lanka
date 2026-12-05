import { NextResponse } from "next/server";
import { requireSuperAdminApi } from "@/lib/auth/session";
import { getAdminBatchById, updateBatch } from "@/features/batches/service";
import { toSafeErrorResponse } from "@/lib/errors/app-error";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_req: Request, context: RouteContext) {
  try {
    await requireSuperAdminApi();
    const { id } = await context.params;
    const batch = await getAdminBatchById(id);
    return NextResponse.json(
      { batch },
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
    const batch = await updateBatch(id, body, admin);
    return NextResponse.json(
      { batch },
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
