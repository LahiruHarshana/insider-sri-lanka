import { connectToDatabase, isDatabaseConfigured } from "@/lib/db/connection";
import { CourseModel } from "@/models/Course";

export interface PublicFormCourse {
  id: string;
  slug: string;
  title: string;
  duration: string;
  feeLabel: string;
  summary: string;
}

export async function listPublishedCoursesForPublicForms(): Promise<
  PublicFormCourse[]
> {
  if (!isDatabaseConfigured()) {
    return [];
  }
  try {
    await connectToDatabase();
    const rows = await CourseModel.find({ publicationStatus: "PUBLISHED" })
      .sort({ displayOrder: 1, createdAt: 1 })
      .select({
        _id: 1,
        slug: 1,
        title: 1,
        duration: 1,
        feeLabel: 1,
        publishedSnapshot: 1,
      })
      .lean();

    return rows.map((row) => {
      const snap = row.publishedSnapshot as Record<string, unknown> | null;
      return {
        id: row._id.toString(),
        slug: row.slug,
        title: row.title ?? String(snap?.title ?? ""),
        duration: row.duration ?? String(snap?.duration ?? ""),
        feeLabel: row.feeLabel ?? String(snap?.feeLabel ?? ""),
        summary: String(snap?.summary ?? ""),
      };
    });
  } catch {
    return [];
  }
}