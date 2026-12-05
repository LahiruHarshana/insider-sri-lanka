# Phase 06 — Student Application & Enquiry Management System Report

## Summary

Phase 06 implements two separated workflows — **General Enquiries** (`/contact` + Enquiry CRM) and **Formal Student Applications** (`/apply` + Manual Admission Approval) — integrated with the existing Courses, Batches, Super Admin authentication, Dashboard, Audit Logs, and Royal Amethyst Purple UI.

## Implemented Architecture

1. **Models & State Machines**
   - `src/lib/admissions/constants.ts`: Client-safe enums & central transition policies (`APPLICATION_ALLOWED_TRANSITIONS`, `ENQUIRY_ALLOWED_TRANSITIONS`, `PUBLIC_INQUIRY_LABELS`).
   - `src/models/Application.ts`: Extended with `email`, `message`, `idempotencyKey` (unique sparse), `privacyAcknowledged`, `accuracyConfirmed`, `submittedAt`, `reviewedAt`, `approvedAt`, `rejectedAt`, `reviewedBy`, `statusHistory[]`, `revision`, and compound indexes.
   - `src/models/Enquiry.ts`: Extended with `enquiryReference` (unique uppercase `INS-ENQ-...`), `inquiryLabel`, `courseId`, `idempotencyKey` (unique sparse), `nextFollowUpAt`, `lastContactedAt`, `assignedAdminId`, `followUps[]`, `statusHistory[]`, `revision`, and follow-up indexes.

2. **Public Submission Workflows & Abuse Prevention**
   - `src/lib/admissions/rate-limit.ts`: MongoDB TTL-backed rate limiter (`LoginAttemptModel`) for public submissions (serverless-safe).
   - `src/lib/admissions/references.ts`: Collision-resistant `INS-APP-...` and `INS-ENQ-...` generators (`crypto.randomBytes`), phone normalization, and `Asia/Colombo` formatting.
   - `POST /api/public/enquiries` & upgraded `src/components/website/EnquiryForm.tsx` on `/contact`: Persists enquiries to MongoDB when configured, returns `INS-ENQ-...` with optional WhatsApp continuation, and fails closed (`503`) with an honest "Enquiry Not Saved" alert + independent WhatsApp fallback when `MONGODB_URI` is absent.
   - `POST /api/public/applications` & `src/app/(website)/apply/page.tsx` (`ApplicationForm.tsx`): Validates published courses and eligible batches (status, `applicationsOpen`, date window, remaining seats), enforces privacy/accuracy checks and idempotency keys, and always initializes applications with `status: "NEW"`.

3. **Manual Admission Approval & Enquiry CRM**
   - `src/features/applications/service.ts`: Enforces review-before-approval (`NEW` cannot transition directly to `APPROVED`), terminal state locks (`APPROVED`, `REJECTED`, `CANCELLED`), batch course/status/capacity checks inside MongoDB transactions (with standalone fallback), optimistic concurrency (`revision`), and audit logs.
   - `src/features/enquiries/service.ts`: Manages status transitions, internal notes, follow-up logging (`WHATSAPP`, `PHONE_CALL`, `EMAIL`, `IN_PERSON`, `INTERNAL_NOTE`), `nextFollowUpAt` scheduling, follow-up completion, and overdue tracking.
   - Admin APIs: `/api/admin/applications/*` and `/api/admin/enquiries/*` (all protected by `requireSuperAdminApi()` and `Cache-Control: no-store`).
   - Admin UIs: `/admin/applications`, `/admin/applications/[id]`, `/admin/enquiries`, `/admin/enquiries/[id]`, updated `AdminWorkspaceShell.tsx`, and live admissions/CRM metrics on `/admin/dashboard`.

## Verification Summary

- `npx next typegen && npx tsc --noEmit`: passed (0 errors).
- `npm run lint`: passed (0 errors).
- `npm test`: **26/26 tests passed** (`src/__tests__/admissions-and-crm.test.ts` + all existing Phase 03/04/05 suites).
- `npm run build`: succeeded cleanly (45 static/PPR/dynamic routes).
- HTTP verification (`http://localhost:3015`): `/api/admin/applications` (`401`), `/api/admin/enquiries` (`401`), `/admin/applications` (`307`), `/admin/enquiries` (`307`), `/apply` (`200`), `/contact` (`200`), `/courses` (`200`), `POST /api/public/enquiries` without DB (`503`).
- Browser QA (`http://localhost:3015`): Verified `/courses`, `/apply` (1280x800 & 375x812), `/contact` (confirmed `503` honest non-saved state + WhatsApp fallback), and `/admin/login` with 0 console errors and 0 horizontal overflow.

## Environment Limitations & Production Prerequisites

- `.env.local` (`MONGODB_URI`, `AUTH_SECRET`, Cloudinary credentials) is not configured in this workspace.
- Therefore, **live persisted MongoDB E2E write/read CRUD, concurrent approval transactions against Atlas, and authenticated Super Admin browser sessions are marked unverified in this environment** and must be tested once `.env.local` is provisioned against a non-production database.
