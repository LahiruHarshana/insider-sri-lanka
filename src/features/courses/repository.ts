import { connectToDatabase, isDatabaseConfigured } from "@/lib/db/connection";
import { CourseModel } from "@/models/Course";

export async function listPublishedCourses(): Promise<
  Record<string, unknown>[]
> {
  if (!isDatabaseConfigured()) {
    return [];
  }
  try {
    await connectToDatabase();
    const docs = await CourseModel.find({
      publicationStatus: "PUBLISHED",
      publishedSnapshot: { $ne: null },
    })
      .sort({ displayOrder: 1, createdAt: 1 })
      .select("publishedSnapshot")
      .lean();

    return docs
      .map((d) => d.publishedSnapshot)
      .filter((s): s is Record<string, unknown> => Boolean(s));
  } catch {
    return [];
  }
}

export async function getPublishedCourseBySlug(
  slug: string
): Promise<Record<string, unknown> | null> {
  if (!isDatabaseConfigured()) {
    return null;
  }
  try {
    await connectToDatabase();
    const doc = await CourseModel.findOne({
      slug: slug.toLowerCase(),
      publicationStatus: "PUBLISHED",
      publishedSnapshot: { $ne: null },
    })
      .select("publishedSnapshot")
      .lean();
    return doc?.publishedSnapshot ?? null;
  } catch {
    return null;
  }
}
