import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  cmsPageUpdateSchema,
  siteSettingsUpdateSchema,
  mediaRegisterSchema,
  mediaSignSchema,
} from "../lib/validation/admin";
import {
  createCloudinaryUploadSignature,
  getCloudinaryStatus,
} from "../lib/cloudinary/config";
import { getHomePageContent, getSiteConfig } from "../features/cms/repository";

describe("Phase 04 CMS, Settings & Cloudinary Contracts", () => {
  it("validates CMS page update payloads and rejects invalid ones", () => {
    const valid = cmsPageUpdateSchema.safeParse({
      title: "Home",
      draft: { hero: { headline: "Test" } },
      seoTitle: "Insider Sri Lanka",
      seoDescription: "Hospitality education",
    });
    assert.equal(valid.success, true);

    const invalid = cmsPageUpdateSchema.safeParse({
      title: "",
      draft: {},
    });
    assert.equal(invalid.success, false);
  });

  it("validates site settings and media registration schemas", () => {
    const settings = siteSettingsUpdateSchema.safeParse({
      brandName: "Insider Sri Lanka",
      instituteName: "Insider Sri Lanka Hotel Management Institute",
      academicCenterName:
        "Center for Tourism, Hospitality & Environmental Studies",
      whatsappPrimary: "+94 71 236 6797",
      whatsappSecondary: "+94 70 626 9669",
      address: "4th Floor, DFCC Building, Bandarawela, Sri Lanka (90100)",
      seoTitle: "Insider Sri Lanka",
      seoDescription: "Hospitality & Tourism Education in Bandarawela",
      regulatoryFooter:
        "Insider Sri Lanka Hotel Management Institute — 4th Floor, DFCC Building, Bandarawela, Sri Lanka (90100).",
    });
    assert.equal(settings.success, true);

    const media = mediaRegisterSchema.safeParse({
      publicId: "insider-sri-lanka/sample",
      secureUrl: "https://res.cloudinary.com/demo/image/upload/sample.jpg",
      resourceType: "image",
      width: 1200,
      height: 800,
      fileSize: 102400,
      altText: "Hospitality training session",
    });
    assert.equal(media.success, true);

    const badFolder = mediaSignSchema.safeParse({ folder: "../etc/passwd" });
    assert.equal(badFolder.success, false);
    const foreignFolder = mediaSignSchema.safeParse({ folder: "other-cloud" });
    assert.equal(foreignFolder.success, false);
    const allowedFolder = mediaSignSchema.safeParse({
      folder: "insider-sri-lanka/staging",
    });
    assert.equal(allowedFolder.success, true);
  });

  it("fails safely when Cloudinary credentials are missing and signs cleanly when present", () => {
    const prevName = process.env.CLOUDINARY_CLOUD_NAME;
    const prevKey = process.env.CLOUDINARY_API_KEY;
    const prevSecret = process.env.CLOUDINARY_API_SECRET;

    delete process.env.CLOUDINARY_CLOUD_NAME;
    delete process.env.CLOUDINARY_API_KEY;
    delete process.env.CLOUDINARY_API_SECRET;

    assert.equal(getCloudinaryStatus().configured, false);
    assert.throws(
      () => createCloudinaryUploadSignature("insider-sri-lanka"),
      /Cloudinary credentials/
    );

    process.env.CLOUDINARY_CLOUD_NAME = "test-cloud";
    process.env.CLOUDINARY_API_KEY = "test-key";
    process.env.CLOUDINARY_API_SECRET = "super-secret-value";

    const signed = createCloudinaryUploadSignature("insider-sri-lanka");
    assert.equal(signed.cloudName, "test-cloud");
    assert.equal(signed.apiKey, "test-key");
    assert.equal(signed.signature.length, 40);
    assert.equal("apiSecret" in signed, false);

    if (prevName !== undefined) process.env.CLOUDINARY_CLOUD_NAME = prevName;
    else delete process.env.CLOUDINARY_CLOUD_NAME;
    if (prevKey !== undefined) process.env.CLOUDINARY_API_KEY = prevKey;
    else delete process.env.CLOUDINARY_API_KEY;
    if (prevSecret !== undefined) process.env.CLOUDINARY_API_SECRET = prevSecret;
    else delete process.env.CLOUDINARY_API_SECRET;
  });

  it("falls back cleanly to seed content when MONGODB_URI is absent", async () => {
    const prev = process.env.MONGODB_URI;
    delete process.env.MONGODB_URI;

    const home = await getHomePageContent();
    const config = await getSiteConfig();

    assert.equal(
      home.hero.headline,
      "Building Sri Lanka's Next Generation of Hospitality & Tourism Leaders"
    );
    assert.equal(config.brandName, "Insider Sri Lanka");

    if (prev !== undefined) process.env.MONGODB_URI = prev;
  });
});
