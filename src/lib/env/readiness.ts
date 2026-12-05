export type ReadinessStatus =
  | "CONFIGURED"
  | "MISSING"
  | "INVALID FORMAT"
  | "UNVERIFIED";

export interface ReadinessRow {
  name: string;
  status: ReadinessStatus;
  detail: string;
}

const PLACEHOLDER =
  /(changeme|placeholder|your[-_ ]?(mongodb|secret|key|cloud)|<.*>|xxxx+|replace-me|todo)/i;

function present(value: string | undefined): string | null {
  const trimmed = value?.trim() ?? "";
  return trimmed.length > 0 ? trimmed : null;
}

function classify(
  name: string,
  value: string | undefined,
  validate: (raw: string) => string | null
): ReadinessRow {
  const raw = present(value);
  if (!raw) {
    return { name, status: "MISSING", detail: "Not set." };
  }
  if (PLACEHOLDER.test(raw)) {
    return {
      name,
      status: "INVALID FORMAT",
      detail: "Value looks like a placeholder.",
    };
  }
  const problem = validate(raw);
  if (problem) {
    return { name, status: "INVALID FORMAT", detail: problem };
  }
  return {
    name,
    status: "CONFIGURED",
    detail: "Present and format checks passed. Remote acceptance is not claimed.",
  };
}

function isHttpUrl(raw: string): boolean {
  try {
    const url = new URL(raw);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

export function databaseNameFromUri(uri: string): string | null {
  const match = uri.match(/^mongodb(?:\+srv)?:\/\/(?:[^/?#]+\/)?([^/?#]+)/i);
  if (!match) return null;
  const path = match[1]?.trim() ?? "";
  if (!path || path.includes("@")) return null;
  try {
    return decodeURIComponent(path);
  } catch {
    return path;
  }
}

export function classifyMongoUri(raw: string): string | null {
  if (!/^mongodb(?:\+srv)?:\/\//i.test(raw)) {
    return "Must start with mongodb:// or mongodb+srv://.";
  }
  if (raw.length < 24) {
    return "Connection string is too short to be a real URI.";
  }
  const dbName = databaseNameFromUri(raw);
  if (!dbName) {
    return "URI must include an explicit database name.";
  }
  const isSrv = /^mongodb\+srv:\/\//i.test(raw);
  const local = /@(localhost|127\.0\.0\.1)([:/]|$)/i.test(raw);
  const tlsEnabled = /[?&](?:tls|ssl)=true(?:&|$)/i.test(raw);
  if (!isSrv && !local && !tlsEnabled) {
    return "Non-local mongodb:// URIs must set tls=true. Prefer mongodb+srv:// for Atlas.";
  }
  return null;
}

export function assessEnvironment(
  env: Record<string, string | undefined> = process.env
): ReadinessRow[] {
  const rows: ReadinessRow[] = [
    classify("MONGODB_URI", env.MONGODB_URI, classifyMongoUri),
    classify("AUTH_SECRET", env.AUTH_SECRET, (raw) =>
      raw.length >= 32
        ? null
        : "Must be at least 32 characters. Generate with openssl rand -base64 32."
    ),
    classify("AUTH_URL", env.AUTH_URL, (raw) =>
      isHttpUrl(raw) ? null : "Must be an absolute http or https URL."
    ),
    classify("NEXT_PUBLIC_SITE_URL", env.NEXT_PUBLIC_SITE_URL, (raw) =>
      isHttpUrl(raw) ? null : "Must be an absolute http or https URL."
    ),
    classify("CLOUDINARY_CLOUD_NAME", env.CLOUDINARY_CLOUD_NAME, (raw) =>
      /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(raw)
        ? null
        : "Must be a Cloudinary cloud name (letters, numbers, hyphens)."
    ),
    classify("CLOUDINARY_API_KEY", env.CLOUDINARY_API_KEY, (raw) =>
      /^[A-Za-z0-9]{10,64}$/.test(raw)
        ? null
        : "Must be 10–64 letters or digits with no spaces."
    ),
    classify("CLOUDINARY_API_SECRET", env.CLOUDINARY_API_SECRET, (raw) =>
      raw.length >= 16 && !/\s/.test(raw)
        ? null
        : "Must be at least 16 characters with no whitespace."
    ),
  ];

  const appEnv = present(env.APP_ENV);
  if (!appEnv) {
    rows.push({
      name: "APP_ENV",
      status: "MISSING",
      detail:
        "Optional label. Runtime falls back to VERCEL_ENV or NODE_ENV. Set development, preview, or production for CLI guards.",
    });
  } else if (!["development", "preview", "production"].includes(appEnv)) {
    rows.push({
      name: "APP_ENV",
      status: "INVALID FORMAT",
      detail: "Allowed values: development, preview, production.",
    });
  } else {
    rows.push({
      name: "APP_ENV",
      status: "CONFIGURED",
      detail: "Explicit environment label is set.",
    });
  }

  rows.push(
    {
      name: "MongoDB live connectivity",
      status: "UNVERIFIED",
      detail: "env:check does not open a database connection. Run npm run db:check.",
    },
    {
      name: "Cloudinary API authentication",
      status: "UNVERIFIED",
      detail: "env:check does not call Cloudinary.",
    },
    {
      name: "Auth.js session",
      status: "UNVERIFIED",
      detail: "env:check does not create or validate a session.",
    }
  );

  return rows;
}
