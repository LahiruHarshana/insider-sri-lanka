import { existsSync } from "node:fs";
import path from "node:path";

/** Loads .env.local ahead of .env. Never prints file contents. */
export function loadLocalEnv(): string[] {
  const loaded: string[] = [];
  for (const file of [".env.local", ".env"]) {
    const full = path.join(process.cwd(), file);
    if (!existsSync(full)) continue;
    process.loadEnvFile(full);
    loaded.push(file);
  }
  return loaded;
}
