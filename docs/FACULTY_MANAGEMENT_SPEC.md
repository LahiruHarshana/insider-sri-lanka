# Faculty Management Specification

## Data Model (`src/models/Faculty.ts`)

- **Core Fields**: `name`, `professionalTitle`, `academicTitle`, `shortBio`, `biography`, `specialization`, `specializations[]`, `qualifications[]`, `imageAssetId` (optional MediaAsset ref), `portraitUrl`, `assignedCourses[]` (Course ObjectId refs), `displayOrder`.
- **Publishing & Concurrency**:
  - `publicationStatus`: `DRAFT` | `PUBLISHED` | `ARCHIVED`.
  - `revision`: Incremented on edits; `PATCH /api/admin/faculty/[id]` enforces `expectedRevision`.
  - `publishedSnapshot`: Frozen snapshot served to `/` and `/about` via `listPublishedFaculty()`.

## API Endpoints

- `GET /api/admin/faculty` & `POST /api/admin/faculty`
- `GET /api/admin/faculty/[id]` & `PATCH /api/admin/faculty/[id]`
- `POST /api/admin/faculty/[id]/publish` — Freezes `publishedSnapshot` and revalidates `/` and `/about`.
- `POST /api/admin/faculty/[id]/archive` — Sets `ARCHIVED` and clears `publishedSnapshot`.
- `GET /api/public/faculty` — Returns published faculty profiles sorted by `displayOrder`.
