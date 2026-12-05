# Student Application Workflow (`/apply`)

1. **Course & Batch Discovery**: `/apply` loads `PUBLISHED` courses and eligible `CourseBatch` documents (`status` in `["UPCOMING", "OPEN"]`, `applicationsOpen: true`, within `applicationOpenDate`/`applicationCloseDate`, and approved seat count `< capacity`).
2. **Data Minimization**: Collects `fullName`, `whatsappNumber`, `cityDistrict`, optional `email`, `courseId`, optional `batchId`, optional `message`, and explicit `privacyAcknowledged` + `accuracyConfirmed` checkboxes. Never requests NIC, passport, or payment data.
3. **Idempotency & Rate Limiting**: Client supplies a per-submission `idempotencyKey`; server enforces MongoDB TTL rate limiting (`12` submissions / 15 min / IP) and deduplicates retries via unique sparse `idempotencyKey` index.
4. **Initial Status**: Every new application is created with `status: "NEW"` and a collision-resistant `INS-APP-<10 HEX>` reference. Automatic admission is strictly disallowed.
5. **Confirmation**: Displays `referenceCode`, selected programme/batch, `Status: NEW (Pending Manual Review)`, and an optional WhatsApp follow-up link.
