import test from "node:test";
import assert from "node:assert/strict";
import {
  batchCreateSchema,
  batchTransitionSchema,
  batchUpdateSchema,
  computeFeeLabel,
  courseCreateSchema,
  courseUpdateSchema,
  facultyCreateSchema,
  facultyUpdateSchema,
  isValidBatchTransition,
} from "../lib/validation/academic";
import { BATCH_ALLOWED_TRANSITIONS } from "../models/CourseBatch";

test("computeFeeLabel never invents Rs. 0 for non-fixed or null fees", () => {
  assert.equal(computeFeeLabel("FIXED_PRICE", 7500, ""), "Rs. 7,500");
  assert.equal(
    computeFeeLabel("ENQUIRE_FOR_FEE", null, ""),
    "Fee available on enquiry"
  );
  assert.equal(
    computeFeeLabel("NOT_CONFIRMED", null, ""),
    "Fee not confirmed — enquire"
  );
  assert.equal(
    computeFeeLabel("FIXED_PRICE", null, "Custom LKR Label"),
    "Custom LKR Label"
  );
});

test("courseCreateSchema rejects FIXED_PRICE with missing or non-positive feeAmount", () => {
  const missingFee = courseCreateSchema.safeParse({
    title: "Eco-Tourism Foundation",
    slug: "eco-tourism",
    description: "Practical foundation in Sri Lankan eco-tourism and nature interpretation.",
    academicDivision: "Eco-Tourism",
    duration: "6 Weeks",
    schedule: "Tue & Thu 8:00 PM - 10:00 PM",
    feeDisplayMode: "FIXED_PRICE",
    feeAmount: null,
    curriculumType: "MODULES",
    modules: [{ number: "01", title: "Intro", summary: "Summary", topics: [] }],
  });
  assert.equal(missingFee.success, false);

  const validEnquire = courseCreateSchema.safeParse({
    title: "OTA Management for Hoteliers",
    slug: "ota-management",
    description: "Practical hotelier training on Booking.com, Agoda, and channel parity.",
    academicDivision: "Hospitality Distribution",
    duration: "4 Weeks",
    schedule: "Mon & Wed 8:00 PM - 10:00 PM",
    feeDisplayMode: "ENQUIRE_FOR_FEE",
    feeAmount: null,
    curriculumType: "MODULES",
    modules: [
      {
        number: "01",
        title: "OTA Ecosystem",
        summary: "Understanding Booking.com, Agoda, and channel parity.",
        topics: ["Channel parity", "Listing optimization"],
      },
    ],
  });
  assert.equal(validEnquire.success, true);
});

test("courseCreateSchema validates TIERED_LEVELS curriculum and courseUpdateSchema requires expectedRevision", () => {
  const tiered = courseCreateSchema.safeParse({
    title: "Hospitality English Pathway",
    slug: "hospitality-english",
    description: "Structured A1 to B2 hospitality English pathway for tourism professionals.",
    academicDivision: "Hospitality Language",
    duration: "Four Levels (A1–B2)",
    schedule: "Level-based weekly sessions",
    feeDisplayMode: "FIXED_PRICE",
    feeAmount: 6000,
    feeDescription: "Rs. 6,000 (Level 1)",
    curriculumType: "TIERED_LEVELS",
    levels: [
      {
        levelCode: "A1",
        title: "Foundation Level 1",
        duration: "8 Weeks",
        liveHours: "16 Hours",
        practicalCamp: "1-Day Speaking Camp",
        feeDisplayMode: "FIXED_PRICE",
        feeAmount: 6000,
        feeLabel: "Rs. 6,000",
        summary: "Essential guest greeting and service vocabulary.",
      },
    ],
  });
  assert.equal(tiered.success, true);

  const missingRevision = courseUpdateSchema.safeParse({
    title: "Updated Title",
  });
  assert.equal(missingRevision.success, false);

  const withRevision = courseUpdateSchema.safeParse({
    expectedRevision: 2,
    title: "Updated Title",
  });
  assert.equal(withRevision.success, true);
});

test("batchCreateSchema enforces chronological start/end and application dates", () => {
  const badDates = batchCreateSchema.safeParse({
    courseId: "507f1f77bcf86cd799439011",
    batchName: "Cohort 01",
    batchReference: "ECO-2026-B1",
    startDate: "2026-06-15T00:00:00.000Z",
    endDate: "2026-06-01T00:00:00.000Z",
    schedule: "Tue & Thu 8:00 PM",
  });
  assert.equal(badDates.success, false);

  const badAppWindow = batchCreateSchema.safeParse({
    courseId: "507f1f77bcf86cd799439011",
    batchName: "Cohort 01",
    batchReference: "ECO-2026-B1",
    applicationOpenDate: "2026-05-20T00:00:00.000Z",
    applicationCloseDate: "2026-05-10T00:00:00.000Z",
    schedule: "Tue & Thu 8:00 PM",
  });
  assert.equal(badAppWindow.success, false);

  const validBatch = batchCreateSchema.safeParse({
    courseId: "507f1f77bcf86cd799439011",
    batchName: "Cohort 01",
    batchReference: "eco-2026-b1",
    startDate: "2026-06-01T00:00:00.000Z",
    endDate: "2026-07-15T00:00:00.000Z",
    schedule: "Tue & Thu 8:00 PM",
    capacity: 25,
  });
  assert.equal(validBatch.success, true);
  if (validBatch.success) {
    assert.equal(validBatch.data.batchReference, "ECO-2026-B1");
  }

  const badCapacity = batchUpdateSchema.safeParse({
    expectedRevision: 1,
    capacity: 0,
  });
  assert.equal(badCapacity.success, false);
});

test("isValidBatchTransition enforces lifecycle state machine and terminal locks", () => {
  assert.equal(isValidBatchTransition("DRAFT", "UPCOMING"), true);
  assert.equal(isValidBatchTransition("DRAFT", "OPEN"), true);
  assert.equal(isValidBatchTransition("DRAFT", "COMPLETED"), false);
  assert.equal(isValidBatchTransition("OPEN", "IN_PROGRESS"), true);
  assert.equal(isValidBatchTransition("IN_PROGRESS", "COMPLETED"), true);

  assert.deepEqual(BATCH_ALLOWED_TRANSITIONS.COMPLETED, []);
  assert.deepEqual(BATCH_ALLOWED_TRANSITIONS.CANCELLED, []);
  assert.equal(isValidBatchTransition("COMPLETED", "OPEN"), false);
  assert.equal(isValidBatchTransition("CANCELLED", "DRAFT"), false);

  const validTransitionPayload = batchTransitionSchema.safeParse({
    nextStatus: "OPEN",
    applicationsOpen: true,
  });
  assert.equal(validTransitionPayload.success, true);
});

test("facultyCreateSchema & facultyUpdateSchema validate required fields and optimistic concurrency", () => {
  const validFaculty = facultyCreateSchema.safeParse({
    name: "Mr. Chinthaka Karunarathne",
    academicTitle: "Senior Lecturer — Eco-Tourism",
    specialization: "Eco-Tourism & Nature Guiding",
    qualifications: ["SLTDA Licensed National Tourist Guide Lecturer"],
  });
  assert.equal(validFaculty.success, true);

  const invalidUpdate = facultyUpdateSchema.safeParse({
    name: "Updated Name",
  });
  assert.equal(invalidUpdate.success, false);

  const validUpdate = facultyUpdateSchema.safeParse({
    expectedRevision: 1,
    name: "Updated Name",
  });
  assert.equal(validUpdate.success, true);
});
