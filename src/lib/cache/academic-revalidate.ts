import { revalidatePath } from "next/cache";

/**
 * Targeted cache invalidation for public pages when academic records
 * (Courses, Batches, or Faculty) are published or unpublished.
 */
export function revalidateAcademicPublicPages(
  scope: "courses" | "faculty" | "batches"
) {
  try {
    if (scope === "courses") {
      revalidatePath("/");
      revalidatePath("/courses");
    } else if (scope === "faculty") {
      revalidatePath("/");
      revalidatePath("/about");
    } else if (scope === "batches") {
      revalidatePath("/courses");
    }
  } catch {
    // Safe no-op when invoked outside a Next.js request context (e.g. CLI/tests)
  }
}

export function revalidateHotelPublicPages() {
  try {
    revalidatePath("/");
    revalidatePath("/about");
  } catch {
    // Safe no-op outside request context
  }
}
