# Phase 07 — Production Readiness Audit

## Audit Scope & Baseline

- Audited repository at commit baseline `1e9a20b` (with Phase 01–06 uncommitted work in workspace).
- Checked `.env*` (`.env.local` absent; only `.env.example` present), `next.config.ts`, `src/proxy.ts`, `src/lib/auth/*`, `src/models/*`, `src/features/applications/service.ts`, `scripts/admin-bootstrap.ts`, `scripts/seed-content.ts`, `src/app/layout.tsx`, and test suites.

## Findings & Resolutions

| Severity | Finding | Resolution Status |
| :--- | :--- | :--- |
| **BLOCKER** | `transitionApplicationStatus` in `src/features/applications/service.ts` counted `APPROVED` applications inside a transaction and fell back to non-transactional execution on standalone MongoDB without an atomic write-conflicting seat reservation on `CourseBatch`. | **RESOLVED**: Added `reservedSeats` to `CourseBatchModel`, atomic `findOneAndUpdate` conditional predicate (`reservedSeats < capacity`) inside MongoDB transaction, atomic `ApplicationModel.findOneAndUpdate` guard, and **fail-closed `503`** when transactions are unsupported. |
| **BLOCKER** | Missing `.env.local` (`MONGODB_URI`, `AUTH_SECRET`, `CLOUDINARY_*`) prevents live Atlas, Auth.js session, Cloudinary upload, and real concurrency execution in this workspace. | **OPEN (ENV PREREQUISITE)**: Documented exact setup steps; live DB/Auth/Cloudinary tests marked `BLOCKED` honestly. |
| **HIGH** | `next.config.ts` lacked HTTP security headers (CSP, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `Strict-Transport-Security`, `X-Robots-Tag`) and `images.remotePatterns` for `res.cloudinary.com`. | **RESOLVED**: Added `src/lib/security/headers.ts` and configured global + `/admin/*` + `/api/*` headers and Cloudinary `remotePatterns` in `next.config.ts`. |
| **MEDIUM** | Missing `src/app/robots.ts` and `src/app/sitemap.ts`, and `layout.tsx` lacked `metadataBase` from `NEXT_PUBLIC_SITE_URL`. | **RESOLVED**: Added `robots.ts` (blocks indexing on `VERCEL_ENV !== "production"`), `sitemap.ts` (domain-safe), and `metadataBase` helper. |
| **LOW** | `scripts/admin-bootstrap.ts` and `scripts/seed-content.ts` already enforce `--env=` and `$setOnInsert` safety; no unsafe default admin exists. | **VERIFIED** |
