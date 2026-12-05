import { databaseNameFromUri } from "@/lib/env/readiness";

export type DatabaseClass = "staging-safe" | "production-like" | "unspecified";

export function classifyDatabaseName(name: string | null | undefined): DatabaseClass {
  if (!name?.trim()) return "unspecified";
  const normalized = name.trim().toLowerCase();
  const safe =
    /(staging|preview|development|local|test)/.test(normalized) ||
    /(^|[_-])dev([_-]|$)/.test(normalized);
  const production = /(^|[_-])(prod|production)([_-]|$)/.test(normalized);
  if (production && !safe) return "production-like";
  if (safe && !production) return "staging-safe";
  return "unspecified";
}

export function resolveDatabaseName(
  uri: string | undefined,
  connectedName?: string | null
): string | null {
  return connectedName?.trim() || (uri ? databaseNameFromUri(uri) : null);
}

/**
 * Blocks writes unless the database name and the requested CLI environment agree.
 * Production writes also require an explicit owner confirmation flag.
 */
export function assertWritableDatabaseTarget(input: {
  targetEnv: "development" | "preview" | "production";
  databaseName: string | null;
  confirmProduction?: boolean;
}): void {
  const kind = classifyDatabaseName(input.databaseName);
  const label = input.databaseName ?? "(no database name)";

  if (input.targetEnv === "production") {
    if (!input.confirmProduction) {
      throw new Error(
        "Refusing production write. Re-run with --confirm-production only after the owner has authorized that exact production database."
      );
    }
    if (kind !== "production-like") {
      throw new Error(
        `Refusing production write against database "${label}". The database name must identify production.`
      );
    }
    return;
  }

  if (kind === "production-like") {
    throw new Error(
      `Refusing ${input.targetEnv} write against production-like database "${label}".`
    );
  }
  if (kind !== "staging-safe") {
    throw new Error(
      `Refusing ${input.targetEnv} write against database "${label}". Use a separate database whose name contains staging, preview, development, or test.`
    );
  }
}
