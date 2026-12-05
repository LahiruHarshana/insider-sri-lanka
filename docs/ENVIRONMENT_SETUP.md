# Environment Configuration Guide

Copy `.env.example` to `.env.local` for local development. Never commit `.env.local` or any file containing real secrets.

## Variables

| Variable | Scope | Required For | Notes |
| :--- | :--- | :--- | :--- |
| `MONGODB_URI` | Server-only | Admin Auth, Bootstrap, Seed, System Status | Use separate Atlas databases for `development`, `preview`, and `production`. |
| `APP_ENV` | Server-only | Environment identification & CLI guards | `development`, `preview`, or `production`. |
| `AUTH_SECRET` | Server-only | Auth.js v5 session signing | Generate via `openssl rand -base64 32`. |
| `AUTH_URL` | Server-only | Auth.js canonical URL | `http://localhost:3000` locally; Vercel sets automatically. |
| `NEXT_PUBLIC_SITE_URL` | Public | Metadata / canonical URLs | Safe to expose publicly. |
| `CLOUDINARY_CLOUD_NAME` | Server-only | Future Media Library (Milestone 04+) | Leave empty until Cloudinary integration. |
| `CLOUDINARY_API_KEY` | Server-only | Future Media Library (Milestone 04+) | Leave empty until Cloudinary integration. |
| `CLOUDINARY_API_SECRET` | Server-only | Future Media Library (Milestone 04+) | Leave empty until Cloudinary integration. |

## Build-Time Safety

The application builds (`npm run build`) and serves all four public routes (`/`, `/courses`, `/about`, `/contact`) even when `MONGODB_URI` and `AUTH_SECRET` are not configured. Database-dependent actions fail safely with controlled `503` / configuration notices.
