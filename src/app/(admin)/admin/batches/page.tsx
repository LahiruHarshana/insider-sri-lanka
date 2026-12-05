import type { Metadata } from "next";
import { requireSuperAdmin } from "@/lib/auth/session";
import { connectToDatabase, isDatabaseConfigured } from "@/lib/db/connection";
import { CourseBatchModel } from "@/models/CourseBatch";
import { CourseModel } from "@/models/Course";
import { AdminWorkspaceShell } from "@/components/admin/AdminWorkspaceShell";
import {
  BatchListClient,
  type AdminBatchListItem,
} from "@/components/admin/batches/BatchListClient";

export const metadata: Metadata = {
  title: "Batch Management | Insider Sri Lanka Admin",
  robots: { index: false, follow: false },
};

export default async function AdminBatchesPage() {
  const admin = await requireSuperAdmin();
  const dbConfigured = isDatabaseConfigured();
  let items: AdminBatchListItem[] = [];

  if (dbConfigured) {
    try {
      await connectToDatabase();
      const [batches, courses] = await Promise.all([
        CourseBatchModel.find().sort({ updatedAt: -1 }).limit(100).lean(),
        CourseModel.find().select({ _id: 1, title: 1 }).lean(),
      ]);
      const courseMap = new Map(
        courses.map((c) => [c._id.toString(), c.title])
      );

      items = batches.map((row) => ({
        id: row._id.toString(),
        courseId: row.courseId.toString(),
        courseTitle: courseMap.get(row.courseId.toString()) ?? "Unknown Course",
        batchName: row.batchName,
        batchReference: row.batchReference,
        startDate: row.startDate ? row.startDate.toISOString() : null,
        endDate: row.endDate ? row.endDate.toISOString() : null,
        schedule: row.schedule,
        deliveryMode: row.deliveryMode,
        applicationsOpen: row.applicationsOpen,
        capacity: row.capacity,
        status: row.status,
        updatedAt: row.updatedAt.toISOString(),
      }));
    } catch {
      items = [];
    }
  }

  return (
    <AdminWorkspaceShell
      admin={admin}
      title="Batch & Intake Management"
      subtitle="Cohort Schedules, Enrolment Windows & Lifecycle Transitions"
    >
      <BatchListClient initialItems={items} dbConfigured={dbConfigured} />
    </AdminWorkspaceShell>
  );
}
