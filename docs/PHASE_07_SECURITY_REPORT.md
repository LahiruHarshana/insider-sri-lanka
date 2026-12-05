# Phase 07 — Security Hardening Report

## Implemented Controls

- **HTTP Security Headers (`next.config.ts`, `src/lib/security/headers.ts`)**:
  - `Content-Security-Policy`: Restricts `default-src 'self'`, `object-src 'none'`, `frame-ancestors 'none'`, `base-uri 'self'`, `form-action 'self'`, `img-src 'self' data: blob: https://res.cloudinary.com`, `connect-src 'self' https://api.cloudinary.com https://res.cloudinary.com`, omits `'unsafe-eval'` in production.
  - `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`, `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`.
  - `X-Robots-Tag: noindex, nofollow, noarchive` on `/admin/*`, `/api/*`, and all non-production Vercel deployments (`VERCEL_ENV !== "production"`).
- **Authentication & Authorization**:
  - Auth.js v5 Credentials + `src/proxy.ts` + database-backed `requireSuperAdmin()` / `requireSuperAdminApi()` (`isActive`, `passwordChangedAt` checks).
  - Unauthenticated `/api/admin/*` returns `401` JSON with `Cache-Control: no-store`; `/admin/*` redirects `307` to `/admin/login`.
- **Rate Limiting & Data Protection**:
  - MongoDB TTL-backed rate limiting (`LoginAttemptModel`) for both Super Admin login and public enquiry/application submissions (`enforcePublicSubmissionRateLimit`).
  - No NIC/passport/payment collection; no public applicant lookup endpoints; no internal notes exposed publicly; audit logs omit secrets and raw PII.
