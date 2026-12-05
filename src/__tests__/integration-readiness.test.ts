import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  assessEnvironment,
  databaseNameFromUri,
} from "../lib/env/readiness";
import {
  assertWritableDatabaseTarget,
  classifyDatabaseName,
} from "../lib/db/target";

describe("environment readiness", () => {
  it("classifies missing, placeholder, and valid values without returning secrets", () => {
    const rows = assessEnvironment({
      MONGODB_URI: "mongodb+srv://user:secret@cluster.example.net/insider_staging",
      AUTH_SECRET: "changeme",
      AUTH_URL: "not-a-url",
      NEXT_PUBLIC_SITE_URL: "",
      CLOUDINARY_CLOUD_NAME: "Insider-Media",
      CLOUDINARY_API_KEY: "1234567890",
      CLOUDINARY_API_SECRET: "short",
      APP_ENV: "preview",
    });

    const byName = new Map(rows.map((row) => [row.name, row.status]));
    assert.equal(byName.get("MONGODB_URI"), "CONFIGURED");
    assert.equal(byName.get("AUTH_SECRET"), "INVALID FORMAT");
    assert.equal(byName.get("AUTH_URL"), "INVALID FORMAT");
    assert.equal(byName.get("NEXT_PUBLIC_SITE_URL"), "MISSING");
    assert.equal(byName.get("CLOUDINARY_CLOUD_NAME"), "CONFIGURED");
    assert.equal(byName.get("CLOUDINARY_API_SECRET"), "INVALID FORMAT");
    assert.equal(byName.get("MongoDB live connectivity"), "UNVERIFIED");
    assert.equal(
      rows.some((row) => JSON.stringify(row).includes("secret@")),
      false
    );
  });

  it("rejects non-local MongoDB URIs that do not request TLS", () => {
    const rows = assessEnvironment({
      MONGODB_URI: "mongodb://user:secret@db.internal:27017/insider_staging",
    });
    assert.equal(rows[0]?.status, "INVALID FORMAT");
  });

  it("reads the database name and classifies staging versus production", () => {
    assert.equal(
      databaseNameFromUri(
        "mongodb+srv://user:secret@cluster.example.net/insider_sri_lanka_staging?retryWrites=true"
      ),
      "insider_sri_lanka_staging"
    );
    assert.equal(classifyDatabaseName("insider_sri_lanka_staging"), "staging-safe");
    assert.equal(classifyDatabaseName("insider_production"), "production-like");
    assert.equal(classifyDatabaseName("insider"), "unspecified");
    assert.throws(() =>
      assertWritableDatabaseTarget({
        targetEnv: "preview",
        databaseName: "insider_production",
      })
    );
    assert.throws(() =>
      assertWritableDatabaseTarget({
        targetEnv: "production",
        databaseName: "insider_production",
      })
    );
  });
});
