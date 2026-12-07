import { connectToDatabase } from "@/lib/db/connection";
import { LoginAttemptModel } from "@/models/LoginAttempt";
import { RateLimitError } from "@/lib/errors/app-error";

const WINDOW_MS = 15 * 60 * 1000;
const MAX_PUBLIC_SUBMISSIONS = 12;

export function extractClientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return req.headers.get("x-real-ip")?.trim() || "unknown";
}

/**
 * MongoDB TTL-backed rate limiter for public enquiry and application endpoints.
 * Safe across serverless instances without relying on in-memory counters.
 */
export async function enforcePublicSubmissionRateLimit(
  scope: "enquiry" | "application" | "enrollment_inquiry",
  ipAddress: string
): Promise<void> {
  await connectToDatabase();
  const key = `pub_${scope}:${ipAddress.trim()}`;
  const now = new Date();
  const windowExpiry = new Date(now.getTime() + WINDOW_MS);

  const existing = await LoginAttemptModel.findOne({ key });

  if (!existing || now.getTime() - existing.windowStart.getTime() > WINDOW_MS) {
    await LoginAttemptModel.findOneAndUpdate(
      { key },
      {
        key,
        count: 1,
        windowStart: now,
        blockedUntil: null,
        expiresAt: windowExpiry,
      },
      { upsert: true, new: true }
    );
    return;
  }

  if (existing.count >= MAX_PUBLIC_SUBMISSIONS) {
    throw new RateLimitError(
      "Too many submissions received from this connection. Please wait 15 minutes or contact the Enrolment Desk via WhatsApp."
    );
  }

  await LoginAttemptModel.updateOne(
    { _id: existing._id },
    {
      $inc: { count: 1 },
      $set: { expiresAt: windowExpiry },
    }
  );
}
