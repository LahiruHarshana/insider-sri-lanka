import { NextResponse } from "next/server";
import { extractClientIp } from "@/lib/admissions/rate-limit";
import { enforcePublicSubmissionRateLimit } from "@/lib/admissions/rate-limit";
import { uploadImageBufferToCloudinary } from "@/lib/cloudinary/upload";
import { assertPaymentSlipFile } from "@/lib/validation/payment-slip";
import { connectToDatabase, isDatabaseConfigured } from "@/lib/db/connection";
import { toSafeErrorResponse, ValidationError } from "@/lib/errors/app-error";

export async function POST(req: Request) {
  try {
    if (!isDatabaseConfigured()) {
      throw new ValidationError(
        "Enrollment services are temporarily unavailable."
      );
    }
    await connectToDatabase();
    await enforcePublicSubmissionRateLimit(
      "enrollment_inquiry",
      extractClientIp(req)
    );

    const formData = await req.formData();
    const fileValue = formData.get("file");
    if (!(fileValue instanceof File)) {
      throw new ValidationError("Please select a payment slip image to upload.");
    }
    try {
      assertPaymentSlipFile(fileValue);
    } catch (err) {
      throw new ValidationError(
        err instanceof Error ? err.message : "Invalid payment slip image."
      );
    }

    const buffer = Buffer.from(await fileValue.arrayBuffer());
    const uploaded = await uploadImageBufferToCloudinary(
      buffer,
      fileValue.name || "payment-slip",
      fileValue.type
    );

    return NextResponse.json(
      {
        secureUrl: uploaded.secureUrl,
        publicId: uploaded.publicId,
      },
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