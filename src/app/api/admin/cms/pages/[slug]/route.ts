import { NextResponse } from "next/server";
import { requireSuperAdminApi } from "@/lib/auth/session";
import { connectToDatabase } from "@/lib/db/connection";
import { SitePageModel } from "@/models/SitePage";
import {
  ALLOWED_PAGE_SLUGS,
  cmsPageUpdateSchema,
} from "@/lib/validation/admin";
import {
  AppError,
  ValidationError,
  toSafeErrorResponse,
} from "@/lib/errors/app-error";
import { recordAuditLog } from "@/lib/services/audit.service";

interface RouteContext {
  params: Promise<{ slug: string }>;
}

export async function GET(_req: Request, context: RouteContext) {
  try {
    await requireSuperAdminApi();
    const { slug } = await context.params;
    if (
      !ALLOWED_PAGE_SLUGS.includes(
        slug as (typeof ALLOWED_PAGE_SLUGS)[number]
      )
    ) {
      throw new AppError("Page not found.", "NOT_FOUND", 404);
    }

    await connectToDatabase();
    const page = await SitePageModel.findOne({ slug }).lean();

    return NextResponse.json(
      { page },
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

export async function PUT(req: Request, context: RouteContext) {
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

    const body: unknown = await req.json().catch(() => null);
    const parsed = cmsPageUpdateSchema.safeParse(body);
    if (!parsed.success) {
      throw new ValidationError(
        parsed.error.issues[0]?.message ?? "Invalid page payload."
      );
    }

    await connectToDatabase();
    const updated = await SitePageModel.findOneAndUpdate(
      { slug },
      {
        $set: {
          title: parsed.data.title,
          draft: {
            ...parsed.data.draft,
            seoTitle: parsed.data.seoTitle ?? "",
            seoDescription: parsed.data.seoDescription ?? "",
          },
        },
        $inc: { revision: 1 },
      },
      { upsert: true, new: true }
    ).lean();

    await recordAuditLog({
      adminId: admin.userId,
      adminEmail: admin.email,
      action: "CMS_DRAFT_SAVED",
      resourceType: "site_pages",
      resourceId: slug,
      metadata: { revision: updated?.revision ?? 1 },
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
