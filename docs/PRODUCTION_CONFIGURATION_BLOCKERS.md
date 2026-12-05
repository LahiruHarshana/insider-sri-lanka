# Production Configuration Blockers

Production deployment is not authorized. These items block owner acceptance.

## Missing secrets

Checked by `npm run env:check` on 5 December 2026. No values were printed.

| Variable | Status | Where to set it |
| :--- | :--- | :--- |
| `MONGODB_URI` | MISSING | Atlas staging database first, production database only after acceptance. |
| `AUTH_SECRET` | MISSING | `openssl rand -base64 32`, stored as a server secret. |
| `AUTH_URL` | MISSING | Exact origin for that environment. |
| `NEXT_PUBLIC_SITE_URL` | MISSING | Public canonical origin. This one may be public. |
| `CLOUDINARY_CLOUD_NAME` | MISSING | Server environment. |
| `CLOUDINARY_API_KEY` | MISSING | Server environment. |
| `CLOUDINARY_API_SECRET` | MISSING | Server environment. Never a `NEXT_PUBLIC_` variable. |
| `APP_ENV` | MISSING | `preview` for staging CLI runs, `production` only for an authorized production run. |

## Integrations not executed

- Atlas connection, TLS, pool, indexes, and transactions.
- Idempotent seed and a second seed to prove no duplicates.
- Super Admin bootstrap, login, logout, revocation, and disabled-account behavior.
- CMS draft, preview, publish, cache invalidation, and restore.
- Cloudinary upload and referenced-media deletion protection.
- Course, batch, and faculty publish flows.
- Real application and enquiry records, manual approval, and CRM follow-up.
- Two-process capacity-1 approval on a replica set.
- `reservedSeats` reconciliation. No existing rows could be inspected.

## Deployment and policy

- No Vercel project is linked. No Preview URL exists.
- `HSTS_PRELOAD` must stay unset until the owner confirms the production domain and HTTPS on subdomains. Current production responses send `includeSubDomains` without `preload`.
- Lighthouse was not run. No performance scores are available.
- Do not run `scripts/seed-content.ts --env=production` or `scripts/admin-bootstrap.ts --env=production` until the owner authorizes that database. Both commands now also require `--confirm-production`.

## Already safe without those secrets

- Anonymous visitors cannot open Admin pages or Admin APIs.
- Public application and enquiry posts return 503 when the database is absent.
- The production build completes.
- Security headers on a local production server omit HSTS preload and omit `unsafe-eval`.
