import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireSuperAdmin } from "@/lib/auth/session";
import { connectToDatabase, isDatabaseConfigured } from "@/lib/db/connection";
import { CourseBatchModel } from "@/models/CourseBatch";
import { CourseModel } from "@/models/Course";
import { AdminWorkspaceShell } from "@/components/admin/AdminWorkspaceShell";
import {
  BatchFormClient,
  type BatchFormInitialData,
  type CourseOption,
} from "@/components/admin/batches/BatchFormClient";

export const metadata: Metadata = {
  title: "Edit Batch | Insider Sri Lanka Admin",
  robots: { index: false, follow: false },
};

function toDateInput(d: Date | null): string {
  return d ? d.toISOString().slice(0, 10) : "";
}

export default async function AdminEditBatchPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const admin = await requireSuperAdmin();
  const { id } = await params;

  if (!isDatabaseConfigured()) {
    notFound();
  }

  await connectToDatabase();
  const [batch, courses] = await Promise.all([
    CourseBatchModel.findById(id).lean(),
    CourseModel.find()
      .sort({ displayOrder: 1, title: 1 })
      .select({ _id: 1, title: 1, publicationStatus: 1 })
      .lean(),
  ]);

  if (!batch) {
    notFound();
  }

  const courseOptions: CourseOption[] = courses.map((c) => ({
    id: c._id.toString(),
    title: c.title,
    publicationStatus: c.publicationStatus,
  }));

  const initialData: BatchFormInitialData = {
    id: batch._id.toString(),
    courseId: batch.courseId.toString(),
    batchName: batch.batchName,
    batchReference: batch.batchReference,
    startDate: toDateInput(batch.startDate),
    endDate: toDateInput(batch.endDate),
    applicationOpenDate: toDateInput(batch.applicationOpenDate),
    applicationCloseDate: toDateInput(batch.applicationCloseDate),
    schedule: batch.schedule,
    deliveryMode: batch.deliveryMode,
    applicationsOpen: batch.applicationsOpen,
    capacity: batch.capacity ? String(batch.capacity) : "",
    status: batch.status,
    internalNotes: batch.internalNotes,
    revision: batch.revision,
  };

  return (
    <AdminWorkspaceShell
      admin={admin}
      title={`Edit Batch • ${batch.batchReference}`}
      subtitle={batch.batchName}
    >
      <BatchFormClient
        mode="edit"
        courses={courseOptions}
        initialData={initialData}
      />
    </AdminWorkspaceShell>
  );
}
