import { assessEnvironment } from "../src/lib/env/readiness";
import { loadLocalEnv } from "./load-env";

const loaded = loadLocalEnv();
const rows = assessEnvironment(process.env);

console.log("Insider Sri Lanka — environment readiness");
console.log(
  loaded.length > 0
    ? `Local env files loaded: ${loaded.join(", ")}`
    : "Local env files loaded: none"
);
console.log("");
console.log("STATUS          NAME");
for (const row of rows) {
  const status = row.status.padEnd(15, " ");
  console.log(`${status} ${row.name}`);
  console.log(`                ${row.detail}`);
}
console.log("");
console.log("Secret values are not displayed.");

const invalid = rows.some((row) => row.status === "INVALID FORMAT");
process.exit(invalid ? 1 : 0);
