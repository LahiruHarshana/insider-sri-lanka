import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildCoursesJsonLd,
  courseOfferFromFeeLabel,
  publicPageMetadata,
} from "../lib/seo/site";

describe("public SEO", () => {
  it("uses a canonical path and does not invent a price for enquiry-only fees", () => {
    const meta = publicPageMetadata({
      title: "Courses & Programs",
      description: "Programmes",
      path: "/courses",
    });
    assert.equal(meta.alternates?.canonical, "/courses");
    assert.equal(courseOfferFromFeeLabel("Rs. 7,500")?.price, "7500");
    assert.equal(courseOfferFromFeeLabel("Level 1: Rs. 6,000"), null);
    assert.equal(courseOfferFromFeeLabel("Fee not confirmed — enquire"), null);
  });

  it("publishes four courses with structured offers for confirmed programme fees", () => {
    const graph = buildCoursesJsonLd()["@graph"] as Array<Record<string, unknown>>;
    assert.equal(graph.length, 4);
    const priced = graph.filter((course) => course.offers);
    assert.equal(priced.length, 4);
    const ecoTourism = graph.find((course) =>
      String(course.name).includes("Ecotourism")
    );
    assert.equal((ecoTourism?.offers as { price: string }).price, "7500");
  });
});
