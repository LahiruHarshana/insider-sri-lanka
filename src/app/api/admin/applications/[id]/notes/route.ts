import { NextResponse } from "next/server";
import { requireSuperAdminApi } from "@/lib/auth/session";
import { addApplicationInternalNote } from "@/features/applications/service";
import { toSafeErrorResponse } from "@/lib/errors/app-error";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireSuperAdminApi();
    const { id } = await context.params;
    const body: unknown = await req.json().catch(() => null);
    const application = await addApplicationInternalNote(id, body, admin);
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
