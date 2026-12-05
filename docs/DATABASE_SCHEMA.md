# MongoDB Atlas Schema & Index Reference

Database connection is managed in `src/lib/db/connection.ts` using Mongoose connection pooling (`maxPoolSize: 10`), cached `globalThis.__mongooseCache`, `serverSelectionTimeoutMS: 5000`, and `socketTimeoutMS: 30000`.

## Collections

1. **`admin_users`** (`src/models/AdminUser.ts`)
   - Fields: `email` (unique, lowercase), `passwordHash` (`select: false`), `role` (`SUPER_ADMIN`), `isActive`, `lastLoginAt`, `passwordChangedAt`, `createdAt`, `updatedAt`.
   - Indexes: `{ email: 1 }` (unique), `{ isActive: 1, role: 1 }`.
   - Serialization: `serializeAdminUser()` strips `passwordHash`.

2. **`login_attempts`** (`src/models/LoginAttempt.ts`)
   - Purpose: MongoDB-backed brute-force throttling across serverless instances.
   - Fields: `key` (unique), `count`, `windowStart`, `blockedUntil`, `expiresAt`.
   - Indexes: `{ key: 1 }` (unique), `{ expiresAt: 1 }` (`expireAfterSeconds: 0` TTL index).

3. **`admin_audit_logs`** (`src/models/AdminAuditLog.ts`)
   - Fields: `adminId` (ref `AdminUser`), `adminEmail`, `action`, `resourceType`, `resourceId`, `metadata`, `createdAt`.
   - Indexes: `{ createdAt: -1 }`, `{ adminId: 1, createdAt: -1 }`, `{ resourceType: 1, action: 1 }`.

4. **`site_pages`** (`src/models/SitePage.ts`)
   - Fields: `slug` (unique), `title`, `status` (`DRAFT | PUBLISHED | ARCHIVED`), `draft`, `published`, `revision`, `publishedAt`, `createdAt`, `updatedAt`.
   - Indexes: `{ slug: 1 }` (unique), `{ status: 1 }`.

5. **`site_settings`** (`src/models/SiteSetting.ts`)
   - Fields: `key` (unique), `brandName`, `instituteName`, `academicCenterName`, `phones`, `whatsappPrimary`, `whatsappSecondary`, `address`, `socialLinks`, `branding`, `seoDefaults`, `regulatoryFooter`, `createdAt`, `updatedAt`.
   - Indexes: `{ key: 1 }` (unique).

6. **`courses`** (`src/models/Course.ts`)
   - Fields: `title`, `slug` (unique), `description`, `academicDivision`, `duration`, `schedule`, `feeLabel`, `modules`, `facultyRefs` (ref `Faculty`), `publicationStatus`, `seo`, `createdAt`, `updatedAt`.
   - Indexes: `{ slug: 1 }` (unique), `{ publicationStatus: 1 }`.

7. **`course_batches`** (`src/models/CourseBatch.ts`)
   - Fields: `courseId` (ref `Course`), `batchName`, `startDate`, `endDate`, `schedule`, `applicationsOpen`, `capacity`, `status`, `createdAt`, `updatedAt`.
   - Indexes: `{ courseId: 1, status: 1 }`, `{ applicationsOpen: 1 }`.

8. **`faculty`** (`src/models/Faculty.ts`)
   - Fields: `name`, `academicTitle`, `biography`, `specialization`, `qualifications`, `imageAssetId` (ref `MediaAsset`), `assignedCourses`, `displayOrder`, `publicationStatus`, `createdAt`, `updatedAt`.
   - Indexes: `{ displayOrder: 1, publicationStatus: 1 }`, `{ name: 1 }`.

9. **`applications`** (`src/models/Application.ts`)
   - Fields: `referenceCode` (unique), `fullName`, `whatsappNumber`, `cityDistrict`, `courseId` (ref `Course`), `batchId` (ref `CourseBatch`), `status` (`NEW | CONTACTED | IN_REVIEW | APPROVED | REJECTED | CANCELLED`), `internalNotes`, `decisionMeta`, `createdAt`, `updatedAt`.
   - Indexes: `{ referenceCode: 1 }` (unique), `{ status: 1, createdAt: -1 }`, `{ courseId: 1 }`.

10. **`enquiries`** (`src/models/Enquiry.ts`)
    - Fields: `inquiryType` (`STUDENT_COURSE_ENQUIRY | GENERAL_ENQUIRY | HOTEL_PARTNER_INTEREST`), `fullName`, `whatsappNumber`, `cityDistrict`, `message`, `status`, `internalNotes`, `createdAt`, `updatedAt`.
    - Indexes: `{ status: 1, createdAt: -1 }`, `{ inquiryType: 1 }`.

11. **`media_assets`** (`src/models/MediaAsset.ts`)
    - Fields: `publicId` (unique), `secureUrl`, `resourceType`, `width`, `height`, `fileSize`, `altText`, `uploadedBy` (ref `AdminUser`), `createdAt`.
    - Indexes: `{ publicId: 1 }` (unique), `{ createdAt: -1 }`.
