import { NextResponse } from "next/server";
import { listPublicBatches } from "@/features/batches/repository";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const courseId = searchParams.get("courseId") ?? undefined;
  const batches = await listPublicBatches(courseId);

  return NextResponse.json({ batches });
}
