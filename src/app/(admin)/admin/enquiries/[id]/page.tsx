import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireSuperAdmin } from "@/lib/auth/session";
import { isDatabaseConfigured } from "@/lib/db/connection";
import { getAdminEnquiryById } from "@/features/enquiries/service";
import { AdminWorkspaceShell } from "@/components/admin/AdminWorkspaceShell";
import {
  EnquiryDetailClient,
  type EnquiryDetailData,
} from "@/components/admin/enquiries/EnquiryDetailClient";

export const metadata: Metadata = {
  title: "Manage Enquiry | Insider Sri Lanka Admin",
  robots: { index: false, follow: false },
};

export default async function AdminEnquiryDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const admin = await requireSuperAdmin();
  const { id } = await params;

  if (!isDatabaseConfigured()) {
    notFound();
  }

  let doc;
  try {
    doc = await getAdminEnquiryById(id);
  } catch {
    notFound();
  }

  const courseDoc = doc.courseId as unknown as { title?: string } | null;

  const initialData: EnquiryDetailData = {
    id: doc._id.toString(),
    enquiryReference:
      doc.enquiryReference || `LEGACY-${doc._id.toString().slice(-6).toUpperCase()}`,
    inquiryLabel: doc.inquiryLabel || doc.inquiryType,
    courseTitle: courseDoc?.title ?? null,
    fullName: doc.fullName,
    whatsappNumber: doc.whatsappNumber,
    cityDistrict: doc.cityDistrict,
    message: doc.message ?? "",
    status: doc.status,
    internalNotes: doc.internalNotes ?? "",
    nextFollowUpAt: doc.nextFollowUpAt ? doc.nextFollowUpAt.toISOString() : null,
    lastContactedAt: doc.lastContactedAt
      ? doc.lastContactedAt.toISOString()
      : null,
    revision: doc.revision ?? 1,
    createdAt: doc.createdAt.toISOString(),
    followUps: (doc.followUps ?? []).map((f) => ({
      id: f._id.toString(),
      note: f.note,
      contactMethod: f.contactMethod,
      outcome: f.outcome ?? "",
      scheduledFor: f.scheduledFor ? f.scheduledFor.toISOString() : null,
      completedAt: f.completedAt ? f.completedAt.toISOString() : null,
      createdByEmail: f.createdByEmail ?? "",
      createdAt: f.createdAt.toISOString(),
    })),
    statusHistory: (doc.statusHistory ?? []).map((h) => ({
      fromStatus: h.fromStatus,
      toStatus: h.toStatus,
      changedByEmail: h.changedByEmail,
      note: h.note,
      changedAt: h.changedAt.toISOString(),
    })),
  };

  return (
    <AdminWorkspaceShell
      admin={admin}
      title={`Enquiry • ${initialData.enquiryReference}`}
      subtitle={initialData.fullName}
    >
      <EnquiryDetailClient initialData={initialData} />
    </AdminWorkspaceShell>
  );
}
