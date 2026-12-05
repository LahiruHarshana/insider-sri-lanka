import { NextResponse } from "next/server";
import { requireSuperAdminApi } from "@/lib/auth/session";
import { connectToDatabase } from "@/lib/db/connection";
import { SitePageModel } from "@/models/SitePage";
import { ALLOWED_PAGE_SLUGS } from "@/lib/validation/admin";
import { AppError, toSafeErrorResponse } from "@/lib/errors/app-error";
import { recordAuditLog } from "@/lib/services/audit.service";

interface RouteContext {
  params: Promise<{ slug: string }>;
}

export async function POST(_req: Request, context: RouteContext) {
  try {
    const admin = await requireSuperAdminApi();
    const { slug } = await context.params;
    if (
      !ALLOWED_PAGE_SLUGS.includes(
        slug as (typeof ALLOWED_PAGE_SLUGS)[number]
      )
    ) {
      throw new AppError("Page not found.", "NOT_FOUND", 404);
    }

    await connectToDatabase();
    const existing = await SitePageModel.findOne({ slug });
    if (!existing) {
      throw new AppError("No draft found for this page.", "NOT_FOUND", 404);
    }

    const publishedAt = new Date();
    const updated = await SitePageModel.findOneAndUpdate(
      { slug },
      {
        $set: {
          published: existing.draft,
          status: "PUBLISHED",
          publishedAt,
        },
        $inc: { revision: 1 },
      },
      { new: true }
    ).lean();

    await recordAuditLog({
      adminId: admin.userId,
      adminEmail: admin.email,
      action: "CMS_PAGE_PUBLISHED",
      resourceType: "site_pages",
      resourceId: slug,
      metadata: { revision: updated?.revision ?? existing.revision },
    });

    return NextResponse.json(
      { page: updated },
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
