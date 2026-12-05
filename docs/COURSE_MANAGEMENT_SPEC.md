# Course Management Specification

## Data Model (`src/models/Course.ts`)

- **Core Fields**: `title`, `slug` (unique lowercase), `shortDescription`, `description`, `academicDivision`, `duration`, `lectureHours`, `deliveryMode`, `targetAudience`, `outcomes`, `schedule`, `timezone` (`Asia/Colombo`), `featured`, `displayOrder`.
- **Truthful Fee Modes (`FEE_DISPLAY_MODES`)**:
  - `FIXED_PRICE`: Requires positive `feeAmount` (LKR); formats as `Rs. X,XXX` unless custom `feeDescription` is set.
  - `ENQUIRE_FOR_FEE`: Displays `Fee available on enquiry` (never `Rs. 0`).
  - `NOT_CONFIRMED`: Displays `Fee not confirmed — enquire`.
- **Dual Curriculum Architecture (`CURRICULUM_TYPES`)**:
  - `MODULES`: Ordered array of `{ number, title, summary, topics[] }`.
  - `TIERED_LEVELS`: Ordered array of `{ levelCode, title, duration, liveHours, practicalCamp, feeDisplayMode, feeAmount, feeLabel, summary }`.
- **Publishing & Concurrency**:
  - `publicationStatus`: `DRAFT` | `PUBLISHED` | `ARCHIVED`.
  - `revision`: Incremented on every mutation; `PATCH /api/admin/courses/[id]` requires `expectedRevision` (`409` on mismatch).
  - `publishedSnapshot`: Immutable snapshot frozen on publish and read by public pages.

## API Endpoints

- `GET /api/admin/courses` — Paginated list with search, status filter, and sort.
- `POST /api/admin/courses` — Create draft course.
- `GET /api/admin/courses/[id]` — Fetch single course.
- `PATCH /api/admin/courses/[id]` — Update draft/published working copy with `expectedRevision`.
- `POST /api/admin/courses/[id]/publish` — Completeness validation + snapshot freeze + `revalidateAcademicPublicPages("courses")`.
- `POST /api/admin/courses/[id]/unpublish` — Revert to `DRAFT` and clear `publishedSnapshot`.
- `POST /api/admin/courses/[id]/archive` — Archive course and clear `publishedSnapshot`.
- `GET /api/public/courses` & `GET /api/public/courses/[slug]` — Read-only published snapshots.
