import type { Metadata } from "next";
import { requireSuperAdmin } from "@/lib/auth/session";
import { connectToDatabase, isDatabaseConfigured } from "@/lib/db/connection";
import { SiteSettingModel } from "@/models/SiteSetting";
import { siteConfig } from "@/content/site";
import { AdminWorkspaceShell } from "@/components/admin/AdminWorkspaceShell";
import {
  SettingsFormClient,
  type SettingsInitialData,
} from "@/components/admin/SettingsFormClient";

export const metadata: Metadata = {
  title: "Website Settings & SEO | Insider Sri Lanka Admin",
  robots: { index: false, follow: false },
};

export default async function AdminSettingsPage() {
  const admin = await requireSuperAdmin();

  let initialData: SettingsInitialData = {
    brandName: siteConfig.brandName,
    instituteName: siteConfig.instituteName,
    academicCenterName: siteConfig.academicCenterName,
    whatsappPrimary: siteConfig.whatsappDisplayNumber,
    whatsappSecondary: siteConfig.secondaryPhoneDisplay,
    address: siteConfig.address,
    seoTitle:
      "Insider Sri Lanka Hotel Management Institute | Hospitality & Tourism Education",
    seoDescription:
      "Building Sri Lanka's next generation of hospitality and tourism leaders from Bandarawela.",
    regulatoryFooter: siteConfig.regulatoryDisclaimer,
  };

  if (isDatabaseConfigured()) {
    try {
      await connectToDatabase();
      const doc = await SiteSettingModel.findOne({ key: "primary" }).lean();
      if (doc) {
        initialData = {
          brandName: doc.brandName,
          instituteName: doc.instituteName,
          academicCenterName: doc.academicCenterName,
          whatsappPrimary: doc.whatsappPrimary,
          whatsappSecondary: doc.whatsappSecondary,
          address: doc.address,
          seoTitle: doc.seoDefaults?.title ?? initialData.seoTitle,
          seoDescription:
            doc.seoDefaults?.description ?? initialData.seoDescription,
          regulatoryFooter: doc.regulatoryFooter,
        };
      }
    } catch {
      // Fallback to verified seed settings
    }
  }

  return (
    <AdminWorkspaceShell
      admin={admin}
      title="Website Settings & SEO"
      subtitle="Institute Identity, Contacts & Regulatory Footer"
    >
      <SettingsFormClient initialData={initialData} />
    </AdminWorkspaceShell>
  );
}
