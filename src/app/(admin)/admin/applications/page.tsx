import type { Metadata } from "next";
import { requireSuperAdmin } from "@/lib/auth/session";
import { connectToDatabase, isDatabaseConfigured } from "@/lib/db/connection";
import { ApplicationModel } from "@/models/Application";
import { CourseModel } from "@/models/Course";
import { CourseBatchModel } from "@/models/CourseBatch";
import { AdminWorkspaceShell } from "@/components/admin/AdminWorkspaceShell";
import {
  ApplicationListClient,
  type AdminApplicationListItem,
} from "@/components/admin/applications/ApplicationListClient";

export const metadata: Metadata = {
  title: "Student Applications | Insider Sri Lanka Admin",
  robots: { index: false, follow: false },
};

export default async function AdminApplicationsPage() {
  const admin = await requireSuperAdmin();
  const dbConfigured = isDatabaseConfigured();

  let items: AdminApplicationListItem[] = [];
  let courses: { id: string; title: string }[] = [];
  let batches: { id: string; label: string }[] = [];

  if (dbConfigured) {
    try {
      await connectToDatabase();
      const [appRows, courseRows, batchRows] = await Promise.all([
        ApplicationModel.find()
          .sort({ submittedAt: -1 })
          .limit(100)
          .populate("courseId", "title")
          .populate("batchId", "batchName batchReference")
          .lean(),
        CourseModel.find().sort({ title: 1 }).select({ _id: 1, title: 1 }).lean(),
        CourseBatchModel.find()
          .sort({ batchReference: 1 })
          .select({ _id: 1, batchName: 1, batchReference: 1 })
          .lean(),
      ]);

      courses = courseRows.map((c) => ({
        id: c._id.toString(),
        title: c.title,
      }));
      batches = batchRows.map((b) => ({
        id: b._id.toString(),
        label: `${b.batchName} (${b.batchReference})`,
      }));
      items = appRows.map((row) => {
        const courseDoc = row.courseId as unknown as {
          _id?: { toString(): string };
          title?: string;
        } | null;
        const batchDoc = row.batchId as unknown as {
          _id?: { toString(): string };
          batchName?: string;
          batchReference?: string;
        } | null;

        return {
          id: row._id.toString(),
          referenceCode: row.referenceCode,
          fullName: row.fullName,
          whatsappNumber: row.whatsappNumber,
          cityDistrict: row.cityDistrict,
          courseId: courseDoc?._id?.toString() ?? "",
          courseTitle: courseDoc?.title ?? "Unknown Course",
          batchId: batchDoc?._id?.toString() ?? null,
          batchLabel: batchDoc?.batchName
            ? `${batchDoc.batchName} (${batchDoc.batchReference ?? ""})`
            : null,
          status: row.status,
          submittedAt: (row.submittedAt ?? row.createdAt).toISOString(),
        };
      });
    } catch {
      items = [];
    }
  }

  return (
    <AdminWorkspaceShell
      admin={admin}
      title="Student Applications"
      subtitle="Manual Admissions Review, Batch Capacity & Approval Controls"
    >
      <ApplicationListClient
        initialItems={items}
        courses={courses}
        batches={batches}
        dbConfigured={dbConfigured}
      />
    </AdminWorkspaceShell>
  );
}
