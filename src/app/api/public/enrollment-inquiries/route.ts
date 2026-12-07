import { NextResponse } from "next/server";
import { submitPublicEnrollmentInquiry } from "@/features/enrollment-inquiries/service";
import { extractClientIp } from "@/lib/admissions/rate-limit";
import { toSafeErrorResponse } from "@/lib/errors/app-error";

export async function POST(req: Request) {
  try {
    const body: unknown = await req.json().catch(() => null);
    const result = await submitPublicEnrollmentInquiry(body, {
      ipAddress: extractClientIp(req),
    });

    return NextResponse.json(result, {
      status: result.deduplicated ? 200 : 201,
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