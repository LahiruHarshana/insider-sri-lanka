# Application & Enquiry Data Privacy & Security

## Data Minimization

- Public forms collect only `fullName`, `whatsappNumber`, `cityDistrict`, optional `email`, `courseId`/`batchId`, and optional `message`.
- National ID (NIC), passport numbers, financial credentials, and payment details are **never** collected.

## Security & Access Controls

- **Public Abuse Prevention**: Zod validation, phone normalization, `idempotencyKey` deduplication, and MongoDB TTL-backed rate limiting (`enforcePublicSubmissionRateLimit`) to prevent spam across serverless instances.
- **No Public Lookup**: Applicant and enquiry records are never exposed via public lookup endpoints.
- **Admin Protection**: All `/api/admin/applications/*` and `/api/admin/enquiries/*` endpoints require `requireSuperAdminApi()` and set `Cache-Control: no-store`.
- **Safe Audit Logging**: `recordAuditLog()` stores actor, resource ID, reference code, and status transitions — never passwords, tokens, full message bodies, or raw PII.
- **Retention**: Operational records should be archived/purged on an institutional schedule by the Super Admin once an intake cohort closes.
