import { NextResponse } from "next/server";
import { requireSuperAdminApi } from "@/lib/auth/session";
import { connectToDatabase } from "@/lib/db/connection";
import { SitePageModel } from "@/models/SitePage";
import { toSafeErrorResponse } from "@/lib/errors/app-error";

export async function GET() {
  try {
    await requireSuperAdminApi();
    await connectToDatabase();

    const pages = await SitePageModel.find()
      .sort({ slug: 1 })
      .select("slug title status revision publishedAt updatedAt")
      .lean();

    return NextResponse.json(
      { pages },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    const safe = toSafeErrorResponse(err);
    return NextResponse.json(safe.body, {
      status: safe.status,
      headers: { "Cache-Control": "no-store" },
    });
  }
}
