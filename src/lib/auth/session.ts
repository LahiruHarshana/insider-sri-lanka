/**
 * Admin Authentication Contract
 *
 * Prepared for the protected Super Admin Panel in subsequent milestones.
 * Intentionally unimplemented here to avoid insecure placeholder logins.
 */
export interface AdminSession {
  userId: string;
  email: string;
  role: "super_admin";
}

export async function getAdminSession(): Promise<AdminSession | null> {
  return null;
}
