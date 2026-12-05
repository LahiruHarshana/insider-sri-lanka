# Real End-to-End Test Results

Date: 5 December 2026. Workspace: Insider Sri Lanka. No `.env.local`.

| Flow | Layer | Result |
| :--- | :--- | :--- |
| Environment classification | `npm run env:check` | Executed. All required variables MISSING. Live services UNVERIFIED. |
| Database connectivity, indexes, transactions, probe write | `npm run db:check` | BLOCKED. Exit 2. No connection. |
| Seed plan | `scripts/seed-content.ts --dry-run` | Executed. 3 courses, 3 faculty, 4 pages, 1 site setting. No connection. |
| Seed write and repeat-seed duplicate check | Staging database | BLOCKED. |
| Super Admin bootstrap | `admin:bootstrap` | BLOCKED. Not run, because it would prompt for a password and has no database. |
| Invalid login, valid login, logout, disabled account, session expiry | Browser | BLOCKED. `/admin/login` renders and states that sign-in is disabled until `MONGODB_URI` and `AUTH_SECRET` exist. No credentials were entered by this test. |
| Anonymous Admin route protection | HTTP | PASS. Nine Admin pages returned 307 to `/admin/login`. `/api/admin/me` and `/api/admin/system/status` returned 401. |
| CMS draft, preview, publish, cache, audit, restore | Browser + database | BLOCKED. |
| Cloudinary signed upload, library, publish, cleanup | Browser + Cloudinary | BLOCKED. |
| Course, batch, and faculty CRUD | Database | BLOCKED. |
| Public application save, reference, Admin review, manual approval | Database | BLOCKED. A valid body returned 503 and was not saved. |
| Capacity 1 concurrent approval | `npm run db:capacity` | BLOCKED. Exit 2. Not claimed from unit tests. |
| Contact enquiry, CRM follow-up, dashboard count | Database | BLOCKED. A valid body returned 503 and was not saved. |
| WhatsApp | Link format | Unit-tested previously. No message was sent. |
| Public pages at six widths | `node scripts/browser-smoke.mjs http://localhost:3000` | PASS. 36 page/viewport combinations, no overflow, no console errors. |
| Production headers | `next start` port 3018 | PASS. HSTS present without `preload`. Production CSP omits `unsafe-eval`. |
| Production build | `npm run build` | PASS. 47 routes. |
| Lighthouse | Staging URL | NOT TESTED. No scores recorded. |
| Vercel Preview | Deployment | NOT TESTED. No project link and no URL. |

Authenticated Admin behavior, draft leakage, and cache invalidation cannot be marked passed until a staging database and a staging Super Admin exist.
