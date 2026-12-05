import readline from "node:readline";
import mongoose from "mongoose";
import { connectToDatabase } from "../src/lib/db/connection";
import { loadLocalEnv } from "./load-env";
import {
  assertWritableDatabaseTarget,
  resolveDatabaseName,
} from "../src/lib/db/target";
import { hashPassword } from "../src/lib/auth/password";
import { AdminUserModel } from "../src/models/AdminUser";
import { AdminAuditLogModel } from "../src/models/AdminAuditLog";
import { adminLoginSchema } from "../src/lib/validation/auth";

const ALLOWED_ENVS = ["development", "preview", "production"] as const;

function getExplicitEnv(): (typeof ALLOWED_ENVS)[number] | null {
  const arg = process.argv.find((a) => a.startsWith("--env="));
  const val = arg ? arg.split("=")[1]?.trim() : process.env.APP_ENV?.trim();
  if (!val || !ALLOWED_ENVS.includes(val as (typeof ALLOWED_ENVS)[number])) {
    return null;
  }
  return val as (typeof ALLOWED_ENVS)[number];
}

function promptLine(question: string): Promise<string> {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer.trim());
    });
  });
}

function promptHidden(question: string): Promise<string> {
  return new Promise((resolve) => {
    process.stdout.write(question);
    const stdin = process.stdin;
    const wasRaw = stdin.isRaw;
    if (stdin.isTTY) {
      stdin.setRawMode(true);
    }
    stdin.resume();
    stdin.setEncoding("utf8");

    let value = "";
    const onData = (ch: string) => {
      if (ch === "\n" || ch === "\r" || ch === "\u0004") {
        if (stdin.isTTY) {
          stdin.setRawMode(Boolean(wasRaw));
        }
        stdin.pause();
        stdin.removeListener("data", onData);
        process.stdout.write("\n");
        resolve(value);
      } else if (ch === "\u0003") {
        process.stdout.write("\nAborted.\n");
        process.exit(1);
      } else if (ch === "\u007f" || ch === "\b") {
        if (value.length > 0) value = value.slice(0, -1);
      } else {
        value += ch;
      }
    };
    stdin.on("data", onData);
  });
}

async function main() {
  loadLocalEnv();
  const targetEnv = getExplicitEnv();
  if (!targetEnv) {
    console.error(
      "Refusing to run: specify an explicit environment with --env=development|preview|production"
    );
    process.exit(1);
  }

  if (!process.env.MONGODB_URI) {
    console.error("Refusing to run: MONGODB_URI environment variable is missing.");
    process.exit(1);
  }

  console.log(`\nInsider Sri Lanka — Super Admin Bootstrap (${targetEnv})\n`);

  const emailInput = await promptLine("Super Admin Email: ");
  const passwordInput = await promptHidden(
    "Super Admin Password (min 12 chars, hidden): "
  );

  if (passwordInput.length < 12) {
    console.error("Error: Super Admin password must be at least 12 characters.");
    process.exit(1);
  }

  const parsed = adminLoginSchema.safeParse({
    email: emailInput,
    password: passwordInput,
  });

  if (!parsed.success) {
    console.error("Error: Invalid email or password format.");
    process.exit(1);
  }

  const declaredName = resolveDatabaseName(process.env.MONGODB_URI);
  assertWritableDatabaseTarget({
    targetEnv,
    databaseName: declaredName,
    confirmProduction: process.argv.includes("--confirm-production"),
  });

  await connectToDatabase();
  const connectedName = resolveDatabaseName(
    process.env.MONGODB_URI,
    mongoose.connection.db?.databaseName
  );
  if (declaredName && connectedName && declaredName !== connectedName) {
    throw new Error(
      "Connected database name does not match the database named in MONGODB_URI. Refusing to bootstrap."
    );
  }

  const existingAdmin = await AdminUserModel.findOne({
    $or: [{ email: parsed.data.email }, { role: "SUPER_ADMIN" }],
  }).lean();

  if (existingAdmin) {
    console.error(
      "Refusing to create duplicate: a Super Admin account already exists."
    );
    await mongoose.disconnect();
    process.exit(1);
  }

  const passwordHash = await hashPassword(parsed.data.password);
  const created = await AdminUserModel.create({
    email: parsed.data.email,
    passwordHash,
    role: "SUPER_ADMIN",
    isActive: true,
    passwordChangedAt: new Date(),
  });

  await AdminAuditLogModel.create({
    adminId: created._id,
    adminEmail: created.email,
    action: "ADMIN_BOOTSTRAPPED",
    resourceType: "admin_users",
    resourceId: created._id.toString(),
    metadata: { environment: targetEnv },
  });

  console.log(
    `Success: Super Admin created for ${created.email} in ${targetEnv}.`
  );
  await mongoose.disconnect();
}

main().catch(async (err: unknown) => {
  console.error(
    "Bootstrap failed:",
    err instanceof Error ? err.message : "Unknown error"
  );
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
