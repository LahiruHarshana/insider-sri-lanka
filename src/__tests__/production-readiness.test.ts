import test from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import { CourseBatchModel } from "../models/CourseBatch";
import {
  buildApplicationApprovalGuardFilter,
  buildBatchCapacityReservationFilter,
} from "../features/applications/service";
import {
  buildContentSecurityPolicy,
  getGlobalSecurityHeaders,
} from "../lib/security/headers";
import { buildRobotsConfig } from "../app/robots";
import { buildSitemapEntries } from "../app/sitemap";

test("atomic batch capacity filter enforces course match, non-terminal status, and reservedSeats < capacity", () => {
  const batchId = new mongoose.Types.ObjectId();
  const courseId = new mongoose.Types.ObjectId();
  const filter = buildBatchCapacityReservationFilter(batchId, courseId);

  assert.equal(filter._id, batchId);
  assert.equal(filter.courseId, courseId);
  assert.deepEqual(filter.status, { $nin: ["CANCELLED", "COMPLETED"] });
  assert.deepEqual(filter.$or, [
    { capacity: null },
    { $expr: { $lt: ["$reservedSeats", "$capacity"] } },
  ]);
});

test("atomic application approval guard requires CONTACTED or IN_REVIEW and optional expectedRevision", () => {
  const withoutRev = buildApplicationApprovalGuardFilter("app123");
  assert.deepEqual(withoutRev, {
    _id: "app123",
    status: { $in: ["CONTACTED", "IN_REVIEW"] },
  });

  const withRev = buildApplicationApprovalGuardFilter("app123", 3);
  assert.deepEqual(withRev, {
    _id: "app123",
    status: { $in: ["CONTACTED", "IN_REVIEW"] },
    revision: 3,
  });
});

test("CourseBatchModel initializes reservedSeats to 0 and rejects negative reservedSeats", () => {
  const batch = new CourseBatchModel({
    courseId: new mongoose.Types.ObjectId(),
    batchName: "Cohort 01",
    batchReference: "ECO-2026-B1",
    schedule: "Tue & Thu 8:00 PM",
  });
  assert.equal(batch.reservedSeats, 0);

  const negativeBatch = new CourseBatchModel({
    courseId: new mongoose.Types.ObjectId(),
    batchName: "Cohort 01",
    batchReference: "ECO-2026-B2",
    schedule: "Tue & Thu 8:00 PM",
    reservedSeats: -1,
  });
  const err = negativeBatch.validateSync();
  assert.ok(err?.errors.reservedSeats);
});

test("security headers & production CSP enforce strict framing, transport, and omit unsafe-eval", () => {
  const prodCsp = buildContentSecurityPolicy(false);
  assert.ok(!prodCsp.includes("unsafe-eval"));
  assert.ok(prodCsp.includes("frame-ancestors 'none'"));
  assert.ok(prodCsp.includes("object-src 'none'"));
  assert.ok(prodCsp.includes("https://res.cloudinary.com"));

  const previousPreload = process.env.HSTS_PRELOAD;
  delete process.env.HSTS_PRELOAD;
  const headers = getGlobalSecurityHeaders(false);
  const map = new Map(headers.map((h) => [h.key, h.value]));
  assert.equal(map.get("X-Frame-Options"), "DENY");
  assert.equal(map.get("X-Content-Type-Options"), "nosniff");
  assert.equal(
    map.get("Referrer-Policy"),
    "strict-origin-when-cross-origin"
  );
  const hsts = map.get("Strict-Transport-Security");
  assert.ok(hsts?.includes("max-age=63072000"));
  assert.ok(hsts?.includes("includeSubDomains"));
  assert.equal(hsts?.includes("preload"), false);

  process.env.HSTS_PRELOAD = "true";
  const preloaded = new Map(
    getGlobalSecurityHeaders(false).map((header) => [header.key, header.value])
  );
  assert.ok(preloaded.get("Strict-Transport-Security")?.includes("preload"));
  if (previousPreload === undefined) delete process.env.HSTS_PRELOAD;
  else process.env.HSTS_PRELOAD = previousPreload;

  const devHeaders = new Map(
    getGlobalSecurityHeaders(true).map((header) => [header.key, header.value])
  );
  assert.equal(devHeaders.get("Strict-Transport-Security"), undefined);
});

test("robots and sitemap block preview indexing and never invent a production domain", () => {
  const previewRobots = buildRobotsConfig("preview", "https://preview.example.com");
  assert.deepEqual(previewRobots.rules, [{ userAgent: "*", disallow: "/" }]);

  const prodRobotsNoDomain = buildRobotsConfig("production", undefined);
  assert.equal(prodRobotsNoDomain.sitemap, undefined);

  const prodRobotsWithDomain = buildRobotsConfig(
    "production",
    "https://example.org/"
  );
  assert.equal(prodRobotsWithDomain.sitemap, "https://example.org/sitemap.xml");

  assert.deepEqual(buildSitemapEntries(undefined), []);
  const entries = buildSitemapEntries("https://example.org/");
  assert.equal(entries.length, 5);
  assert.equal(entries[0]?.url, "https://example.org");
  assert.equal(entries[4]?.url, "https://example.org/apply");
});
