import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { authConfig } from "@/lib/auth/auth.config";
import { adminLoginSchema } from "@/lib/validation/auth";
import { connectToDatabase } from "@/lib/db/connection";
import { AdminUserModel } from "@/models/AdminUser";
import { verifyPassword } from "@/lib/auth/password";
import {
  assertLoginAllowed,
  buildRateLimitKey,
  clearFailedLoginAttempts,
  recordFailedLoginAttempt,
} from "@/lib/auth/rate-limit";
import { recordAuditLog } from "@/lib/services/audit.service";

// Pre-computed dummy bcrypt hash to equalize timing when user does not exist
const DUMMY_PASSWORD_HASH =
  "$2b$12$C6UzMDM.H6dfI/f/IKcEeO6tW1sY6Q4lD5V2H7rN0J1E6Q0J1E6Q0";

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      name: "Admin Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials, request) {
        const parsed = adminLoginSchema.safeParse(credentials);
        if (!parsed.success) {
          return null;
        }

        const { email, password } = parsed.data;
        const forwardedFor = request?.headers?.get("x-forwarded-for") ?? "";
        const clientIp = forwardedFor.split(",")[0]?.trim() || "unknown";
        const rateLimitKey = buildRateLimitKey(email, clientIp);

        await assertLoginAllowed(rateLimitKey);
        await connectToDatabase();

        const user = await AdminUserModel.findOne({ email }).select(
          "+passwordHash"
        );

        if (!user) {
          await verifyPassword(password, DUMMY_PASSWORD_HASH);
          await recordFailedLoginAttempt(rateLimitKey);
          await recordAuditLog({
            adminEmail: email,
            action: "LOGIN_FAILED",
            resourceType: "admin_session",
            metadata: { reason: "invalid_credentials" },
          });
          return null;
        }

        const passwordMatches = await verifyPassword(
          password,
          user.passwordHash
        );

        if (!passwordMatches || !user.isActive || user.role !== "SUPER_ADMIN") {
          await recordFailedLoginAttempt(rateLimitKey);
          await recordAuditLog({
            adminId: user._id.toString(),
            adminEmail: user.email,
            action: "LOGIN_FAILED",
            resourceType: "admin_session",
            metadata: {
              reason: !user.isActive ? "account_disabled" : "invalid_credentials",
            },
          });
          return null;
        }

        await clearFailedLoginAttempts(rateLimitKey);
        await AdminUserModel.updateOne(
          { _id: user._id },
          { $set: { lastLoginAt: new Date() } }
        );

        await recordAuditLog({
          adminId: user._id.toString(),
          adminEmail: user.email,
          action: "LOGIN_SUCCESS",
          resourceType: "admin_session",
          metadata: { role: user.role },
        });

        return {
          id: user._id.toString(),
          email: user.email,
          role: user.role,
        };
      },
    }),
  ],
});
