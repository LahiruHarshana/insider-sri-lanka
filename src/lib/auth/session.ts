import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/auth";
import { connectToDatabase, isDatabaseConfigured } from "@/lib/db/connection";
import { AdminUserModel, type AdminRole } from "@/models/AdminUser";
import {
  AuthenticationError,
  AuthorizationError,
} from "@/lib/errors/app-error";

export interface AdminSession {
  userId: string;
  email: string;
  role: AdminRole;
  lastLoginAt: string | null;
}

/**
 * Verifies the Auth.js JWT session against MongoDB so deactivated accounts
 * and password changes invalidate effective admin access immediately.
 */
export async function getAdminSession(): Promise<AdminSession | null> {
  if (!isDatabaseConfigured()) {
    return null;
  }

  const session = await auth();
  if (!session?.user?.id || !session.user.email) {
    return null;
  }

  try {
    await connectToDatabase();
    const user = await AdminUserModel.findById(session.user.id).lean();
    if (!user || !user.isActive || user.role !== "SUPER_ADMIN") {
      return null;
    }

    const issuedAt = session.user.tokenIssuedAt ?? 0;
    if (user.passwordChangedAt.getTime() > issuedAt + 1000) {
      return null;
    }

    return {
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
      lastLoginAt: user.lastLoginAt ? user.lastLoginAt.toISOString() : null,
    };
  } catch {
    return null;
  }
}

/**
 * Server Component / Page guard: redirects unauthenticated visitors to /admin/login.
 */
export async function requireSuperAdmin(): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }
  return session;
}

/**
 * API Route Handler guard: throws 401/403 JSON errors rather than redirecting to HTML.
 */
export async function requireSuperAdminApi(): Promise<AdminSession> {
  const session = await auth();
  if (!session?.user?.id) {
    throw new AuthenticationError("Authentication required.");
  }

  const verified = await getAdminSession();
  if (!verified) {
    throw new AuthenticationError("Session is invalid or has expired.");
  }

  if (verified.role !== "SUPER_ADMIN") {
    throw new AuthorizationError("Super Admin role required.");
  }

  return verified;
}
