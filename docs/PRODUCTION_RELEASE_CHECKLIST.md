# Production Release Checklist

## Pre-Release Verification

- [x] `npx next typegen && npx tsc --noEmit` passes (0 errors)
- [x] `npm run lint` passes (0 errors)
- [x] `npm test` passes (31/31 tests)
- [x] `npm run build` succeeds (47 routes)
- [x] Security headers, CSP, `robots.ts`, `sitemap.ts`, and `X-Robots-Tag` verified
- [x] Atomic batch `reservedSeats` reservation implemented (no unsafe standalone fallback)
- [ ] Staging `MONGODB_URI`, `AUTH_SECRET`, and `CLOUDINARY_*` provisioned
- [ ] Staging `seed-content.ts` & `admin-bootstrap.ts` executed
- [ ] Live Super Admin login & logout verified on Staging
- [ ] Live CMS Draft -> Preview -> Publish verified on Staging
- [ ] Live Cloudinary upload + alt-text + delete guard verified on Staging
- [ ] Live concurrent `capacity: 1` dual-approval concurrency test passed on Atlas Staging
- [ ] Live `/apply` and `/contact` DB persistence verified on Staging
- [ ] Owner sign-off obtained before Production domain promotion
