# Phase 03 — MongoDB Atlas, Super Admin Auth & Backend Foundation Report

## 1. Installed Dependencies

- `mongoose@^9.13.2` — MongoDB Atlas ODM
- `next-auth@^5.0.0-beta.32` — Auth.js v5 Credentials authentication for Next.js 16
- `bcryptjs@^3.0.3` & `@types/bcryptjs@^2.4.6` — Constant-time bcrypt password hashing (cost factor `12`)
- `tsx@^4.23.15` — TypeScript CLI runner for bootstrap, seed, and `node:test` suites

## 2. Database & Model Architecture

- **Connection Layer (`src/lib/db/connection.ts`)**: Uses `globalThis.__mongooseCache`, connection pooling (`maxPoolSize: 10`), `serverSelectionTimeoutMS: 5000`, `socketTimeoutMS: 30000`, and throws `ConfigurationError` (HTTP `503`) safely when `MONGODB_URI` is absent. Never logs URIs or secrets.
- **11 Mongoose Models (`src/models/`)**: `AdminUserModel`, `LoginAttemptModel` (TTL brute-force protection), `AdminAuditLogModel`, `SitePageModel`, `SiteSettingModel`, `MediaAssetModel`, `CourseModel`, `CourseBatchModel`, `FacultyModel`, `ApplicationModel`, `EnquiryModel` — plus `serializeAdminUser()` excluding `passwordHash`.

## 3. Authentication, Revocation & Route Protection

- **Auth.js v5 (`src/lib/auth/auth.config.ts`, `src/lib/auth/auth.ts`)**:
  - Credentials provider with Zod validation (`adminLoginSchema`), timing-safe `bcryptjs` verification (including dummy hash comparison on unknown emails), and generic invalid-credential responses.
  - **MongoDB-Backed Rate Limiting (`src/lib/auth/rate-limit.ts`)**: Locks `email + ip` for 15 minutes after 5 failed attempts using a TTL-indexed `login_attempts` collection.
  - **Database-Backed Revocation (`src/lib/auth/session.ts`)**: `getAdminSession()` verifies `AdminUser.isActive === true`, `role === "SUPER_ADMIN"`, and `passwordChangedAt <= tokenIssuedAt` on every Server Component and Admin API call.
  - **Defense in Depth**:
    1. `src/proxy.ts` (Next.js 16 Proxy convention) redirects unauthenticated `/admin/*` requests to `/admin/login` and signed-in admins away from `/admin/login`.
    2. `requireSuperAdmin()` guards `/admin/dashboard` Server Component.
    3. `requireSuperAdminApi()` guards `/api/admin/me` and `/api/admin/system/status` returning JSON `401`/`403` with `Cache-Control: no-store`.
- **Admin UI**:
  - `/admin/login` (`src/app/(admin)/admin/login/page.tsx`, `src/components/admin/AdminLoginForm.tsx`): Forest-green/gold login UI with Zod validation, password show/hide toggle, open-redirect sanitization (`sanitizeAdminRedirect`), and honest unconfigured-environment notice.
  - `/admin/dashboard` (`src/app/(admin)/admin/dashboard/page.tsx`, `src/components/admin/AdminDashboardShell.tsx`): Protected dashboard shell displaying authenticated identity, live database status, sign-out control, and honest upcoming module roadmap.

## 4. Bootstrap & Seed Scripts

- `npm run admin:bootstrap -- --env=development|preview|production` (`scripts/admin-bootstrap.ts`): Hidden terminal password prompt (min 12 chars), refuses duplicate `SUPER_ADMIN` creation, never logs passwords/hashes.
- `npm run db:seed -- --env=development|preview|production` (`scripts/seed-content.ts`): Idempotent `$setOnInsert` seeding for `SiteSetting`, `Faculty`, `Course`, and `SitePage`.

## 5. Verification Results

| Check | Command / Target | Result |
| :--- | :--- | :--- |
| Automated Tests | `npm test` (`tsx --test src/__tests__/*.test.ts`) | **9/9 passed** (password hashing, Zod validation, open-redirect blocking, `passwordHash` exclusion, safe error serialization, 11 Mongoose models compilation, schema validation, missing `MONGODB_URI` failure, seed data integrity) |
| Typegen & TypeScript | `npx next typegen && npx tsc --noEmit` | **Passed (0 errors)** |
| ESLint | `npm run lint` | **Passed (0 errors)** |
| Production Build | `npm run build` | **Passed** (`/`, `/courses`, `/about`, `/contact`, `/admin/login`, `/admin/dashboard`, `/api/health`, `/api/auth/[...nextauth]`, `/api/admin/me`, `/api/admin/system/status`, `ƒ Proxy`) |
| HTTP Auth & Redirects | `http://localhost:3009` | `/api/health` → `200`; `/api/admin/me` → `401` JSON; `/api/admin/system/status` → `401` JSON; `/admin/dashboard` → `307` redirect to `/admin/login?callbackUrl=%2Fadmin%2Fdashboard` |
| Browser Verification | `http://localhost:3009/admin/login` & `/` | **0 console errors**; `/admin/login` desktop (`1440x900`) & mobile (`375x812`) validation, password toggle, unconfigured notice, and `/` regression verified |

## 6. Known Limitations & Prerequisites for Live Activation

- **Live MongoDB Atlas Credentials Not Configured**: `MONGODB_URI` and `AUTH_SECRET` were not present in `.env.local` during this milestone. Therefore, live database connection, `admin:bootstrap`, `db:seed`, and end-to-end database-backed sign-in against Atlas remain pending until you add `MONGODB_URI` and `AUTH_SECRET` to `.env.local` (or Vercel environment variables).
- **Additional Documentation**: See [DATABASE_SCHEMA.md](file:///Users/lahiruharshanajayasinghe/Documents/insider-sri-lanka/docs/DATABASE_SCHEMA.md), [ADMIN_AUTH_SETUP.md](file:///Users/lahiruharshanajayasinghe/Documents/insider-sri-lanka/docs/ADMIN_AUTH_SETUP.md), and [ENVIRONMENT_SETUP.md](file:///Users/lahiruharshanajayasinghe/Documents/insider-sri-lanka/docs/ENVIRONMENT_SETUP.md).
