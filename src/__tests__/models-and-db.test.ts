import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  AdminUserModel,
  LoginAttemptModel,
  AdminAuditLogModel,
  SitePageModel,
  SiteSettingModel,
  MediaAssetModel,
  CourseModel,
  CourseBatchModel,
  FacultyModel,
  ApplicationModel,
  EnquiryModel,
  EnrollmentInquiryModel,
  HotelModel,
} from "../models";
import { connectToDatabase, isDatabaseConfigured } from "../lib/db/connection";
import { coursesPageContent } from "../content/courses";
import { siteConfig } from "../content/site";

describe("Mongoose Models & Database Safety", () => {
  it("compiles all 13 Mongoose models without duplicate model errors", () => {
    assert.equal(AdminUserModel.modelName, "AdminUser");
    assert.equal(LoginAttemptModel.modelName, "LoginAttempt");
    assert.equal(AdminAuditLogModel.modelName, "AdminAuditLog");
    assert.equal(SitePageModel.modelName, "SitePage");
    assert.equal(SiteSettingModel.modelName, "SiteSetting");
    assert.equal(MediaAssetModel.modelName, "MediaAsset");
    assert.equal(CourseModel.modelName, "Course");
    assert.equal(CourseBatchModel.modelName, "CourseBatch");
    assert.equal(FacultyModel.modelName, "Faculty");
    assert.equal(ApplicationModel.modelName, "Application");
    assert.equal(EnquiryModel.modelName, "Enquiry");
    assert.equal(EnrollmentInquiryModel.modelName, "EnrollmentInquiry");
    assert.equal(HotelModel.modelName, "Hotel");
  });

  it("validates required fields and enums on AdminUser and Application schemas", () => {
    const invalidAdmin = new AdminUserModel({});
    const adminErr = invalidAdmin.validateSync();
    assert.ok(adminErr?.errors.email);
    assert.ok(adminErr?.errors.passwordHash);

    const invalidApp = new ApplicationModel({
      status: "INVALID_STATUS",
    });
    const appErr = invalidApp.validateSync();
    assert.ok(appErr?.errors.status);
    assert.ok(appErr?.errors.referenceCode);
  });

  it("fails safely with ConfigurationError when MONGODB_URI is not set", async () => {
    const previous = process.env.MONGODB_URI;
    delete process.env.MONGODB_URI;

    assert.equal(isDatabaseConfigured(), false);
    await assert.rejects(() => connectToDatabase(), /MONGODB_URI/);

    if (previous !== undefined) {
      process.env.MONGODB_URI = previous;
    }
  });

  it("preserves verified course fees and mandatory regulatory disclaimer in seed data", () => {
    const eco = coursesPageContent.programs.find((p) => p.id === "eco-tourism");
    const ota = coursesPageContent.programs.find(
      (p) => p.id === "ota-management"
    );
    const eng = coursesPageContent.programs.find(
      (p) => p.id === "hospitality-english"
    );

    const hotel = coursesPageContent.programs.find(
      (p) => p.id === "hotel-management"
    );

    assert.equal(eco?.feeLabel, "Rs. 7,500");
    assert.equal(eco?.title, "Professional Foundation in Ecotourism");
    assert.equal(ota?.feeLabel, "Rs. 5,000");
    assert.equal(hotel?.feeLabel, "Rs. 15,000");
    assert.equal(hotel?.title, "Hotel Management for Hoteliers");
    assert.equal(eng?.feeLabel, "Rs. 6,000");
    assert.equal(eng?.title, "HEP - Hospitality English Pathway");
    assert.ok(
      siteConfig.regulatoryDisclaimer.includes(
        "launching upon completion of statutory and SLTDA registrations."
      )
    );
  });
});
