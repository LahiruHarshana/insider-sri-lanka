import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireSuperAdmin } from "@/lib/auth/session";
import { connectToDatabase, isDatabaseConfigured } from "@/lib/db/connection";
import { FacultyModel } from "@/models/Faculty";
import { CourseModel } from "@/models/Course";
import { AdminWorkspaceShell } from "@/components/admin/AdminWorkspaceShell";
import {
  FacultyFormClient,
  type FacultyCourseOption,
  type FacultyFormInitialData,
} from "@/components/admin/faculty/FacultyFormClient";

export const metadata: Metadata = {
  title: "Edit Faculty | Insider Sri Lanka Admin",
  robots: { index: false, follow: false },
};

export default async function AdminEditFacultyPage({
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
  const [member, courses] = await Promise.all([
    FacultyModel.findById(id).lean(),
    CourseModel.find()
      .sort({ displayOrder: 1, title: 1 })
      .select({ _id: 1, title: 1 })
      .lean(),
  ]);

  if (!member) {
    notFound();
  }

  const courseOptions: FacultyCourseOption[] = courses.map((c) => ({
    id: c._id.toString(),
    title: c.title,
  }));

  const initialData: FacultyFormInitialData = {
    id: member._id.toString(),
    name: member.name,
    professionalTitle: member.professionalTitle ?? "",
    academicTitle: member.academicTitle,
    shortBio: member.shortBio ?? "",
    biography: member.biography ?? "",
    specialization: member.specialization,
    specializations: member.specializations ?? [],
    qualifications: member.qualifications ?? [],
    imageAssetId: member.imageAssetId ? member.imageAssetId.toString() : null,
    portraitUrl: member.portraitUrl ?? "",
    assignedCourses: (member.assignedCourses ?? []).map((cid) => cid.toString()),
    displayOrder: member.displayOrder,
    publicationStatus: member.publicationStatus,
    revision: member.revision,
  };

  return (
    <AdminWorkspaceShell
      admin={admin}
      title={`Edit Faculty • ${member.name}`}
      subtitle={member.academicTitle}
    >
      <FacultyFormClient
        mode="edit"
        courses={courseOptions}
        initialData={initialData}
      />
    </AdminWorkspaceShell>
  );
}
