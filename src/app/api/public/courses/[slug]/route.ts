import { NextResponse } from "next/server";
import { getPublishedCourseBySlug } from "@/features/courses/repository";
import { coursesPageContent } from "@/content/courses";

interface RouteContext {
  params: Promise<{ slug: string }>;
}

export async function GET(_req: Request, context: RouteContext) {
  const { slug } = await context.params;
  const dbCourse = await getPublishedCourseBySlug(slug);
  if (dbCourse) {
    return NextResponse.json({ course: dbCourse, source: "database" });
  }

  const seedMatch = coursesPageContent.programs.find((p) => p.slug === slug);
  if (!seedMatch) {
    return NextResponse.json(
      { error: { code: "NOT_FOUND", message: "Course not found." } },
      { status: 404 }
    );
  }

  return NextResponse.json({ course: seedMatch, source: "seed" });
}
