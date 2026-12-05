import { NextResponse } from "next/server";
import { requireSuperAdminApi } from "@/lib/auth/session";
import {
  connectToDatabase,
  getDatabaseStatus,
  isDatabaseConfigured,
} from "@/lib/db/connection";
import { toSafeErrorResponse } from "@/lib/errors/app-error";

export async function GET() {
  try {
    const admin = await requireSuperAdminApi();

    if (isDatabaseConfigured()) {
      try {
        await connectToDatabase();
      } catch {
        // Reported cleanly via getDatabaseStatus().connected === false
      }
    }

    return NextResponse.json(
      {
        status: "ok",
        admin: {
          email: admin.email,
          role: admin.role,
        },
        authConfigured: Boolean(process.env.AUTH_SECRET),
        database: getDatabaseStatus(),
      },
      {
        status: 200,
        headers: { "Cache-Control": "no-store" },
      }
    );
  } catch (err) {
    const safe = toSafeErrorResponse(err);
    return NextResponse.json(safe.body, {
      status: safe.status,
      headers: { "Cache-Control": "no-store" },
    });
  }
}
