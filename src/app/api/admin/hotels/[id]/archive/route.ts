import { NextResponse } from "next/server";
import { requireSuperAdminApi } from "@/lib/auth/session";
import { archiveHotel } from "@/features/hotels/service";
import { toSafeErrorResponse } from "@/lib/errors/app-error";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function POST(_req: Request, context: RouteContext) {
  try {
    const admin = await requireSuperAdminApi();
    const { id } = await context.params;
    const hotel = await archiveHotel(id, admin);
    return NextResponse.json(
      { hotel },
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