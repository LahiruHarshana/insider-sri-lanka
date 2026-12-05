# Academic Data Migration & Idempotent Seeding

## Overview

`scripts/seed-content.ts` migrates verified static academic data into MongoDB collections (`SiteSetting`, `Faculty`, `Course`, `SitePage`) using `$setOnInsert` so existing Super Admin edits are **never overwritten**.

## Seeded Records

1. **Courses (3 Verified Programmes)**:
   - `professional-foundation-in-eco-tourism` (`MODULES`: 6 modules, `FIXED_PRICE`, `Rs. 7,500`)
   - `ota-management-for-hoteliers` (`MODULES`: 5 modules, `ENQUIRE_FOR_FEE`, `null`)
   - `hospitality-english-pathway` (`TIERED_LEVELS`: 4 levels A1–B2, `FIXED_PRICE`, `Rs. 6,000`)
2. **Faculty (3 Verified Academic Members)**:
   - Emeritus Prof. Sarath Kotagama
   - Prof. Wasantha Liyanage
   - Lec. Thashila Yohani
3. **Site Pages (4)**: `home`, `courses`, `about`, `contact`.
4. **Site Setting (1)**: `primary`.

## Commands

```bash
# Preview upsert plan safely without touching MongoDB
npx tsx scripts/seed-content.ts --dry-run

# Apply idempotent seed to configured environment
npx tsx scripts/seed-content.ts --env=development
```
