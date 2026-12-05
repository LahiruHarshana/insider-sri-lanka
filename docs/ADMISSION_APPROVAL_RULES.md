# Manual Admission Approval Rules & Capacity Safety

## Central Application Transition Policy (`APPLICATION_ALLOWED_TRANSITIONS`)

- `NEW` -> `CONTACTED`, `IN_REVIEW`, `REJECTED`, `CANCELLED` (Direct `NEW -> APPROVED` is **disallowed** until reviewed/contacted)
- `CONTACTED` -> `IN_REVIEW`, `APPROVED`, `REJECTED`, `CANCELLED`
- `IN_REVIEW` -> `CONTACTED`, `APPROVED`, `REJECTED`, `CANCELLED`
- `APPROVED` -> `[]` (Admissions decision finalized; no routine reversal)
- `REJECTED` -> `[]` (Terminal)
- `CANCELLED` -> `[]` (Terminal)

## Manual Approval Checks (`transitionApplicationStatus`)

1. Requires Super Admin session (`requireSuperAdminApi()`).
2. Enforces optimistic concurrency (`expectedRevision`).
3. Verifies linked `Course` is `PUBLISHED`.
4. If `batchId` is present:
   - Verifies batch still belongs to the application's `courseId`.
   - Rejects `CANCELLED` or `COMPLETED` batches.
   - Executes inside a MongoDB transaction (`session.withTransaction(...)`, with standalone fallback), counting `APPROVED` applications for `batchId` and rejecting with `409 ConflictError` if `approvedCount >= batch.capacity`.
5. Records `approvedAt`, `reviewedAt`, `reviewedBy`, `decisionMeta`, `statusHistory`, and audit log (`APPLICATION_APPROVED`).
6. Note: `APPROVED` represents a confirmed admissions decision, pending any institutional onboarding outside this web module.
