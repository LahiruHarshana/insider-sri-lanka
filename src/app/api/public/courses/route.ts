import { NextResponse } from "next/server";
import { listPublishedCourses } from "@/features/courses/repository";
import { coursesPageContent } from "@/content/courses";

export async function GET() {
  const dbCourses = await listPublishedCourses();
  const courses =
    dbCourses.length > 0 ? dbCourses : coursesPageContent.programs;

  return NextResponse.json({
    courses,
    source: dbCourses.length > 0 ? "database" : "seed",
  });
}
