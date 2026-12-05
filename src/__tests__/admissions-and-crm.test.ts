import test from "node:test";
import assert from "node:assert/strict";
import {
  APPLICATION_ALLOWED_TRANSITIONS,
  ENQUIRY_ALLOWED_TRANSITIONS,
  isValidApplicationTransition,
  isValidEnquiryTransition,
  mapInquiryLabelToKind,
} from "../lib/admissions/constants";
import {
  formatColomboDateTime,
  generateApplicationReference,
  generateEnquiryReference,
  normalizePhoneNumber,
} from "../lib/admissions/references";
import {
  buildApplicantApplicationMessage,
  buildApplicantEnquiryMessage,
  manualWhatsAppProvider,
} from "../lib/admissions/whatsapp";
import {
  enquiryFollowUpCreateSchema,
  publicApplicationSubmitSchema,
  publicEnquirySubmitSchema,
} from "../lib/validation/admissions";
import { submitPublicEnquiry } from "../features/enquiries/service";
import {
  isBatchEligibleForApplication,
  submitPublicApplication,
} from "../features/applications/service";

test("publicEnquirySubmitSchema & mapInquiryLabelToKind validate and map enquiry types", () => {
  const valid = publicEnquirySubmitSchema.safeParse({
    fullName: "Kavinda Perera",
    whatsappNumber: "0712366797",
    cityDistrict: "Bandarawela",
    inquiryType: "Eco-Tourism Course",
    message: "When is the next intake?",
  });
  assert.equal(valid.success, true);
  assert.equal(
    mapInquiryLabelToKind("Eco-Tourism Course"),
    "STUDENT_COURSE_ENQUIRY"
  );
  assert.equal(
    mapInquiryLabelToKind("Hotel Partner Early Interest"),
    "HOTEL_PARTNER_INTEREST"
  );

  const invalid = publicEnquirySubmitSchema.safeParse({
    fullName: "A",
    whatsappNumber: "123",
    cityDistrict: "",
    inquiryType: "Unknown Type",
  });
  assert.equal(invalid.success, false);
});

test("submitPublicEnquiry and submitPublicApplication fail safely when MONGODB_URI is unset", async () => {
  const previous = process.env.MONGODB_URI;
  delete process.env.MONGODB_URI;

  await assert.rejects(
    () =>
      submitPublicEnquiry(
        {
          fullName: "Kavinda Perera",
          whatsappNumber: "+94712366797",
          cityDistrict: "Badulla",
          inquiryType: "OTA Management Course",
        },
        { ipAddress: "127.0.0.1" }
      ),
    /temporarily unavailable/
  );

  await assert.rejects(
    () =>
      submitPublicApplication(
        {
          fullName: "Dilshan Jayawardena",
          whatsappNumber: "+94712366797",
          cityDistrict: "Bandarawela",
          courseId: "507f1f77bcf86cd799439011",
          privacyAcknowledged: true,
          accuracyConfirmed: true,
        },
        { ipAddress: "127.0.0.1" }
      ),
    /temporarily unavailable/
  );

  if (previous !== undefined) {
    process.env.MONGODB_URI = previous;
  }
});

test("reference generators produce unique INS-APP and INS-ENQ codes and normalize Sri Lankan numbers", () => {
  const app1 = generateApplicationReference();
  const app2 = generateApplicationReference();
  assert.match(app1, /^INS-APP-[A-F0-9]{10}$/);
  assert.notEqual(app1, app2);

  const enq1 = generateEnquiryReference();
  const enq2 = generateEnquiryReference();
  assert.match(enq1, /^INS-ENQ-[A-F0-9]{10}$/);
  assert.notEqual(enq1, enq2);

  assert.equal(normalizePhoneNumber("071 236 6797"), "+94712366797");
  assert.equal(normalizePhoneNumber("0094712366797"), "+94712366797");
});

test("manualWhatsAppProvider URL-encodes templates and never claims automated delivery", () => {
  const text = buildApplicantApplicationMessage({
    referenceCode: "INS-APP-1234567890",
    fullName: "Nimali Silva",
    courseTitle: "Hospitality English Pathway",
    batchLabel: "Cohort 01 (ENG-2026-B1)",
  });
  const enqText = buildApplicantEnquiryMessage({
    enquiryReference: "INS-ENQ-ABCDEF1234",
    inquiryType: "Eco-Tourism Course",
    fullName: "Nimali Silva",
    whatsappNumber: "+94712366797",
    cityDistrict: "Kandy",
  });
  assert.ok(enqText.includes("INS-ENQ-ABCDEF1234"));

  const result = manualWhatsAppProvider.prepareMessage("+94712366797", text);
  assert.equal(result.delivered, false);
  assert.equal(result.deliveryMode, "MANUAL_USER_ACTION");
  assert.ok(result.url.startsWith("https://wa.me/94712366797?text="));
  assert.ok(result.url.includes(encodeURIComponent("INS-APP-1234567890")));
});

test("publicApplicationSubmitSchema enforces privacy and accuracy declarations", () => {
  const missingChecks = publicApplicationSubmitSchema.safeParse({
    fullName: "Nimali Silva",
    whatsappNumber: "+94712366797",
    cityDistrict: "Kandy",
    courseId: "507f1f77bcf86cd799439011",
    privacyAcknowledged: false,
    accuracyConfirmed: true,
  });
  assert.equal(missingChecks.success, false);

  const valid = publicApplicationSubmitSchema.safeParse({
    fullName: "Nimali Silva",
    whatsappNumber: "+94712366797",
    cityDistrict: "Kandy",
    courseId: "507f1f77bcf86cd799439011",
    privacyAcknowledged: true,
    accuracyConfirmed: true,
  });
  assert.equal(valid.success, true);
});

test("isBatchEligibleForApplication enforces course match, status, applicationsOpen, and window dates", () => {
  const courseId = "507f1f77bcf86cd799439011";
  const now = new Date("2026-06-15T12:00:00.000Z");

  assert.equal(
    isBatchEligibleForApplication(
      {
        courseId: "507f1f77bcf86cd799439099",
        status: "OPEN",
        applicationsOpen: true,
      },
      courseId,
      now
    ).eligible,
    false
  );

  assert.equal(
    isBatchEligibleForApplication(
      {
        courseId,
        status: "CLOSED",
        applicationsOpen: true,
      },
      courseId,
      now
    ).eligible,
    false
  );

  assert.equal(
    isBatchEligibleForApplication(
      {
        courseId,
        status: "OPEN",
        applicationsOpen: false,
      },
      courseId,
      now
    ).eligible,
    false
  );

  assert.equal(
    isBatchEligibleForApplication(
      {
        courseId,
        status: "OPEN",
        applicationsOpen: true,
        applicationCloseDate: new Date("2026-06-01T00:00:00.000Z"),
      },
      courseId,
      now
    ).eligible,
    false
  );

  assert.equal(
    isBatchEligibleForApplication(
      {
        courseId,
        status: "OPEN",
        applicationsOpen: true,
        applicationOpenDate: new Date("2026-06-01T00:00:00.000Z"),
        applicationCloseDate: new Date("2026-07-01T00:00:00.000Z"),
      },
      courseId,
      now
    ).eligible,
    true
  );
});

test("application & enquiry transition state machines enforce review-before-approval and terminal locks", () => {
  assert.equal(isValidApplicationTransition("NEW", "APPROVED"), false);
  assert.equal(isValidApplicationTransition("NEW", "CONTACTED"), true);
  assert.equal(isValidApplicationTransition("CONTACTED", "APPROVED"), true);
  assert.equal(isValidApplicationTransition("IN_REVIEW", "APPROVED"), true);
  assert.deepEqual(APPLICATION_ALLOWED_TRANSITIONS.APPROVED, []);
  assert.deepEqual(APPLICATION_ALLOWED_TRANSITIONS.REJECTED, []);
  assert.deepEqual(APPLICATION_ALLOWED_TRANSITIONS.CANCELLED, []);
  assert.equal(isValidApplicationTransition("REJECTED", "APPROVED"), false);

  assert.equal(isValidEnquiryTransition("NEW", "IN_PROGRESS"), true);
  assert.equal(isValidEnquiryTransition("RESOLVED", "CLOSED"), true);
  assert.deepEqual(ENQUIRY_ALLOWED_TRANSITIONS.ARCHIVED, []);
  assert.equal(isValidEnquiryTransition("ARCHIVED", "NEW"), false);

  const followUp = enquiryFollowUpCreateSchema.safeParse({
    note: "Called applicant regarding Saturday practical camp.",
    contactMethod: "PHONE_CALL",
    scheduledFor: "2026-06-20T10:30:00.000Z",
  });
  assert.equal(followUp.success, true);

  assert.ok(formatColomboDateTime("2026-06-20T10:30:00.000Z").includes("2026"));
});
