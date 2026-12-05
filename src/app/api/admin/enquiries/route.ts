import { NextResponse } from "next/server";
import { requireSuperAdminApi } from "@/lib/auth/session";
import { listAdminEnquiries } from "@/features/enquiries/service";
import { toSafeErrorResponse } from "@/lib/errors/app-error";
import type { EnquiryStatus } from "@/lib/admissions/constants";

export async function GET(req: Request) {
  try {
    await requireSuperAdminApi();
    const { searchParams } = new URL(req.url);
    const page = Number(searchParams.get("page") ?? "1") || 1;
    const limit = Number(searchParams.get("limit") ?? "15") || 15;
    const search = searchParams.get("search") ?? "";
    const status = (searchParams.get("status") ?? "ALL") as
      | EnquiryStatus
      | "ALL";
    const overdueOnly = searchParams.get("overdueOnly") === "true";

    const result = await listAdminEnquiries({
      page,
      limit,
      search,
      status,
      overdueOnly,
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
