import { NextResponse } from "next/server";
import { requireSuperAdminApi } from "@/lib/auth/session";
import { connectToDatabase } from "@/lib/db/connection";
import { SiteSettingModel } from "@/models/SiteSetting";
import { siteSettingsUpdateSchema } from "@/lib/validation/admin";
import { ValidationError, toSafeErrorResponse } from "@/lib/errors/app-error";
import { recordAuditLog } from "@/lib/services/audit.service";

export async function GET() {
  try {
    await requireSuperAdminApi();
    await connectToDatabase();
    const settings = await SiteSettingModel.findOne({ key: "primary" }).lean();
    return NextResponse.json(
      { settings },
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

export async function PUT(req: Request) {
  try {
    const admin = await requireSuperAdminApi();
    const body: unknown = await req.json().catch(() => null);
    const parsed = siteSettingsUpdateSchema.safeParse(body);
    if (!parsed.success) {
      throw new ValidationError(
        parsed.error.issues[0]?.message ?? "Invalid settings payload."
      );
    }

    await connectToDatabase();
    const updated = await SiteSettingModel.findOneAndUpdate(
      { key: "primary" },
      {
        $set: {
          key: "primary",
          brandName: parsed.data.brandName,
          instituteName: parsed.data.instituteName,
          academicCenterName: parsed.data.academicCenterName,
          whatsappPrimary: parsed.data.whatsappPrimary,
          whatsappSecondary: parsed.data.whatsappSecondary,
          phones: [parsed.data.whatsappPrimary, parsed.data.whatsappSecondary],
          address: parsed.data.address,
          seoDefaults: {
            title: parsed.data.seoTitle,
            description: parsed.data.seoDescription,
          },
          regulatoryFooter: parsed.data.regulatoryFooter,
        },
      },
      { upsert: true, new: true }
    ).lean();

    await recordAuditLog({
      adminId: admin.userId,
      adminEmail: admin.email,
      action: "SITE_SETTINGS_UPDATED",
      resourceType: "site_settings",
      resourceId: "primary",
    });

    return NextResponse.json(
      { settings: updated },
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
