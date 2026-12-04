# Insider Sri Lanka Hotel Management Institute

Full-stack Next.js (App Router) application for **Insider Sri Lanka Hotel Management Institute** and the **Center for Tourism, Hospitality & Environmental Studies** (Bandarawela, Sri Lanka).

## Technology Stack

- **Framework**: Next.js 16.5 (App Router, Turbopack, TypeScript strict mode)
- **Styling**: Tailwind CSS v4 with custom luxury design tokens (`#1B3B2B` Deep Forest Green, `#C8A24B` Warm Antique Gold, `#F8F7F4` Warm Ivory)
- **Typography**: `Cormorant Garamond` (editorial serif) & `Plus Jakarta Sans` (interface & body sans) via `next/font/google`
- **Motion & Interaction**: `motion` (`motion/react`), `gsap` (ScrollTrigger), `lenis` smooth scroll (with automatic `prefers-reduced-motion` support)
- **Icons**: `lucide-react`
- **Validation & Forms**: `zod`, `react-hook-form`, `@hookform/resolvers`
- **Future Backend Contracts**: Prepared architecture for MongoDB Atlas / Mongoose (`src/lib/db`), Cloudinary (`src/lib/cloudinary`), and protected Super Admin (`src/lib/auth`)

## Getting Started

Install dependencies and start the development server:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Quality Checks

```bash
npx tsc --noEmit
npm run lint
npm run build
```

## Project Structure

```text
src/
  app/                  # App Router pages, layout, global styles, API health route
  components/
    motion/             # SmoothScrollProvider, ScrollProgress, RevealText, RevealImage, ParallaxMedia, TiltCard
    shared/             # SectionEyebrow, EditorialHeading, LuxuryButton
    website/            # SiteHeader, MobileNavigation, HeroSection, InstituteIntroSection, CourseShowcase, EcosystemTimeline, FacultySpotlight, CampusContactSection, SiteFooter, WhatsAppButton
  content/              # Typed CMS-ready seed content (site config & home page)
  features/cms/         # Repository abstraction ready to swap seed data for MongoDB
  lib/                  # Utilities, Zod schemas, DB/Cloudinary/Auth contract stubs
  types/                # Strict TypeScript CMS contracts
public/images/editorial/ # Bespoke editorial concept visuals
docs/                   # Implementation progress log
```

## Regulatory & Truthfulness Policy

- Hotel booking and travel & destination management initiatives are presented strictly as **Launching Soon** pending statutory and SLTDA registrations.
- No unverified awards, university affiliations, campus photographs, or faculty portraits are fabricated.
