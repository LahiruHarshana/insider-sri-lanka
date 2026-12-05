# Production Environment Checklist

All backend secrets must be configured strictly in server-only environment variables (never `NEXT_PUBLIC_*`).

| Variable | Scope | Required | Purpose |
| :--- | :--- | :--- | :--- |
| `MONGODB_URI` | Server | **Yes** | MongoDB Atlas replica-set URI (distinct DB per environment). |
| `AUTH_SECRET` | Server | **Yes** | High-entropy 32+ byte secret (`openssl rand -base64 32`) for Auth.js v5 JWT/session signing. |
| `AUTH_URL` | Server | **Yes (Prod)** | Canonical `https://...` origin for Auth.js callbacks. |
| `NEXT_PUBLIC_SITE_URL` | Public/Build | **Yes (Prod)** | Canonical origin for `metadataBase`, `robots.txt` sitemap link, and `sitemap.xml`. |
| `CLOUDINARY_CLOUD_NAME` | Server | **Yes** | Cloudinary cloud identifier for signed uploads. |
| `CLOUDINARY_API_KEY` | Server | **Yes** | Cloudinary API key for server-side upload signing. |
| `CLOUDINARY_API_SECRET` | Server | **Yes** | Cloudinary API secret (server-only). |

## Bootstrap & Seed Commands (Manual, One-Time per Env)

```bash
npx tsx scripts/seed-content.ts --dry-run
npx tsx scripts/seed-content.ts --env=production
npx tsx scripts/admin-bootstrap.ts --env=production
```
