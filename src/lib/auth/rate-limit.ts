import { connectToDatabase } from "@/lib/db/connection";
import { LoginAttemptModel } from "@/models/LoginAttempt";
import { RateLimitError } from "@/lib/errors/app-error";

const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 5;
const BLOCK_DURATION_MS = 15 * 60 * 1000;

export function buildRateLimitKey(email: string, ipAddress?: string): string {
  const normalizedEmail = email.trim().toLowerCase();
  const normalizedIp = (ipAddress ?? "unknown").trim();
  return `admin_login:${normalizedEmail}:${normalizedIp}`;
}

/**
 * Checks whether the given key is currently locked out in MongoDB.
 * Throws RateLimitError if blocked.
 */
export async function assertLoginAllowed(key: string): Promise<void> {
  await connectToDatabase();
  const now = new Date();
  const existing = await LoginAttemptModel.findOne({ key }).lean();

  if (!existing) return;

  if (existing.blockedUntil && existing.blockedUntil > now) {
    throw new RateLimitError(
      "Too many failed sign-in attempts. Please try again in 15 minutes."
    );
  }
}

export async function recordFailedLoginAttempt(key: string): Promise<void> {
  await connectToDatabase();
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

  const nextCount = existing.count + 1;
  const shouldBlock = nextCount >= MAX_ATTEMPTS;
  const blockedUntil = shouldBlock
    ? new Date(now.getTime() + BLOCK_DURATION_MS)
    : null;

  await LoginAttemptModel.updateOne(
    { _id: existing._id },
    {
      $set: {
        count: nextCount,
        blockedUntil,
        expiresAt: blockedUntil ?? windowExpiry,
      },
    }
  );
}

export async function clearFailedLoginAttempts(key: string): Promise<void> {
  await connectToDatabase();
  await LoginAttemptModel.deleteOne({ key });
}
