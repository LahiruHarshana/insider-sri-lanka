# Super Admin Authentication & Bootstrap Guide

## Session & Revocation Strategy

- **Provider**: Auth.js v5 (`next-auth@beta`) Credentials Provider (`src/lib/auth/auth.ts`).
- **Password Hashing**: `bcryptjs` with cost factor `12` (`src/lib/auth/password.ts`) and constant-time comparison (including dummy hash comparison on unknown emails).
- **Session Strategy**: Signed HTTP-only JWT cookie (`maxAge: 8 hours`) combined with **database-backed revocation** in `getAdminSession()` (`src/lib/auth/session.ts`):
  - Every Server Component (`requireSuperAdmin`) and Admin API Route Handler (`requireSuperAdminApi`) verifies `AdminUser.isActive === true`, `role === "SUPER_ADMIN"`, and `passwordChangedAt <= tokenIssuedAt`.
  - Disabling an admin account or changing its password invalidates active sessions on the next server verification.
- **Brute-Force Protection**: MongoDB-backed TTL rate limiter (`src/lib/auth/rate-limit.ts`, `LoginAttemptModel`), locking out `email + ip` after 5 failed attempts in 15 minutes.

## Route Protection (Defense in Depth)

1. **Next.js 16 Proxy (`src/proxy.ts`)**: Edge-safe cookie/session check on `/admin/:path*`, redirecting unauthenticated users to `/admin/login` and authenticated admins away from `/admin/login`.
2. **Server Components (`src/app/(admin)/admin/dashboard/page.tsx`)**: Calls `requireSuperAdmin()` before rendering private data.
3. **API Route Handlers (`/api/admin/me`, `/api/admin/system/status`)**: Calls `requireSuperAdminApi()` returning JSON `401`/`403` (never HTML redirects) with `Cache-Control: no-store`.

## One-Time Super Admin Bootstrap

```bash
MONGODB_URI="<your-mongodb-uri>" npm run admin:bootstrap -- --env=development
```

- Requires explicit `--env=development|preview|production` and `MONGODB_URI`.
- Prompts for email and hidden terminal password (min 12 characters).
- Refuses duplicate `SUPER_ADMIN` creation and never prints passwords or hashes.

## Idempotent Content Seeding

```bash
MONGODB_URI="<your-mongodb-uri>" npm run db:seed -- --env=development
```

Uses `$setOnInsert` (`upsert: true`) so existing edited production records are never overwritten.
