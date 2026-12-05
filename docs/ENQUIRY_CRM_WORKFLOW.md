# Enquiry CRM Workflow (`/contact` & `/admin/enquiries`)

1. **Public Submission (`POST /api/public/enquiries`)**:
   - Required: `fullName`, `whatsappNumber`, `cityDistrict`, `inquiryType`.
   - Optional: `courseId`, `message`.
   - Generates unique `INS-ENQ-<10 HEX>` reference, normalizes phone numbers, saves with `status: "NEW"`, and returns optional prefilled WhatsApp link.
   - If `MONGODB_URI` is missing or unreachable, returns `503` and displays an honest "Enquiry Not Saved" error + independent WhatsApp fallback.
2. **Enquiry State Machine (`ENQUIRY_ALLOWED_TRANSITIONS`)**:
   - `NEW` -> `CONTACTED`, `IN_PROGRESS`, `RESOLVED`, `CLOSED`
   - `CONTACTED` -> `IN_PROGRESS`, `RESOLVED`, `CLOSED`
   - `IN_PROGRESS` -> `CONTACTED`, `RESOLVED`, `CLOSED`
   - `RESOLVED` -> `IN_PROGRESS`, `CLOSED`, `ARCHIVED`
   - `CLOSED` -> `ARCHIVED`
   - `ARCHIVED` -> `[]` (terminal)
3. **Follow-Up Scheduling & Overdue Tracking**:
   - Super Admin logs contact attempts (`WHATSAPP`, `PHONE_CALL`, `EMAIL`, `IN_PERSON`, `INTERNAL_NOTE`), optional `scheduledFor` (stored in UTC, displayed in `Asia/Colombo`), and marks follow-ups complete.
   - Enquiries with `nextFollowUpAt < now` in non-terminal states surface on `/admin/dashboard` and `/admin/enquiries` (`Overdue Follow-ups Only` filter).
