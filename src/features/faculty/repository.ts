import { connectToDatabase, isDatabaseConfigured } from "@/lib/db/connection";
import { FacultyModel } from "@/models/Faculty";

export async function listPublishedFaculty(): Promise<
  Record<string, unknown>[]
> {
  if (!isDatabaseConfigured()) {
    return [];
  }
  try {
    await connectToDatabase();
    const docs = await FacultyModel.find({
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
