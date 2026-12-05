import type { Metadata } from "next";
import { requireSuperAdmin } from "@/lib/auth/session";
import { connectToDatabase, isDatabaseConfigured } from "@/lib/db/connection";
import { CourseModel } from "@/models/Course";
import { AdminWorkspaceShell } from "@/components/admin/AdminWorkspaceShell";
import {
  FacultyFormClient,
  type FacultyCourseOption,
} from "@/components/admin/faculty/FacultyFormClient";

export const metadata: Metadata = {
  title: "Add Faculty | Insider Sri Lanka Admin",
  robots: { index: false, follow: false },
};

export default async function AdminNewFacultyPage() {
  const admin = await requireSuperAdmin();
  let courses: FacultyCourseOption[] = [];

  if (isDatabaseConfigured()) {
    try {
      await connectToDatabase();
      const rows = await CourseModel.find()
        .sort({ displayOrder: 1, title: 1 })
        .select({ _id: 1, title: 1 })
        .lean();
      courses = rows.map((row) => ({
        id: row._id.toString(),
        title: row.title,
      }));
    } catch {
      courses = [];
    }
  }

  return (
    <AdminWorkspaceShell
      admin={admin}
      title="Add Faculty Member"
      subtitle="Create a New Lecturer or Academic Mentor Profile"
    >
      <FacultyFormClient mode="create" courses={courses} />
    </AdminWorkspaceShell>
  );
}
