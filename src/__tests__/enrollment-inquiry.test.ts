import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { publicEnrollmentInquirySubmitSchema } from "../lib/validation/enrollment-inquiry";
import { assertPaymentSlipFile } from "../lib/validation/payment-slip";
import { buildEnrollmentInquiryWhatsAppMessage } from "../lib/admissions/whatsapp";
import { mapInquiryLabelToKind } from "../lib/admissions/constants";

describe("enrollment inquiry validation", () => {
  it("accepts a valid submission payload", () => {
    const parsed = publicEnrollmentInquirySubmitSchema.safeParse({
      fullName: "John Silva",
      age: 24,
      employment: "Hotelier",
      courseId: "674f2ec6a8b1f7c8bd1c6a2e",
      paymentSlipUrl:
        "https://res.cloudinary.com/demo/image/upload/v1/payment-slips/slip.jpg",
      notes: "Next intake",
      idempotencyKey: "enr-test-key-001",
    });
    assert.equal(parsed.success, true);
  });

  it("rejects non-cloudinary payment slip URLs", () => {
    const parsed = publicEnrollmentInquirySubmitSchema.safeParse({
      fullName: "John Silva",
      age: 24,
      employment: "Hotelier",
      courseId: "674f2ec6a8b1f7c8bd1c6a2e",
      paymentSlipUrl: "https://example.com/slip.jpg",
    });
    assert.equal(parsed.success, false);
  });

  it("rejects invalid payment slip file types", () => {
    const file = new File(["data"], "slip.pdf", { type: "application/pdf" });
    assert.throws(() => assertPaymentSlipFile(file), /JPEG, PNG, or WebP/);
  });
});

describe("enrollment inquiry messaging", () => {
  it("includes the Cloudinary payment slip URL", () => {
    const message = buildEnrollmentInquiryWhatsAppMessage({
      fullName: "John Silva",
      age: 24,
      employment: "Software Engineer",
      courseTitle: "OTA Management for Hoteliers",
      notes: "Interested in the next intake.",
      paymentSlipUrl:
        "https://res.cloudinary.com/demo/image/upload/v1/payment-slips/slip.jpg",
    });
    assert.match(message, /New Enrollment Inquiry/);
    assert.match(message, /Payment Slip: https:\/\/res\.cloudinary\.com/);
  });
});

describe("contact inquiry labels", () => {
  it("maps general course enquiries to GENERAL_ENQUIRY", () => {
    assert.equal(mapInquiryLabelToKind("General Course Enquiry"), "GENERAL_ENQUIRY");
  });
});