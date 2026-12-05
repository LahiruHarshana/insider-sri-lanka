import type { Metadata } from "next";
import { requireSuperAdmin } from "@/lib/auth/session";
import { connectToDatabase, isDatabaseConfigured } from "@/lib/db/connection";
import { FacultyModel } from "@/models/Faculty";
import { MediaAssetModel } from "@/models/MediaAsset";
import { AdminWorkspaceShell } from "@/components/admin/AdminWorkspaceShell";
import {
  CourseFormClient,
  type CourseFormInitial,
} from "@/components/admin/courses/CourseFormClient";

export const metadata: Metadata = {
  title: "Create Course | Insider Sri Lanka Admin",
  robots: { index: false, follow: false },
};

export default async function AdminNewCoursePage() {
  const admin = await requireSuperAdmin();
  let facultyOptions: { id: string; label: string }[] = [];
  let mediaOptions: { id: string; label: string }[] = [];

  if (isDatabaseConfigured()) {
    try {
      await connectToDatabase();
      const [facRows, mediaRows] = await Promise.all([
        FacultyModel.find().sort({ displayOrder: 1 }).select("name").lean(),
        MediaAssetModel.find().sort({ createdAt: -1 }).select("altText publicId").lean(),
      ]);
      facultyOptions = facRows.map((f) => ({
        id: f._id.toString(),
        label: f.name,
      }));
      mediaOptions = mediaRows.map((m) => ({
        id: m._id.toString(),
        label: `${m.altText} (${m.publicId})`,
      }));
    } catch {
      // Fallback to empty options
    }
  }

  const initial: CourseFormInitial = {
    title: "",
    slug: "",
    shortDescription: "",
    description: "",
    academicDivision: "",
    durationValue: null,
    durationUnit: "Weeks",
    duration: "",
    lectureHours: "",
    deliveryMode: "",
    targetAudience: "",
    scheduleDays: "",
    sessionStartTime: "",
    sessionEndTime: "",
    timezone: "Asia/Colombo",
    schedule: "",
    feeDisplayMode: "NOT_CONFIRMED",
    feeAmount: null,
    feeDescription: "",
    curriculumType: "MODULES",
    modules: [],
    levels: [],
    facultyRefs: [],
    imageAssetId: null,
    imageUrl: "",
    featured: true,
    displayOrder: 0,
    seoTitle: "",
    seoDescription: "",
  };

  return (
    <AdminWorkspaceShell
      admin={admin}
      title="Create Course"
      subtitle="New Academic Programme"
    >
      <CourseFormClient
        initial={initial}
        facultyOptions={facultyOptions}
        mediaOptions={mediaOptions}
      />
    </AdminWorkspaceShell>
  );
}
