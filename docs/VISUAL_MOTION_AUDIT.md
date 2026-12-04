# Visual & Motion Audit — Insider Sri Lanka (Phase 01.1)

## 1. Audited Files

- `src/components/motion/SmoothScrollProvider.tsx`
- `src/components/motion/ScrollProgress.tsx`
- `src/components/motion/RevealText.tsx`
- `src/components/motion/RevealImage.tsx`
- `src/components/motion/ParallaxMedia.tsx`
- `src/components/motion/TiltCard.tsx`
- `src/components/website/SiteHeader.tsx`
- `src/components/website/MobileNavigation.tsx`
- `src/components/website/HeroSection.tsx`
- `src/components/website/InstituteIntroSection.tsx`
- `src/components/website/CourseShowcase.tsx`
- `src/components/website/EcosystemTimeline.tsx`
- `src/components/website/FacultySpotlight.tsx`
- `src/components/website/CampusContactSection.tsx`
- `src/components/website/SiteFooter.tsx`
- `src/components/website/WhatsAppButton.tsx`

## 2. Key Findings

### A. Motion Ownership & Architecture
1. **Unused GSAP ScrollTrigger**: `SmoothScrollProvider.tsx` registers `ScrollTrigger` and syncs it with `Lenis`, yet all scroll animations currently use Motion's `useScroll`. This leaves GSAP's `gsap.ticker` running without driving any timelines.
2. **Anchor Link Scrolling**: Hash links (`#institute`, `#courses`, `#ecosystem`, `#faculty`, `#contact`) should delegate to `lenis.scrollTo` when smooth scroll is active so navigation feels cohesive rather than abrupt.
3. **Parallax Edge Safety**: `ParallaxMedia.tsx` translates its child vertically without overscaling (`scale-105`/`scale-110`), which can risk slight edge exposure at extreme scroll positions if `distance` is increased.

### B. Section-by-Section Visual & UX Findings
1. **HeroSection**: Strong typography and palette, but can benefit from warmer atmospheric depth layering, refined decorative frame corner ticks, an animated scroll-line cue, and a smoother visual handoff into the Ivory Institute section.
2. **InstituteIntroSection**: Asymmetric layout is solid; image caption should explicitly note `"Editorial Visual Direction — Not Campus Photography"` for strict truthfulness, and the decorative rule/spacing rhythm can be tightened.
3. **CourseShowcase**: Sticky desktop visual works well after the stacked-image crossfade fix, but lacks a clear active-panel border/indicator on the right column and interactive stage pills on the sticky frame. Also, the OTA fee label should explicitly state `"Fee not confirmed — enquire"` to match factual accuracy.
4. **EcosystemTimeline**: Currently feels like three similar boxes along a line. Upgrading the timeline to a GSAP `ScrollTrigger`-scrubbed gold journey line with node illumination, stage progress counter, and distinct visual hierarchy between `Active Now` (Stage 01) and `Launching Soon` (Stages 02–03) will make it a true signature section.
5. **FacultySpotlight**: Three tall `3:4` dark-green monogram blocks dominate the section and feel like empty placeholders. Redesigning this into a **typography-first academic directory** with compact, CMS-ready portrait slots will make the section look intentional and prestigious even without portraits.
6. **SiteHeader**: Missing active-section underline state while scrolling through sections.
7. **CampusContactSection & SiteFooter**: Good structure; contact ledger and footer column rhythm can be sharpened with subtle architectural corner accents and link micro-interactions.

## 3. Refinement Plan

- **GSAP + ScrollTrigger**: Own the Ecosystem scrubbed timeline & node choreography, plus `ScrollTrigger.refresh()` on resize/load with `gsap.context()` and `gsap.matchMedia()` cleanup.
- **Motion**: Own Hero intro choreography, CourseShowcase image crossfade, RevealText/RevealImage, ScrollProgress, MobileNavigation, and WhatsAppButton.
- **Lenis**: Own desktop smooth wheel scrolling and smooth anchor navigation, disabled on `prefers-reduced-motion: reduce`.
