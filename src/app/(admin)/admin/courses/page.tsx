import type { Metadata } from "next";
import { requireSuperAdmin } from "@/lib/auth/session";
import { connectToDatabase, isDatabaseConfigured } from "@/lib/db/connection";
import { CourseModel } from "@/models/Course";
import { AdminWorkspaceShell } from "@/components/admin/AdminWorkspaceShell";
import {
  CourseListClient,
  type AdminCourseListItem,
} from "@/components/admin/courses/CourseListClient";

export const metadata: Metadata = {
  title: "Course Management | Insider Sri Lanka Admin",
  robots: { index: false, follow: false },
};

export default async function AdminCoursesPage() {
  const admin = await requireSuperAdmin();
  const dbConfigured = isDatabaseConfigured();
  let items: AdminCourseListItem[] = [];

  if (dbConfigured) {
    try {
      await connectToDatabase();
      const rows = await CourseModel.find()
        .sort({ displayOrder: 1, createdAt: 1 })
        .limit(100)
        .lean();
      items = rows.map((row) => ({
        id: row._id.toString(),
        title: row.title,
        slug: row.slug,
        academicDivision: row.academicDivision,
        duration: row.duration,
        feeLabel: row.feeLabel,
        publicationStatus: row.publicationStatus,
        updatedAt: row.updatedAt.toISOString(),
      }));
    } catch {
      items = [];
    }
  }

  return (
    <AdminWorkspaceShell
      admin={admin}
      title="Course Management"
      subtitle="Programmes, Fees, Schedules & Dynamic Curricula"
    >
      <CourseListClient initialItems={items} dbConfigured={dbConfigured} />
    </AdminWorkspaceShell>
  );
}
