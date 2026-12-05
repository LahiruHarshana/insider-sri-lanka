import { NextResponse } from "next/server";
import { listPublishedFaculty } from "@/features/faculty/repository";
import { homePageContent } from "@/content/home";

export async function GET() {
  const dbFaculty = await listPublishedFaculty();
  const faculty =
    dbFaculty.length > 0 ? dbFaculty : homePageContent.faculty.members;

  return NextResponse.json({
    faculty,
    source: dbFaculty.length > 0 ? "database" : "seed",
  });
}
