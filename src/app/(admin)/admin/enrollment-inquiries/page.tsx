import type { Metadata } from "next";
import { requireSuperAdmin } from "@/lib/auth/session";
import { connectToDatabase, isDatabaseConfigured } from "@/lib/db/connection";
import { EnrollmentInquiryModel } from "@/models/EnrollmentInquiry";
import { AdminWorkspaceShell } from "@/components/admin/AdminWorkspaceShell";
import {
  EnrollmentInquiryListClient,
  type AdminEnrollmentInquiryListItem,
} from "@/components/admin/enrollment-inquiries/EnrollmentInquiryListClient";

export const metadata: Metadata = {
  title: "Enrollment Inquiries | Insider Sri Lanka Admin",
  robots: { index: false, follow: false },
};

export default async function AdminEnrollmentInquiriesPage() {
  const admin = await requireSuperAdmin();
  const dbConfigured = isDatabaseConfigured();
  let items: AdminEnrollmentInquiryListItem[] = [];

  if (dbConfigured) {
    try {
      await connectToDatabase();
      const rows = await EnrollmentInquiryModel.find()
        .sort({ createdAt: -1 })
        .limit(100)
        .lean();

      items = rows.map((row) => ({
        id: row._id.toString(),
        referenceCode: row.referenceCode,
        fullName: row.fullName,
        age: row.age,
        employment: row.employment,
        courseTitle: row.courseTitle,
        paymentSlipUrl: row.paymentSlipUrl,
        createdAt: row.createdAt.toISOString(),
      }));
    } catch {
      items = [];
    }
  }

  return (
    <AdminWorkspaceShell
      admin={admin}
      title="Enrollment Inquiries"
      subtitle="Payment-slip enrollments submitted from the Enrolment Desk"
    >
      <EnrollmentInquiryListClient
        initialItems={items}
        dbConfigured={dbConfigured}
      />
    </AdminWorkspaceShell>
  );
}