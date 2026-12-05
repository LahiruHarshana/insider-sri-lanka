import type { Metadata } from "next";
import { requireSuperAdmin } from "@/lib/auth/session";
import { connectToDatabase, isDatabaseConfigured } from "@/lib/db/connection";
import { EnquiryModel } from "@/models/Enquiry";
import { AdminWorkspaceShell } from "@/components/admin/AdminWorkspaceShell";
import {
  EnquiryListClient,
  type AdminEnquiryListItem,
} from "@/components/admin/enquiries/EnquiryListClient";

export const metadata: Metadata = {
  title: "Enquiry CRM | Insider Sri Lanka Admin",
  robots: { index: false, follow: false },
};

export default async function AdminEnquiriesPage() {
  const admin = await requireSuperAdmin();
  const dbConfigured = isDatabaseConfigured();
  let items: AdminEnquiryListItem[] = [];

  if (dbConfigured) {
    try {
      await connectToDatabase();
      const rows = await EnquiryModel.find()
        .sort({ createdAt: -1 })
        .limit(100)
        .populate("courseId", "title")
        .lean();

      items = rows.map((row) => {
        const courseDoc = row.courseId as unknown as { title?: string } | null;
        return {
          id: row._id.toString(),
          enquiryReference:
            row.enquiryReference || `LEGACY-${row._id.toString().slice(-6).toUpperCase()}`,
          fullName: row.fullName,
          whatsappNumber: row.whatsappNumber,
          cityDistrict: row.cityDistrict,
          inquiryLabel: row.inquiryLabel || row.inquiryType,
          courseTitle: courseDoc?.title ?? null,
          status: row.status,
          nextFollowUpAt: row.nextFollowUpAt
            ? row.nextFollowUpAt.toISOString()
            : null,
          createdAt: row.createdAt.toISOString(),
        };
      });
    } catch {
      items = [];
    }
  }

  return (
    <AdminWorkspaceShell
      admin={admin}
      title="Enquiry CRM"
      subtitle="General & Course Enquiries, Follow-Up Scheduling & WhatsApp Desk"
    >
      <EnquiryListClient initialItems={items} dbConfigured={dbConfigured} />
    </AdminWorkspaceShell>
  );
}
