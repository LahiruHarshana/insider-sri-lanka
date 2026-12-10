import mongoose from "mongoose";
import { io } from "next/cache";
import { ConfigurationError } from "@/lib/errors/app-error";

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  var __mongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache = globalThis.__mongooseCache ?? {
  conn: null,
  promise: null,
};
globalThis.__mongooseCache = cached;

export interface DatabaseStatus {
  configured: boolean;
  connected: boolean;
  readyState: number;
  provider: "mongodb-atlas";
  environment: string;
}

export function getDatabaseEnvironment(): string {
  return (
    process.env.APP_ENV ||
    process.env.VERCEL_ENV ||
    process.env.NODE_ENV ||
    "development"
  );
}

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.MONGODB_URI && process.env.MONGODB_URI.trim().length > 0);
}

export function getDatabaseStatus(): DatabaseStatus {
  const readyState = mongoose.connection.readyState;
  return {
    configured: isDatabaseConfigured(),
    connected: readyState === 1,
    readyState,
    provider: "mongodb-atlas",
    environment: getDatabaseEnvironment(),
  };
}

/**
 * Connects to MongoDB Atlas using a cached connection promise to prevent
 * cold-start connection races and excessive pooling in serverless environments.
 * Never logs connection URIs or secrets.
 */
export async function connectToDatabase(): Promise<typeof mongoose> {
  if (typeof window !== "undefined") {
    throw new ConfigurationError(
      "Database connections are restricted to the server runtime."
    );
  }

  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    throw new ConfigurationError(
      "MONGODB_URI is not configured. Database operations are unavailable."
    );
  }

  // Mongoose reads the current time while opening a connection. Cache
  // Components require this to happen after request I/O, inside Suspense.
  await io();

  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(uri, {
        bufferCommands: false,
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 5000,
        socketTimeoutMS: 30000,
      })
      .then((instance) => instance)
      .catch((err: unknown) => {
        cached.promise = null;
        const safeMessage =
          err instanceof Error ? err.name : "DatabaseConnectionError";
        throw new ConfigurationError(
          `Unable to establish database connection (${safeMessage}).`
        );
      });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}
