# Phase 07.1 — Live Integration Report

Date: 5 December 2026

The application remains **code complete**. It is **not** ready for production owner acceptance. Live Atlas, Auth.js, Cloudinary, CMS, and admissions integrations were not executed because this workspace has no `.env.local` and no hosting secret store was available.

A local Git tag `checkpoint/phase-07.1-pre` records the tree from before this phase. It was not pushed.

`docs/CLOUDINARY_MEDIA_SETUP.md` is not in the repository. Cloudinary behavior was verified from `src/lib/cloudinary/config.ts`, `src/app/api/admin/media/sign/route.ts`, and `.env.example`.

## What was implemented

- `npm run env:check` classifies each variable as CONFIGURED, MISSING, INVALID FORMAT, or UNVERIFIED. It does not print values.
- `npm run db:check` connects only when `MONGODB_URI` is configured, then checks identity, replica-set topology, schema registration, indexes, transactions, and a write to `staging_integration_probes`. Writes run only when the database name contains staging, preview, development, or test.
- `npm run db:reconcile-seats` is dry-run by default. `--apply` sets `reservedSeats` to the count of APPROVED applications for that batch, and only on a staging-safe database. It does not zero counters.
- `npm run db:capacity` runs the capacity-1 approval race in two processes, plus retry, unlimited capacity, cancelled batch, and stale revision. It deletes its own probe records.
- Seed and `admin:bootstrap` refuse a database whose name does not match `--env`. Production also requires `--confirm-production`.
- Production HSTS is `max-age=63072000; includeSubDomains`. `preload` is added only when `HSTS_PRELOAD=true`.
- Cloudinary signed uploads accept only folders under `insider-sri-lanka`.
- `/admin/login` reads `searchParams` inside `<Suspense>`, which removed a development console exception.

## What was unit-tested

`npm test`: 34 passed, 0 failed.

That includes the new environment and database-name guards, the atomic seat filter, and the HSTS preload opt-in. These tests do not open Atlas or Cloudinary.

## What was integration-tested

`npm run env:check` on this machine:

| Name | Status |
| :--- | :--- |
| MONGODB_URI | MISSING |
| AUTH_SECRET | MISSING |
| AUTH_URL | MISSING |
| NEXT_PUBLIC_SITE_URL | MISSING |
| CLOUDINARY_CLOUD_NAME | MISSING |
| CLOUDINARY_API_KEY | MISSING |
| CLOUDINARY_API_SECRET | MISSING |
| APP_ENV | MISSING |
| MongoDB live connectivity | UNVERIFIED |
| Cloudinary API authentication | UNVERIFIED |
| Auth.js session | UNVERIFIED |

`npm run db:check`, `npm run db:reconcile-seats`, and `npm run db:capacity` exited 2 with BLOCKED. No database was contacted.

`npx tsx scripts/seed-content.ts --dry-run` opened no connection and planned:

- 1 site setting (`primary`)
- 3 faculty records
- 3 courses
- 4 CMS pages: home, courses, about, contact

The seed still uses `$setOnInsert` only, so a later real run will not overwrite Admin edits. It was not executed.

Public writes without a database fail closed:

- `POST /api/public/applications` with a valid probe body returned `503 CONFIGURATION_ERROR`.
- `POST /api/public/enquiries` with a valid probe body returned `503 CONFIGURATION_ERROR`.

Nothing was stored.

## What was browser-tested

Against `http://localhost:3000` with `node scripts/browser-smoke.mjs`:

- `/`, `/courses`, `/about`, `/contact`, `/apply`, and `/admin/login`
- Widths 375, 393, 768, 1024, 1440, and 1920
- Result: SMOKE PASS. No horizontal overflow and no console errors on those routes.

The home page rendered the Royal Amethyst hero, pill navigation, and programme cards. `/admin/login` rendered the sign-in form and the notice that `MONGODB_URI` and `AUTH_SECRET` are not configured. No credentials were submitted.

Unauthenticated checks on the dev server:

- `/admin/dashboard`, `/admin/cms`, `/admin/media`, `/admin/settings`, `/admin/courses`, `/admin/batches`, `/admin/faculty`, `/admin/applications`, and `/admin/enquiries` returned `307` to `/admin/login`.
- `GET /api/admin/me` and `GET /api/admin/system/status` returned `401`.
- `GET /api/health` returned `200`.

Authenticated Admin, CMS, media, course, batch, faculty, application, and enquiry screens were not opened. There is no staging session.

## Production build and headers

`npm run build` compiled successfully and generated 47 app routes.

`next start` on port 3018 returned:

- `Content-Security-Policy` without `unsafe-eval`
- `X-Frame-Options: DENY`
- `X-Content-Type-Options: nosniff`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy: camera=(), microphone=(), geolocation=()`
- `Strict-Transport-Security: max-age=63072000; includeSubDomains`

`preload` was absent. Do not set `HSTS_PRELOAD=true` until the owner confirms the production domain and HTTPS on the subdomains that would be locked in.

## Staging deployment

No `.vercel` project and no Vercel CLI session were available. No staging URL was created. Deployment is NOT TESTED.

## Release readiness

| # | Item | Status | Evidence |
| :--- | :--- | :--- | :--- |
| 1 | MongoDB Connection | BLOCKED | `db:check` exited 2. `MONGODB_URI` missing. |
| 2 | Database Seeding | BLOCKED | Dry-run only. No database write. |
| 3 | Super Admin Bootstrap | BLOCKED | No database and no owner-provided account. |
| 4 | Login and Logout | BLOCKED | Login page renders. No valid or invalid credential round-trip was run. |
| 5 | Protected Admin Routes | PASS | Unauthenticated HTML routes redirect to `/admin/login`. Admin APIs return 401. |
| 6 | CMS Draft Save | BLOCKED | No Admin session or database. |
| 7 | CMS Preview | BLOCKED | No Admin session or database. |
| 8 | CMS Publish | BLOCKED | No Admin session or database. |
| 9 | Public Cache Invalidation | BLOCKED | No publish was performed. |
| 10 | Cloudinary Upload | BLOCKED | Cloudinary variables missing. |
| 11 | Course CRUD | BLOCKED | No database. |
| 12 | Batch CRUD | BLOCKED | No database. |
| 13 | Faculty CRUD | BLOCKED | No database. |
| 14 | Student Application Submission | BLOCKED | Valid submission returned 503 and was not saved. |
| 15 | Manual Approval | BLOCKED | No database session. |
| 16 | Concurrent Seat Capacity Safety | BLOCKED | Unit filter tests pass. The two-process Atlas probe did not run. |
| 17 | Enquiry Submission | BLOCKED | Valid submission returned 503 and was not saved. |
| 18 | Enquiry CRM Follow-ups | BLOCKED | No database session. |
| 19 | Audit Logging | BLOCKED | Code exists. No live audit row was written. |
| 20 | Staging Deployment | NOT TESTED | No Vercel project or deployment URL. |
| 21 | Security Headers | PASS | Production server on port 3018 returned the header set above, without `preload`. |
| 22 | Production Build | PASS | `npm run build`, 47 routes, TypeScript step finished. |
| 23 | Performance Audit | NOT TESTED | Lighthouse was not run. No scores are claimed. |
| 24 | Final Public Regression Testing | PASS | Viewport smoke passed on the six public/login routes. Authenticated Admin regression is blocked. |

Production deployment is not authorized. Critical items 1–4, 6–19 remain blocked.
