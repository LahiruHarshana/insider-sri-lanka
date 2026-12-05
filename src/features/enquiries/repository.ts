import { connectToDatabase } from "@/lib/db/connection";
import { EnquiryModel, type IEnquiry } from "@/models/Enquiry";

export async function listRecentEnquiries(
  limit: number = 25
): Promise<IEnquiry[]> {
  await connectToDatabase();
  return EnquiryModel.find().sort({ createdAt: -1 }).limit(limit).lean();
}
