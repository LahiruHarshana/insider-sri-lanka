import { NextResponse } from "next/server";
import { requireSuperAdminApi } from "@/lib/auth/session";
import { createCloudinaryUploadSignature } from "@/lib/cloudinary/config";
import { mediaSignSchema } from "@/lib/validation/admin";
import { ValidationError, toSafeErrorResponse } from "@/lib/errors/app-error";

export async function POST(req: Request) {
  try {
    await requireSuperAdminApi();
    const body: unknown = await req.json().catch(() => ({}));
    const parsed = mediaSignSchema.safeParse(body);
    if (!parsed.success) {
      throw new ValidationError(
        parsed.error.issues[0]?.message ?? "Invalid folder parameter."
      );
    }

    const signed = createCloudinaryUploadSignature(parsed.data.folder);
    return NextResponse.json(signed, {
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
