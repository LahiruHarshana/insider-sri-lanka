import { NextResponse } from "next/server";
import { requireSuperAdminApi } from "@/lib/auth/session";
import { transitionEnquiryStatus } from "@/features/enquiries/service";
import { toSafeErrorResponse } from "@/lib/errors/app-error";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireSuperAdminApi();
    const { id } = await context.params;
    const body: unknown = await req.json().catch(() => null);
    const enquiry = await transitionEnquiryStatus(id, body, admin);
    return NextResponse.json(
      { enquiry },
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
