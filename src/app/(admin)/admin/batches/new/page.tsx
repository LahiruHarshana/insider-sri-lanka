import type { Metadata } from "next";
import { requireSuperAdmin } from "@/lib/auth/session";
import { connectToDatabase, isDatabaseConfigured } from "@/lib/db/connection";
import { CourseModel } from "@/models/Course";
import { AdminWorkspaceShell } from "@/components/admin/AdminWorkspaceShell";
import {
  BatchFormClient,
  type CourseOption,
} from "@/components/admin/batches/BatchFormClient";

export const metadata: Metadata = {
  title: "New Batch | Insider Sri Lanka Admin",
  robots: { index: false, follow: false },
};

export default async function AdminNewBatchPage() {
  const admin = await requireSuperAdmin();
  let courses: CourseOption[] = [];

  if (isDatabaseConfigured()) {
    try {
      await connectToDatabase();
      const rows = await CourseModel.find()
        .sort({ displayOrder: 1, title: 1 })
        .select({ _id: 1, title: 1, publicationStatus: 1 })
        .lean();
      courses = rows.map((row) => ({
        id: row._id.toString(),
        title: row.title,
        publicationStatus: row.publicationStatus,
      }));
    } catch {
      courses = [];
    }
  }

  return (
    <AdminWorkspaceShell
      admin={admin}
      title="Create Batch"
      subtitle="Schedule a New Programme Cohort & Enrolment Window"
    >
      <BatchFormClient mode="create" courses={courses} />
    </AdminWorkspaceShell>
  );
}
