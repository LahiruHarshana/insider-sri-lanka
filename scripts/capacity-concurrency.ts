import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import path from "node:path";
import mongoose from "mongoose";
import { transitionApplicationStatus } from "../src/features/applications/service";
import { AppError } from "../src/lib/errors/app-error";
import type { AdminSession } from "../src/lib/auth/session";
import { connectToDatabase } from "../src/lib/db/connection";
import {
  classifyDatabaseName,
  resolveDatabaseName,
} from "../src/lib/db/target";
import { AdminAuditLogModel } from "../src/models/AdminAuditLog";
import { ApplicationModel } from "../src/models/Application";
import { CourseModel } from "../src/models/Course";
import { CourseBatchModel } from "../src/models/CourseBatch";
import { LoginAttemptModel } from "../src/models/LoginAttempt";
import { loadLocalEnv } from "./load-env";

const require = createRequire(import.meta.url);

function argValue(name: string): string | null {
  const prefix = `--${name}=`;
  const found = process.argv.find((arg) => arg.startsWith(prefix));
  return found ? found.slice(prefix.length) : null;
}

function probeAdmin(): AdminSession {
  return {
    userId: new mongoose.Types.ObjectId().toString(),
    email: "staging-capacity-probe@localhost",
    role: "SUPER_ADMIN",
    lastLoginAt: null,
  };
}

async function runWorker(applicationId: string): Promise<{
  exitCode: number;
  output: string;
}> {
  const tsxPackage = require.resolve("tsx/package.json");
  const cli = path.join(path.dirname(tsxPackage), "dist", "cli.mjs");
  return new Promise((resolve) => {
    const child = spawn(
      process.execPath,
      [cli, "scripts/capacity-concurrency.ts", "--worker", `--id=${applicationId}`],
      {
        cwd: process.cwd(),
        env: process.env,
        stdio: ["ignore", "pipe", "pipe"],
      }
    );
    let output = "";
    child.stdout.on("data", (chunk) => {
      output += chunk.toString();
    });
    child.stderr.on("data", (chunk) => {
      output += chunk.toString();
    });
    child.on("close", (code) => {
      resolve({ exitCode: code ?? 1, output });
    });
  });
}

async function workerMain() {
  loadLocalEnv();
  const id = argValue("id");
  if (!id) {
    console.log("RESULT fail missing-id");
    process.exit(1);
  }
  try {
    await transitionApplicationStatus(
      id,
      { nextStatus: "APPROVED", decisionNote: "Staging capacity probe" },
      probeAdmin()
    );
    console.log("RESULT success");
    process.exit(0);
  } catch (err) {
    if (err instanceof AppError) {
      console.log(`RESULT fail ${err.statusCode} ${err.code}`);
      process.exit(err.statusCode === 409 ? 3 : 1);
    }
    console.log("RESULT fail 500 ERROR");
    process.exit(1);
  }
}

async function assertStaging(): Promise<string> {
  if (!process.env.MONGODB_URI?.trim()) {
    console.log("BLOCKED  MONGODB_URI is not configured.");
    process.exit(2);
  }
  await connectToDatabase();
  const databaseName = resolveDatabaseName(
    process.env.MONGODB_URI,
    mongoose.connection.db?.databaseName
  );
  const kind = classifyDatabaseName(databaseName);
  console.log(`Database "${databaseName ?? "(unnamed)"}" classified as ${kind}.`);
  if (kind !== "staging-safe") {
    console.log("BLOCKED  Capacity probes write only to a staging-safe database.");
    await mongoose.disconnect();
    process.exit(2);
  }
  return databaseName ?? "staging";
}

async function cleanup(ids: {
  courseId?: mongoose.Types.ObjectId;
  batchIds: mongoose.Types.ObjectId[];
  applicationIds: mongoose.Types.ObjectId[];
}) {
  if (ids.applicationIds.length > 0) {
    await ApplicationModel.deleteMany({ _id: { $in: ids.applicationIds } });
    await AdminAuditLogModel.deleteMany({
      resourceId: { $in: ids.applicationIds.map((id) => id.toString()) },
    });
  }
  if (ids.batchIds.length > 0) {
    await CourseBatchModel.deleteMany({ _id: { $in: ids.batchIds } });
  }
  if (ids.courseId) {
    await CourseModel.deleteMany({ _id: ids.courseId });
  }
  await LoginAttemptModel.deleteMany({ key: /^pub_application:staging-probe-/ });
  await AdminAuditLogModel.deleteMany({
    adminEmail: "staging-capacity-probe@localhost",
  });
}

async function parentMain() {
  loadLocalEnv();
  console.log("Insider Sri Lanka — staging capacity concurrency probe");
  await assertStaging();

  const stamp = Date.now().toString(36);
  const ids: {
    courseId?: mongoose.Types.ObjectId;
    batchIds: mongoose.Types.ObjectId[];
    applicationIds: mongoose.Types.ObjectId[];
  } = { batchIds: [], applicationIds: [] };

  try {
    const course = await CourseModel.create({
      title: `Staging Capacity Probe ${stamp}`,
      slug: `staging-capacity-probe-${stamp}`,
      description: "Temporary staging record for seat reservation verification.",
      academicDivision: "Staging",
      duration: "1 day",
      schedule: "Staging only",
      feeDisplayMode: "NOT_CONFIRMED",
      feeLabel: "Staging probe",
      curriculumType: "MODULES",
      modules: [
        {
          number: "01",
          title: "Probe",
          summary: "Not a public programme.",
          topics: [],
        },
      ],
      publicationStatus: "PUBLISHED",
      publishedAt: new Date(),
      featured: false,
      displayOrder: 9000,
    });
    ids.courseId = course._id;

    const batch = await CourseBatchModel.create({
      courseId: course._id,
      batchName: `Staging Capacity 1 ${stamp}`,
      batchReference: `STG-CAP1-${stamp}`.toUpperCase(),
      schedule: "Staging only",
      applicationsOpen: true,
      capacity: 1,
      reservedSeats: 0,
      status: "OPEN",
    });
    ids.batchIds.push(batch._id);

    const applications = await ApplicationModel.create([
      applicationSeed(course._id, batch._id, stamp, "A"),
      applicationSeed(course._id, batch._id, stamp, "B"),
    ]);
    ids.applicationIds.push(...applications.map((item) => item._id));

    const [first, second] = await Promise.all(
      applications.map((item) => runWorker(item._id.toString()))
    );
    const successes = [first, second].filter((result) => result.exitCode === 0);
    const conflicts = [first, second].filter((result) => result.exitCode === 3);

    const stored = await ApplicationModel.find({
      _id: { $in: ids.applicationIds },
    }).lean();
    const approved = stored.filter((item) => item.status === "APPROVED");
    const refreshedBatch = await CourseBatchModel.findById(batch._id).lean();
    const audits = await AdminAuditLogModel.countDocuments({
      action: "APPLICATION_APPROVED",
      resourceId: { $in: ids.applicationIds.map((id) => id.toString()) },
    });

    const capacityHeld =
      successes.length === 1 &&
      conflicts.length === 1 &&
      approved.length === 1 &&
      refreshedBatch?.reservedSeats === 1 &&
      audits === 1;

    console.log(
      capacityHeld
        ? "PASS  Exactly one concurrent approval reserved the only seat."
        : "FAIL  Concurrent approvals did not preserve capacity 1."
    );
    console.log(
      `      successes=${successes.length} conflicts=${conflicts.length} approved=${approved.length} reservedSeats=${refreshedBatch?.reservedSeats ?? "missing"} approvalAudits=${audits}`
    );

    if (capacityHeld && approved[0]) {
      const retry = await runWorker(approved[0]._id.toString());
      console.log(
        retry.exitCode === 0
          ? "FAIL  Retry of the approved application succeeded."
          : "PASS  Retry of the same approval was rejected."
      );
    }

    const unlimited = await CourseBatchModel.create({
      courseId: course._id,
      batchName: `Staging Unlimited ${stamp}`,
      batchReference: `STG-UNL-${stamp}`.toUpperCase(),
      schedule: "Staging only",
      applicationsOpen: true,
      capacity: null,
      reservedSeats: 0,
      status: "OPEN",
    });
    ids.batchIds.push(unlimited._id);
    const openApps = await ApplicationModel.create([
      applicationSeed(course._id, unlimited._id, stamp, "C"),
      applicationSeed(course._id, unlimited._id, stamp, "D"),
    ]);
    ids.applicationIds.push(...openApps.map((item) => item._id));
    const unlimitedResults = await Promise.all(
      openApps.map((item) => runWorker(item._id.toString()))
    );
    const unlimitedBatch = await CourseBatchModel.findById(unlimited._id).lean();
    console.log(
      unlimitedResults.every((result) => result.exitCode === 0) &&
        unlimitedBatch?.reservedSeats === 2
        ? "PASS  Unlimited-capacity batch accepted both approvals."
        : "FAIL  Unlimited-capacity batch did not accept both approvals."
    );

    const cancelled = await CourseBatchModel.create({
      courseId: course._id,
      batchName: `Staging Cancelled ${stamp}`,
      batchReference: `STG-CAN-${stamp}`.toUpperCase(),
      schedule: "Staging only",
      applicationsOpen: false,
      capacity: 5,
      reservedSeats: 0,
      status: "CANCELLED",
    });
    ids.batchIds.push(cancelled._id);
    const cancelledApp = await ApplicationModel.create(
      applicationSeed(course._id, cancelled._id, stamp, "E")
    );
    ids.applicationIds.push(cancelledApp._id);
    const cancelledResult = await runWorker(cancelledApp._id.toString());
    console.log(
      cancelledResult.exitCode !== 0
        ? "PASS  Approval into a cancelled batch was rejected."
        : "FAIL  Approval into a cancelled batch succeeded."
    );

    const stale = await ApplicationModel.create(
      applicationSeed(course._id, unlimited._id, stamp, "F")
    );
    ids.applicationIds.push(stale._id);
    try {
      await transitionApplicationStatus(
        stale._id.toString(),
        {
          nextStatus: "APPROVED",
          decisionNote: "Stale revision probe",
          expectedRevision: 99,
        },
        probeAdmin()
      );
      console.log("FAIL  Stale revision approval succeeded.");
    } catch (err) {
      console.log(
        err instanceof AppError && err.statusCode === 409
          ? "PASS  Stale revision approval was rejected."
          : "FAIL  Stale revision approval failed with an unexpected error."
      );
    }

    if (!capacityHeld) process.exitCode = 1;
  } finally {
    await cleanup(ids);
    const remaining = await CourseModel.countDocuments({
      slug: new RegExp(`^staging-capacity-probe-${stamp}$`),
    });
    console.log(
      remaining === 0
        ? "PASS  Staging probe records were removed."
        : "FAIL  Staging probe records remain."
    );
    await mongoose.disconnect();
  }
}

function applicationSeed(
  courseId: mongoose.Types.ObjectId,
  batchId: mongoose.Types.ObjectId,
  stamp: string,
  suffix: string
) {
  return {
    referenceCode: `INS-APP-STG${stamp}${suffix}`.slice(0, 24).toUpperCase(),
    fullName: `Staging Probe ${suffix}`,
    whatsappNumber: "+940000000000",
    email: `staging-probe-${suffix.toLowerCase()}-${stamp}@localhost`,
    cityDistrict: "Staging",
    courseId,
    batchId,
    message: "Automated staging capacity probe. Not a real applicant.",
    status: "IN_REVIEW" as const,
    privacyAcknowledged: true,
    accuracyConfirmed: true,
    submittedAt: new Date(),
    revision: 1,
    statusHistory: [
      {
        fromStatus: "NEW" as const,
        toStatus: "IN_REVIEW" as const,
        changedBy: null,
        changedByEmail: "staging-capacity-probe@localhost",
        note: "Prepared for staging capacity verification",
        changedAt: new Date(),
      },
    ],
  };
}

if (process.argv.includes("--worker")) {
  workerMain().catch(async () => {
    await mongoose.disconnect().catch(() => {});
    process.exit(1);
  });
} else {
  parentMain().catch(async (err: unknown) => {
    console.error(err instanceof Error ? err.message : "Capacity probe failed.");
    await mongoose.disconnect().catch(() => {});
    process.exit(1);
  });
}
