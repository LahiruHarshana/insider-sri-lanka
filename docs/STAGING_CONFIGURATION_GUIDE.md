# Staging Configuration Guide

Configure secrets in `.env.local` on a trusted machine, or in the hosting project's Preview environment. Do not paste connection strings, `AUTH_SECRET`, or Cloudinary secrets into chat, tickets, or screenshots.

## 1. MongoDB Atlas

Create a separate database whose name contains `staging`, for example `insider_sri_lanka_staging`. Do not point staging at the production database.

- Database user: read and write on that database only.
- Network access: the current developer IP, plus the hosting provider's egress when a Preview deployment is created. Do not open `0.0.0.0/0` to make a test pass.
- URI form: `mongodb+srv://.../insider_sri_lanka_staging`. The database name in the path is required.
- TLS is implicit for `mongodb+srv://`. A `mongodb://` URI must include `tls=true`.

Put the URI in `MONGODB_URI`. Set `APP_ENV=preview` for staging CLI commands.

## 2. Auth.js

Generate a secret on the machine that will store it:

```bash
openssl rand -base64 32
```

Set `AUTH_SECRET` to that value. Set `AUTH_URL` and `NEXT_PUBLIC_SITE_URL` to the staging origin, including `https://` once the Preview URL exists. Locally both may be `http://localhost:3000`.

## 3. Cloudinary

Create or select a cloud for staging. Set server-only:

- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`

Do not create `NEXT_PUBLIC_` copies of the API key or secret. Uploads are signed by `POST /api/admin/media/sign`, and the folder must stay under `insider-sri-lanka`.

## 4. Readiness commands

```bash
npm run env:check
npm run db:check
npx tsx scripts/seed-content.ts --dry-run
npx tsx scripts/seed-content.ts --env=preview
npm run admin:bootstrap -- --env=preview
npm run db:reconcile-seats
npm run db:capacity
```

`db:check` writes a probe only when the database name is staging-safe. `db:capacity` creates temporary course, batch, and application rows and deletes them. `admin:bootstrap` prompts for an email and a hidden password of at least 12 characters. It refuses a second Super Admin and does not print the password.

Production seed or bootstrap also needs `--confirm-production`, and the database name must look like production. Do not run that pair until the owner authorizes production.

## 5. Vercel Preview

This workspace is not linked to a Vercel project. When the owner connects one:

1. Put the staging URI, Auth secret, Auth URL, site URL, and Cloudinary secrets in the Preview scope only.
2. Keep production values in the Production scope only.
3. Deploy a Preview deployment. Do not assign the public production domain.
4. Confirm `/robots.txt` disallows `/` while `VERCEL_ENV=preview`, and that responses include `X-Robots-Tag: noindex`.
5. Run the seed and bootstrap commands against the Preview database from a trusted shell, not from the build command.

Leave `HSTS_PRELOAD` unset until domain ownership and HTTPS coverage of the relevant subdomains are confirmed.

## 6. What this workspace already proved without secrets

`npm run env:check` reports every required variable MISSING. Public application and enquiry posts return 503 and do not save. Admin pages redirect anonymous visitors to `/admin/login`, and Admin APIs return 401.
