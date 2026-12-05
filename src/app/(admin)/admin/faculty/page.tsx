import type { Metadata } from "next";
import { requireSuperAdmin } from "@/lib/auth/session";
import { connectToDatabase, isDatabaseConfigured } from "@/lib/db/connection";
import { FacultyModel } from "@/models/Faculty";
import { CourseModel } from "@/models/Course";
import { AdminWorkspaceShell } from "@/components/admin/AdminWorkspaceShell";
import {
  FacultyListClient,
  type AdminFacultyListItem,
} from "@/components/admin/faculty/FacultyListClient";

export const metadata: Metadata = {
  title: "Faculty Management | Insider Sri Lanka Admin",
  robots: { index: false, follow: false },
};

export default async function AdminFacultyPage() {
  const admin = await requireSuperAdmin();
  const dbConfigured = isDatabaseConfigured();
  let items: AdminFacultyListItem[] = [];

  if (dbConfigured) {
    try {
      await connectToDatabase();
      const [faculty, courses] = await Promise.all([
        FacultyModel.find().sort({ displayOrder: 1, name: 1 }).limit(100).lean(),
        CourseModel.find().select({ _id: 1, title: 1 }).lean(),
      ]);
      const courseMap = new Map(
        courses.map((c) => [c._id.toString(), c.title])
      );

      items = faculty.map((row) => ({
        id: row._id.toString(),
        name: row.name,
        academicTitle: row.academicTitle,
        professionalTitle: row.professionalTitle ?? "",
        specialization: row.specialization,
        portraitUrl: row.portraitUrl ?? "",
        displayOrder: row.displayOrder,
        publicationStatus: row.publicationStatus,
        assignedCourseTitles: (row.assignedCourses ?? [])
          .map((cid) => courseMap.get(cid.toString()))
          .filter((title): title is string => Boolean(title)),
        updatedAt: row.updatedAt.toISOString(),
      }));
    } catch {
      items = [];
    }
  }

  return (
    <AdminWorkspaceShell
      admin={admin}
      title="Faculty Management"
      subtitle="Lecturers, Academic Profiles, Qualifications & Course Assignments"
    >
      <FacultyListClient initialItems={items} dbConfigured={dbConfigured} />
    </AdminWorkspaceShell>
  );
}
