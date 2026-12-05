import { describe, it } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import { hashPassword, verifyPassword } from "../lib/auth/password";
import { sanitizeAdminRedirect } from "../lib/auth/redirect";
import { adminLoginSchema } from "../lib/validation/auth";
import {
  AuthenticationError,
  ConfigurationError,
  toSafeErrorResponse,
} from "../lib/errors/app-error";
import { serializeAdminUser } from "../models/AdminUser";

describe("Authentication & Security Controls", () => {
  it("hashes passwords and verifies matching vs non-matching passwords", async () => {
    const plain = "SriLankaHospitality!2026";
    const hash = await hashPassword(plain);

    assert.notEqual(hash, plain);
    assert.equal(await verifyPassword(plain, hash), true);
    assert.equal(await verifyPassword("WrongPassword!123", hash), false);
    assert.equal(await verifyPassword("", hash), false);
  });

  it("validates admin login input and normalizes email", () => {
    const valid = adminLoginSchema.safeParse({
      email: "  Admin@InsiderSriLanka.LK ",
      password: "StrongPassword123!",
    });
    assert.equal(valid.success, true);
    if (valid.success) {
      assert.equal(valid.data.email, "admin@insidersrilanka.lk");
    }

    const shortPass = adminLoginSchema.safeParse({
      email: "admin@insidersrilanka.lk",
      password: "123",
    });
    assert.equal(shortPass.success, false);
  });

  it("blocks open redirects outside /admin", () => {
    assert.equal(
      sanitizeAdminRedirect("https://evil.example.com"),
      "/admin/dashboard"
    );
    assert.equal(
      sanitizeAdminRedirect("//evil.example.com"),
      "/admin/dashboard"
    );
    assert.equal(sanitizeAdminRedirect("/courses"), "/admin/dashboard");
    assert.equal(sanitizeAdminRedirect("/admin/login"), "/admin/dashboard");
    assert.equal(sanitizeAdminRedirect("/admin/dashboard"), "/admin/dashboard");
  });

  it("never exposes passwordHash in serialized admin user objects", () => {
    const now = new Date();
    const safe = serializeAdminUser({
      _id: new mongoose.Types.ObjectId(),
      email: "admin@insidersrilanka.lk",
      passwordHash: "$2b$12$secret",
      role: "SUPER_ADMIN",
      isActive: true,
      lastLoginAt: null,
      passwordChangedAt: now,
      createdAt: now,
      updatedAt: now,
    });

    assert.equal("passwordHash" in safe, false);
    assert.equal(safe.email, "admin@insidersrilanka.lk");
    assert.equal(safe.role, "SUPER_ADMIN");
  });

  it("returns safe error payloads without leaking internal stack or secrets", () => {
    const authErr = toSafeErrorResponse(new AuthenticationError());
    assert.equal(authErr.status, 401);
    assert.equal(authErr.body.error.code, "UNAUTHENTICATED");

    const configErr = toSafeErrorResponse(new ConfigurationError());
    assert.equal(configErr.status, 503);

    const unknownErr = toSafeErrorResponse(
      new Error("mongodb+srv://user:secret@cluster/db failed")
    );
    assert.equal(unknownErr.status, 500);
    assert.equal(unknownErr.body.error.message.includes("mongodb+srv"), false);
    assert.equal(unknownErr.body.error.message.includes("secret"), false);
  });
});
