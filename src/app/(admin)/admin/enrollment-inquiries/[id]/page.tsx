import type { Metadata } from "next";
import { notFound } from "next/navigation";
import mongoose from "mongoose";
import { requireSuperAdmin } from "@/lib/auth/session";
import { connectToDatabase, isDatabaseConfigured } from "@/lib/db/connection";
import { EnrollmentInquiryModel } from "@/models/EnrollmentInquiry";
import { AdminWorkspaceShell } from "@/components/admin/AdminWorkspaceShell";
import { EnrollmentInquiryDetailClient } from "@/components/admin/enrollment-inquiries/EnrollmentInquiryDetailClient";

export const metadata: Metadata = {
  title: "Enrollment Inquiry | Insider Sri Lanka Admin",
  robots: { index: false, follow: false },
};

export default async function AdminEnrollmentInquiryDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const admin = await requireSuperAdmin();
  const { id } = await params;

  if (!isDatabaseConfigured() || !mongoose.isValidObjectId(id)) {
    notFound();
  }

  await connectToDatabase();
  const row = await EnrollmentInquiryModel.findById(id).lean();
  if (!row) {
    notFound();
  }

  return (
    <AdminWorkspaceShell
      admin={admin}
      title={row.referenceCode}
      subtitle={row.fullName}
    >
      <EnrollmentInquiryDetailClient
        data={{
          id: row._id.toString(),
          referenceCode: row.referenceCode,
          fullName: row.fullName,
          age: row.age,
          employment: row.employment,
          courseTitle: row.courseTitle,
          notes: row.notes,
          paymentSlipUrl: row.paymentSlipUrl,
          createdAt: row.createdAt.toISOString(),
        }}
      />
    </AdminWorkspaceShell>
  );
}