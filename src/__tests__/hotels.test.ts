import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { hotelCreateSchema } from "../lib/validation/hotel";
import { managedHotelSeeds } from "../content/hotel-seeds";

describe("hotel validation", () => {
  it("accepts seeded hotel payloads", () => {
    for (const seed of managedHotelSeeds) {
      const parsed = hotelCreateSchema.safeParse({
        ...seed,
        websiteUrl: seed.websiteUrl || "",
        mapsUrl: seed.mapsUrl || "",
      });
      assert.equal(parsed.success, true, `Expected valid seed: ${seed.slug}`);
    }
  });
});