# Phase 02.1 — Exact Template Typography Update (Geist + Inter)

## 1. Font Replacement Summary

- **Previous Fonts**: `Cormorant Garamond` (editorial serif) + `Plus Jakarta Sans` (body/UI sans-serif).
- **New Fonts (matching reference template)**: `Geist` (`--font-geist`) for headings, navigation, buttons, course titles, faculty names, and labels + `Inter` (`--font-inter`) for body copy, descriptions, curriculum summaries, and form inputs.

## 2. Files Modified

- `src/app/layout.tsx`: Replaced `Cormorant_Garamond` and `Plus_Jakarta_Sans` imports with `Geist` (`300`, `400`, `500`, `600`) and `Inter` (`400`, `500`, `600`) via `next/font/google` with `display: "swap"`.
- `src/app/globals.css`: Updated `@theme inline` tokens (`--font-heading`, `--font-body`, `--font-geist`, `--font-sans`), set `body` font-family to `var(--font-body)` (Inter), and added `.font-geist { font-family: var(--font-heading); }` without `!important`.
- **Components & Pages**: Replaced all `font-serif` usages with `font-geist` across `src/components/shared/`, `src/components/website/`, `src/components/admin/`, `src/app/(website)/`, and `src/app/(admin)/`.
- **Line-Height & Spacing Adjustments**:
  - Tuned Hero `h1` sizing and weights (`font-medium leading-[1.12] tracking-tighter`, `lg:text-[3.35rem]` on Home and `lg:text-[3.25rem]` on `/courses`, `/about`, `/contact`) to match Geist's geometric proportions.
  - Added `whitespace-nowrap` to desktop pill links and switched the desktop pill bar breakpoint in `SiteHeader.tsx` and `MobileNavigation.tsx` to `lg:` (`1024px+`) so `768px` tablets use the clean mobile drawer without 2-line pill wrapping.

## 3. Verification Results

- **TypeScript (`npx next typegen && npx tsc --noEmit`)**: Passed (0 errors).
- **ESLint (`npm run lint`)**: Passed (0 errors).
- **Automated Tests (`npm test`)**: 9/9 passed.
- **Production Build (`npm run build`)**: Passed (all 12 routes compiled cleanly with `Geist` and `Inter` bundled).
- **Browser Verification (`http://localhost:3011`)**:
  - `0` console errors and `0` failed network requests across `/`, `/courses`, `/about`, and `/contact` (`2` `.woff2` font requests returned HTTP `200` on every route).
  - `0` horizontal overflow across `1440x900`, `1024x768`, `768x1024`, `393x852`, and `375x812`.
  - Verified accordion toggling on `/courses`, enquiry form fields on `/contact`, and mobile navigation drawer open/close on `375x812`.
