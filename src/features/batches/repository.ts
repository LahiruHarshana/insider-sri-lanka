import mongoose from "mongoose";
import { connectToDatabase, isDatabaseConfigured } from "@/lib/db/connection";
import { CourseBatchModel } from "@/models/CourseBatch";

export async function listPublicBatches(courseId?: string) {
  if (!isDatabaseConfigured()) {
    return [];
  }
  try {
    await connectToDatabase();
    const filter: Record<string, unknown> = {
      status: { $in: ["UPCOMING", "OPEN", "IN_PROGRESS"] },
    };
    if (courseId && mongoose.isValidObjectId(courseId)) {
      filter.courseId = new mongoose.Types.ObjectId(courseId);
    }

    return CourseBatchModel.find(filter)
      .select("-internalNotes")
      .populate("courseId", "title slug")
      .sort({ startDate: 1 })
      .lean();
  } catch {
    return [];
  }
}
