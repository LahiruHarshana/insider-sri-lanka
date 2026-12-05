import { connectToDatabase } from "@/lib/db/connection";
import { ApplicationModel, type IApplication } from "@/models/Application";

export async function listRecentApplications(
  limit: number = 25
): Promise<IApplication[]> {
  await connectToDatabase();
  return ApplicationModel.find().sort({ createdAt: -1 }).limit(limit).lean();
}
