# Rollback, Backup & Incident Recovery Guide

## 1. Failed Deployment Rollback (Vercel)

1. Open Vercel Project -> **Deployments**.
2. Locate the last known-good Production deployment.
3. Click **Promote to Production** (or **Instant Rollback**).
4. Verify `/api/health`, `/`, `/courses`, `/contact`, `/apply`, and `/admin/login`.

## 2. Database Backup & Restore (MongoDB Atlas)

- Enable MongoDB Atlas Continuous Cloud Backup / daily snapshots before production launch.
- Test restoring a snapshot into an isolated staging cluster monthly.
- Never run destructive resets against production.

## 3. Secret Rotation & Admin Recovery

- **Compromised `AUTH_SECRET`**: Rotate `AUTH_SECRET` in Vercel Production and redeploy; all active JWT sessions are immediately invalidated.
- **Compromised Admin Account**: Set `isActive: false` or update `passwordChangedAt` on the `AdminUser` document in MongoDB Atlas; `requireSuperAdmin()` immediately revokes access on the next request.
- **Lost Super Admin Access**: Provision a new administrator via `npx tsx scripts/admin-bootstrap.ts --env=production` (never commit credentials or seed defaults).
