# Batch Management Specification

## Data Model (`src/models/CourseBatch.ts`)

- **Core Fields**: `courseId` (ObjectId ref `Course`), `batchName`, `batchReference` (unique uppercase), `startDate`, `endDate`, `applicationOpenDate`, `applicationCloseDate`, `schedule`, `deliveryMode`, `applicationsOpen`, `capacity`, `status`, `internalNotes`, `revision`.
- **Chronological & Capacity Rules (`src/lib/validation/academic.ts`)**:
  - `endDate >= startDate` when both provided.
  - `applicationCloseDate >= applicationOpenDate` when both provided.
  - `capacity` must be a positive integer or `null`.

## Lifecycle State Machine (`BATCH_ALLOWED_TRANSITIONS`)

- `DRAFT` -> `UPCOMING`, `OPEN`, `CANCELLED`
- `UPCOMING` -> `OPEN`, `CLOSED`, `CANCELLED`
- `OPEN` -> `CLOSED`, `IN_PROGRESS`, `CANCELLED`
- `CLOSED` -> `OPEN`, `IN_PROGRESS`, `CANCELLED`
- `IN_PROGRESS` -> `COMPLETED`, `CANCELLED`
- `COMPLETED` -> `[]` (Terminal lock — edits and transitions rejected)
- `CANCELLED` -> `[]` (Terminal lock — edits and transitions rejected)
- Transitioning to `OPEN` requires the linked `Course` to have `publicationStatus === "PUBLISHED"`.

## API Endpoints

- `GET /api/admin/batches` & `POST /api/admin/batches`
- `GET /api/admin/batches/[id]` & `PATCH /api/admin/batches/[id]` (requires `expectedRevision`)
- `POST /api/admin/batches/[id]/transition` (`{ nextStatus, applicationsOpen? }`)
- `GET /api/public/batches` — Returns `UPCOMING`, `OPEN`, and `IN_PROGRESS` batches with `internalNotes` stripped.
