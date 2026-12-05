import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireSuperAdmin } from "@/lib/auth/session";
import { isDatabaseConfigured } from "@/lib/db/connection";
import { getAdminApplicationById } from "@/features/applications/service";
import { AdminWorkspaceShell } from "@/components/admin/AdminWorkspaceShell";
import {
  ApplicationDetailClient,
  type ApplicationDetailData,
} from "@/components/admin/applications/ApplicationDetailClient";

export const metadata: Metadata = {
  title: "Review Application | Insider Sri Lanka Admin",
  robots: { index: false, follow: false },
};

export default async function AdminApplicationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const admin = await requireSuperAdmin();
  const { id } = await params;

  if (!isDatabaseConfigured()) {
    notFound();
  }

  let detail;
  try {
    detail = await getAdminApplicationById(id);
  } catch {
    notFound();
  }

  const app = detail.application;
  const courseDoc = app.courseId as unknown as {
    title?: string;
    feeLabel?: string;
  } | null;
  const batchDoc = app.batchId as unknown as {
    batchName?: string;
    batchReference?: string;
    status?: string;
    capacity?: number | null;
  } | null;
  const reviewerDoc = app.reviewedBy as unknown as { email?: string } | null;

  const initialData: ApplicationDetailData = {
    id: app._id.toString(),
    referenceCode: app.referenceCode,
    fullName: app.fullName,
    whatsappNumber: app.whatsappNumber,
    email: app.email ?? "",
    cityDistrict: app.cityDistrict,
    courseTitle: courseDoc?.title ?? "Unknown Course",
    courseFeeLabel: courseDoc?.feeLabel ?? "Enquire",
    batchLabel: batchDoc?.batchName
      ? `${batchDoc.batchName} (${batchDoc.batchReference ?? ""})`
      : null,
    batchStatus: batchDoc?.status ?? null,
    batchCapacity: batchDoc?.capacity ?? null,
    batchApprovedCount: detail.batchApprovedCount,
    message: app.message ?? "",
    status: app.status,
    internalNotes: app.internalNotes ?? "",
    submittedAt: (app.submittedAt ?? app.createdAt).toISOString(),
    reviewedAt: app.reviewedAt ? app.reviewedAt.toISOString() : null,
    approvedAt: app.approvedAt ? app.approvedAt.toISOString() : null,
    rejectedAt: app.rejectedAt ? app.rejectedAt.toISOString() : null,
    reviewedByEmail: reviewerDoc?.email ?? null,
    decisionReason: app.decisionMeta?.reason ?? "",
    revision: app.revision ?? 1,
    statusHistory: (app.statusHistory ?? []).map((h) => ({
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
      title={`Application • ${app.referenceCode}`}
      subtitle={app.fullName}
    >
      <ApplicationDetailClient initialData={initialData} />
    </AdminWorkspaceShell>
  );
}
