import mongoose from "mongoose";
import { connectToDatabase } from "../src/lib/db/connection";
import { classifyDatabaseName, resolveDatabaseName } from "../src/lib/db/target";
import { assessEnvironment } from "../src/lib/env/readiness";
import { AdminAuditLogModel } from "../src/models/AdminAuditLog";
import { AdminUserModel } from "../src/models/AdminUser";
import { ApplicationModel } from "../src/models/Application";
import { CourseModel } from "../src/models/Course";
import { CourseBatchModel } from "../src/models/CourseBatch";
import { EnquiryModel } from "../src/models/Enquiry";
import { FacultyModel } from "../src/models/Faculty";
import { LoginAttemptModel } from "../src/models/LoginAttempt";
import { MediaAssetModel } from "../src/models/MediaAsset";
import { SitePageModel } from "../src/models/SitePage";
import { SiteSettingModel } from "../src/models/SiteSetting";
import { loadLocalEnv } from "./load-env";

const PROBE_COLLECTION = "staging_integration_probes";

const models = [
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
];

function report(check: string, status: string, detail: string) {
  console.log(`${status.padEnd(12)} ${check}`);
  console.log(`             ${detail}`);
}

function indexKey(key: Record<string, unknown>): string {
  return JSON.stringify(key);
}

async function main() {
  loadLocalEnv();
  console.log("Insider Sri Lanka — database readiness");
  console.log("");

  const envRows = assessEnvironment(process.env);
  const mongo = envRows.find((row) => row.name === "MONGODB_URI");
  report(
    "Environment configuration",
    mongo?.status ?? "MISSING",
    mongo?.detail ?? "MONGODB_URI was not assessed."
  );

  if (!mongo || mongo.status !== "CONFIGURED") {
    report(
      "Database connectivity",
      "BLOCKED",
      "Set MONGODB_URI in .env.local or the hosting secret store, then re-run npm run db:check."
    );
    process.exitCode = 2;
    return;
  }

  try {
    await connectToDatabase();
  } catch (err) {
    const name = err instanceof Error ? err.name : "Error";
    report(
      "Database connectivity",
      "FAIL",
      `Connection failed (${name}). The URI was not printed.`
    );
    process.exitCode = 1;
    return;
  }

  const db = mongoose.connection.db;
  if (!db) {
    report("Database connectivity", "FAIL", "Connection has no database handle.");
    process.exitCode = 1;
    return;
  }

  const databaseName = resolveDatabaseName(
    process.env.MONGODB_URI,
    db.databaseName
  );
  const kind = classifyDatabaseName(databaseName);
  report("Database connectivity", "PASS", "Connected. Credentials were not printed.");
  report(
    "Database identity",
    kind === "unspecified" ? "UNVERIFIED" : "PASS",
    `Database "${databaseName ?? "(unnamed)"}" classified as ${kind}.`
  );

  const hello = await db.command({ hello: 1 });
  const replicaSet = typeof hello.setName === "string" && hello.setName.length > 0;
  report(
    "Topology",
    replicaSet ? "PASS" : "FAIL",
    replicaSet
      ? "Replica set is present. Host addresses were not printed."
      : "Standalone topology. Approval transactions will fail closed."
  );

  let missingIndexes = 0;
  for (const model of models) {
    const expected = model.schema.indexes();
    if (kind === "staging-safe") {
      await model.createIndexes();
    }
    const existing = await model.collection.indexes();
    const existingKeys = new Set(
      existing.map((index) => indexKey(index.key as Record<string, unknown>))
    );
    for (const [fields] of expected) {
      if (!existingKeys.has(indexKey(fields as Record<string, unknown>))) {
        missingIndexes += 1;
        console.log(
          `             Missing index on ${model.modelName}: ${indexKey(fields as Record<string, unknown>)}`
        );
      }
    }
  }
  report(
    "Schema registration",
    "PASS",
    `${models.length} Mongoose models registered.`
  );
  report(
    "Index readiness",
    missingIndexes === 0 ? "PASS" : kind === "staging-safe" ? "FAIL" : "UNVERIFIED",
    missingIndexes === 0
      ? "Expected schema indexes are present."
      : kind === "staging-safe"
        ? `${missingIndexes} expected indexes are still missing after createIndexes().`
        : `${missingIndexes} expected indexes are missing. They were not created because this database is not staging-safe.`
  );

  if (kind !== "staging-safe") {
    report(
      "Transaction capability",
      "BLOCKED",
      "Write and transaction probes run only against a staging, preview, development, or test database."
    );
    report(
      "Safe read/write probe",
      "BLOCKED",
      "Refusing to write. Point MONGODB_URI at a separate staging database and re-run."
    );
    process.exitCode = 2;
    await mongoose.disconnect();
    return;
  }

  const probes = db.collection(PROBE_COLLECTION);
  const session = await mongoose.startSession();
  let transactionsReady = false;
  try {
    let aborted = false;
    try {
      await session.withTransaction(async () => {
        await probes.insertOne(
          { kind: "transaction-abort-probe", createdAt: new Date() },
          { session }
        );
        throw new Error("EXPECTED_ABORT");
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "";
      if (message.includes("Transaction numbers are only allowed")) {
        transactionsReady = false;
      } else if (message.includes("EXPECTED_ABORT")) {
        aborted = true;
        transactionsReady = true;
      } else {
        throw err;
      }
    }

    const leftover = await probes.countDocuments({ kind: "transaction-abort-probe" });
    if (aborted && leftover !== 0) {
      transactionsReady = false;
    }

    if (transactionsReady) {
      const marker = `probe-${Date.now()}`;
      await session.withTransaction(async () => {
        await probes.insertOne(
          { kind: "transaction-commit-probe", marker, createdAt: new Date() },
          { session }
        );
      });
      const committed = await probes.countDocuments({
        kind: "transaction-commit-probe",
        marker,
      });
      await probes.deleteMany({ marker });
      transactionsReady = committed === 1;
    }
  } finally {
    await session.endSession();
  }

  report(
    "Transaction capability",
    transactionsReady ? "PASS" : "FAIL",
    transactionsReady
      ? "A transaction committed and an aborted transaction left no document."
      : "Transactions are unavailable or did not roll back. Approvals must fail closed."
  );

  const writeMarker = `write-${Date.now()}`;
  await probes.insertOne({ kind: "write-probe", marker: writeMarker, createdAt: new Date() });
  const readBack = await probes.findOne({ kind: "write-probe", marker: writeMarker });
  await probes.deleteMany({ kind: "write-probe", marker: writeMarker });
  report(
    "Safe read/write probe",
    readBack ? "PASS" : "FAIL",
    readBack
      ? `Wrote and deleted one document in ${PROBE_COLLECTION}.`
      : "The probe document could not be read back."
  );

  await mongoose.disconnect();
  if (!transactionsReady || !readBack || missingIndexes > 0) {
    process.exitCode = 1;
  }
}

main().catch(async (err: unknown) => {
  const name = err instanceof Error ? err.name : "Error";
  console.error(`Database check failed (${name}).`);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
