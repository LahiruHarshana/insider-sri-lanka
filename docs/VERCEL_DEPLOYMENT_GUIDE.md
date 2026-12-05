# Vercel Deployment Guide (Preview/Staging -> Production)

## 1. Environment Separation

- **Preview / Staging**: Connect to a **non-production** MongoDB Atlas database (`insider_sri_lanka_staging`) and separate Cloudinary folder/preset. `VERCEL_ENV=preview` automatically triggers `Disallow: /` in `robots.ts` and `X-Robots-Tag: noindex, nofollow, noarchive`.
- **Production**: Connect to the **production** MongoDB Atlas M10+ (or replica-set enabled) cluster so multi-document transactions for atomic `CourseBatch.reservedSeats` updates are guaranteed.

## 2. Build & Runtime Configuration

- **Framework**: Next.js 16.5 App Router (`npm run build`).
- **Node.js Runtime**: `20.x` or `22.x` LTS (ensure Atlas IP/VPC network access allows Vercel serverless egress).
- **Do NOT auto-seed or auto-bootstrap in build commands**: Run `scripts/seed-content.ts` and `scripts/admin-bootstrap.ts` manually once per environment with explicit `--env=preview` or `--env=production`.

## 3. Staging Deployment Steps

1. Configure all required environment variables in Vercel **Preview** scope.
2. Deploy to Preview URL and verify `/api/health` returns `200 OK`.
3. Run `npx tsx scripts/seed-content.ts --env=preview`.
4. Run `npx tsx scripts/admin-bootstrap.ts --env=preview` to create the staging Super Admin.
5. Execute live staging E2E verification (Login, CMS Draft/Publish, Cloudinary upload, Course/Batch/Faculty CRUD, `/apply`, concurrent capacity=1 approval test, `/contact` Enquiry CRM).
6. Only after all Release Gate checks pass and owner authorization is granted, promote to the Production domain.
