import { NextResponse } from "next/server";
import { requireSuperAdminApi } from "@/lib/auth/session";
import { createHotel, listAdminHotels } from "@/features/hotels/service";
import { toSafeErrorResponse } from "@/lib/errors/app-error";

export async function GET(req: Request) {
  try {
    await requireSuperAdminApi();
    const url = new URL(req.url);
    const page = Number(url.searchParams.get("page") ?? "1");
    const search = url.searchParams.get("search") ?? undefined;
    const status = url.searchParams.get("status") ?? "ALL";
    const result = await listAdminHotels({
      page,
      search,
      status: status as "DRAFT" | "PUBLISHED" | "ARCHIVED" | "ALL",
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
    const hotel = await createHotel(body, admin);
    return NextResponse.json(
      { hotel },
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