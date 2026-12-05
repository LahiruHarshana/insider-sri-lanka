import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireSuperAdmin } from "@/lib/auth/session";
import { getAdminCourseById } from "@/features/courses/service";
import { connectToDatabase } from "@/lib/db/connection";
import { FacultyModel } from "@/models/Faculty";
import { MediaAssetModel } from "@/models/MediaAsset";
import { AdminWorkspaceShell } from "@/components/admin/AdminWorkspaceShell";
import {
  CourseFormClient,
  type CourseFormInitial,
} from "@/components/admin/courses/CourseFormClient";

export const metadata: Metadata = {
  title: "Edit Course | Insider Sri Lanka Admin",
  robots: { index: false, follow: false },
};

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function AdminEditCoursePage({ params }: PageProps) {
  const admin = await requireSuperAdmin();
  const { id } = await params;

  let course;
  try {
    course = await getAdminCourseById(id);
  } catch {
    notFound();
  }

  await connectToDatabase();
  const [facRows, mediaRows] = await Promise.all([
    FacultyModel.find().sort({ displayOrder: 1 }).select("name").lean(),
    MediaAssetModel.find()
      .sort({ createdAt: -1 })
      .select("altText publicId")
      .lean(),
  ]);

  const initial: CourseFormInitial = {
    id: course._id.toString(),
    revision: course.revision,
    publicationStatus: course.publicationStatus,
    title: course.title,
    slug: course.slug,
    shortDescription: course.shortDescription,
    description: course.description,
    academicDivision: course.academicDivision,
    durationValue: course.durationValue,
    durationUnit: course.durationUnit,
    duration: course.duration,
    lectureHours: course.lectureHours,
    deliveryMode: course.deliveryMode,
    targetAudience: course.targetAudience,
    scheduleDays: course.scheduleDays,
    sessionStartTime: course.sessionStartTime,
    sessionEndTime: course.sessionEndTime,
    timezone: course.timezone,
    schedule: course.schedule,
    feeDisplayMode: course.feeDisplayMode,
    feeAmount: course.feeAmount,
    feeDescription: course.feeDescription,
    curriculumType: course.curriculumType,
    modules: course.modules,
    levels: course.levels,
    facultyRefs: course.facultyRefs.map((fid) => fid.toString()),
    imageAssetId: course.imageAssetId ? course.imageAssetId.toString() : null,
    imageUrl: course.imageUrl,
    featured: course.featured,
    displayOrder: course.displayOrder,
    seoTitle: course.seo?.title ?? "",
    seoDescription: course.seo?.description ?? "",
  };

  return (
    <AdminWorkspaceShell
      admin={admin}
      title={`Edit: ${course.title}`}
      subtitle={`Slug: /courses#${course.slug}`}
    >
      <CourseFormClient
        initial={initial}
        facultyOptions={facRows.map((f) => ({
          id: f._id.toString(),
          label: f.name,
        }))}
        mediaOptions={mediaRows.map((m) => ({
          id: m._id.toString(),
          label: `${m.altText} (${m.publicId})`,
        }))}
      />
    </AdminWorkspaceShell>
  );
}
