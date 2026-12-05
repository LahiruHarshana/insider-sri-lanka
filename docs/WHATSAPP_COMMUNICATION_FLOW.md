# WhatsApp Communication Flow

## Principles

- **Optional & User-Initiated**: WhatsApp is never required to persist an enquiry or application in MongoDB, and the browser never auto-sends messages.
- **No False Delivery Claims**: Opening a `wa.me` link sets `deliveryMode: "MANUAL_USER_ACTION"` and `delivered: false` via `manualWhatsAppProvider` (`src/lib/admissions/whatsapp.ts`).

## Templates

- **Applicant Enquiry**: Includes `INS-ENQ-...` reference (when saved), `inquiryType`, `fullName`, `whatsappNumber`, `cityDistrict`, optional `courseTitle`, and optional `message`, targeting the official institute number (`+94 71 236 6797`).
- **Applicant Application**: Includes `INS-APP-...` reference, `fullName`, `courseTitle`, optional `batchLabel`, and `Status: NEW (Pending Manual Review)`.
- **Admin CRM / Application Reply**: Opens `https://wa.me/<normalized-applicant-digits>?text=...` with a prefilled context-aware greeting containing the reference code, course, and status.
- **Future Provider Hook**: `WhatsAppNotificationProvider` interface isolates transport so an authorized WhatsApp Business API provider can be plugged in later without changing callers.
