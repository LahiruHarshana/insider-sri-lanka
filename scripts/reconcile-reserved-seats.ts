import mongoose from "mongoose";
import { connectToDatabase } from "../src/lib/db/connection";
import {
  assertWritableDatabaseTarget,
  classifyDatabaseName,
  resolveDatabaseName,
} from "../src/lib/db/target";
import { ApplicationModel } from "../src/models/Application";
import { CourseBatchModel } from "../src/models/CourseBatch";
import { loadLocalEnv } from "./load-env";

function isApply(): boolean {
  return process.argv.includes("--apply");
}

async function main() {
  loadLocalEnv();
  const apply = isApply();
  console.log(
    apply
      ? "Reserved seat reconciliation — APPLY"
      : "Reserved seat reconciliation — DRY-RUN"
  );

  if (!process.env.MONGODB_URI?.trim()) {
    console.log("BLOCKED  MONGODB_URI is not configured. No counters were changed.");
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
    console.log(
      "BLOCKED  Reconciliation reads and writes are limited to a staging, preview, development, or test database."
    );
    await mongoose.disconnect();
    process.exit(2);
  }

  if (apply) {
    assertWritableDatabaseTarget({
      targetEnv: "development",
      databaseName,
    });
  }

  const batches = await CourseBatchModel.find({})
    .select({ batchReference: 1, reservedSeats: 1, capacity: 1 })
    .lean();

  let drift = 0;
  for (const batch of batches) {
    const approvedCount = await ApplicationModel.countDocuments({
      batchId: batch._id,
      status: "APPROVED",
    });
    const current = batch.reservedSeats ?? 0;
    if (current === approvedCount) continue;
    drift += 1;
    console.log(
      `DRIFT ${batch.batchReference}: reservedSeats=${current} approvedApplications=${approvedCount} capacity=${batch.capacity ?? "unlimited"}`
    );

    if (!apply) continue;

    const session = await mongoose.startSession();
    try {
      await session.withTransaction(async () => {
        const updated = await CourseBatchModel.findOneAndUpdate(
          { _id: batch._id, reservedSeats: current },
          { $set: { reservedSeats: approvedCount } },
          { new: true, session }
        );
        if (!updated) {
          throw new Error(
            `Skipped ${batch.batchReference}: reservedSeats changed before the write.`
          );
        }
      });
      console.log(
        `UPDATED ${batch.batchReference}: reservedSeats set to approved count ${approvedCount}.`
      );
    } finally {
      await session.endSession();
    }
  }

  if (drift === 0) {
    console.log("PASS  Every batch reservedSeats matches its APPROVED application count.");
  } else if (!apply) {
    console.log(
      `DRY-RUN  ${drift} batch counter(s) differ from APPROVED applications. Re-run with --apply on the verified staging database to reconcile.`
    );
  }

  await mongoose.disconnect();
}

main().catch(async (err: unknown) => {
  console.error(err instanceof Error ? err.message : "Reconciliation failed.");
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
