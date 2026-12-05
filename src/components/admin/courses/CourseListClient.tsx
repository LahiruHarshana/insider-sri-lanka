"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus, Search, Edit, Archive, Send, EyeOff } from "lucide-react";
import type { PublicationStatus } from "@/models/Course";
import { cn } from "@/lib/cn";

export interface AdminCourseListItem {
  id: string;
  title: string;
  slug: string;
  academicDivision: string;
  duration: string;
  feeLabel: string;
  publicationStatus: PublicationStatus;
  updatedAt: string;
}

interface CourseListClientProps {
  initialItems: AdminCourseListItem[];
  dbConfigured: boolean;
}

export function CourseListClient({
  initialItems,
  dbConfigured,
}: CourseListClientProps) {
  const [items, setItems] = useState<AdminCourseListItem[]>(initialItems);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<PublicationStatus | "ALL">(
    "ALL"
  );
  const [sortBy, setSortBy] = useState<"title" | "updatedAt">("updatedAt");
  const [page, setPage] = useState(1);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const pageSize = 8;

  const filtered = items
    .filter((item) => {
      if (statusFilter !== "ALL" && item.publicationStatus !== statusFilter) {
        return false;
      }
      if (search.trim().length > 0) {
        const q = search.trim().toLowerCase();
        return (
          item.title.toLowerCase().includes(q) ||
          item.academicDivision.toLowerCase().includes(q)
        );
      }
      return true;
    })
    .sort((a, b) => {
      if (sortBy === "title") return a.title.localeCompare(b.title);
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  async function runAction(
    id: string,
    action: "publish" | "unpublish" | "archive"
  ) {
    setBusyId(id);
    setError(null);
    try {
      const res = await fetch(`/api/admin/courses/${id}/${action}`, {
        method: "POST",
      });
      const json = (await res.json()) as {
        course?: { publicationStatus: PublicationStatus; updatedAt: string };
        error?: { message?: string };
      };
      if (!res.ok || !json.course) {
        setError(json.error?.message ?? `Failed to ${action} course.`);
        return;
      }
      setItems((prev) =>
        prev.map((item) =>
          item.id === id
            ? {
                ...item,
                publicationStatus: json.course!.publicationStatus,
                updatedAt: json.course!.updatedAt,
              }
            : item
        )
      );
    } catch {
      setError(`Network error while attempting to ${action} course.`);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-5">
      {!dbConfigured && (
        <div className="rounded-xl border border-[#d8b875]/60 bg-[#eee8f3] p-4 text-xs text-[#1d1230]">
          Database is not configured (<code className="font-mono">MONGODB_URI</code>{" "}
          missing). Showing an empty/offline state until MongoDB Atlas is
          connected.
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-red-300 bg-red-50 p-3.5 text-xs text-red-900">
          {error}
        </div>
      )}

      {/* Toolbar */}
      <div className="admin-filters flex flex-col gap-3 rounded-2xl border border-[#46266e]/15 bg-white p-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative w-full sm:w-56">
            <Search className="absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#5a4875]" />
            <input
              type="search"
              placeholder="Search courses..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="rounded-full border border-[#46266e]/20 bg-[#f7f3fa]/50 py-2 pr-4 pl-8 text-xs text-[#1d1230] focus:outline-none focus:ring-2 focus:ring-[#7145a0]"
            />
          </div>

          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as PublicationStatus | "ALL");
              setPage(1);
            }}
            className="rounded-full border border-[#46266e]/20 bg-white px-3.5 py-2 text-xs text-[#1d1230]"
          >
            <option value="ALL">All Statuses</option>
            <option value="PUBLISHED">Published</option>
            <option value="DRAFT">Draft</option>
            <option value="ARCHIVED">Archived</option>
          </select>

          <select
            aria-label="Sort courses"
            value={sortBy}
            onChange={(e) =>
              setSortBy(e.target.value as "title" | "updatedAt")
            }
            className="rounded-full border border-[#46266e]/20 bg-white px-3.5 py-2 text-xs text-[#1d1230]"
          >
            <option value="updatedAt">Recently Updated</option>
            <option value="title">Title (A–Z)</option>
          </select>
        </div>

        <Link
          href="/admin/courses/new"
          className="font-geist inline-flex items-center gap-1.5 rounded-full bg-[#46266e] px-4 py-2 text-xs font-medium text-[#f7f3fa] hover:bg-[#7145a0]"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Create Course</span>
        </Link>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-[#46266e]/15 bg-white">
        {paginated.length === 0 ? (
          <div className="p-10 text-center">
            <p className="font-geist text-base font-medium text-[#1d1230]">
              No courses found
            </p>
            <p className="mt-1 text-xs text-[#5a4875]">
              Create a new course or run <code className="font-mono">npm run db:seed</code> to
              import the approved courses.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="data-table-cards w-full text-left text-xs">
              <thead className="border-b border-[#46266e]/12 bg-[#eee8f3]/70 text-[10px] uppercase tracking-[0.16em] text-[#46266e]">
                <tr>
                  <th className="px-5 py-3.5">Course</th>
                  <th className="px-5 py-3.5">Duration</th>
                  <th className="px-5 py-3.5">Fee</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#46266e]/10">
                {paginated.map((course) => (
                  <tr key={course.id} className="hover:bg-[#f7f3fa]/50">
                    <td className="px-5 py-4" data-label="Course">
                      <p className="font-geist font-medium text-[#1d1230]">
                        {course.title}
                      </p>
                      <p className="text-[11px] text-[#5a4875]">
                        {course.academicDivision}
                      </p>
                    </td>
                    <td className="px-5 py-4 text-[#1d1230]" data-label="Duration">
                      {course.duration}
                    </td>
                    <td className="px-5 py-4 text-[#1d1230]" data-label="Fee">
                      {course.feeLabel}
                    </td>
                    <td className="px-5 py-4" data-label="Status">
                      <span
                        className={cn(
                          "rounded-full px-2.5 py-1 text-[10px] font-medium uppercase",
                          course.publicationStatus === "PUBLISHED"
                            ? "bg-emerald-100 text-emerald-900"
                            : course.publicationStatus === "DRAFT"
                              ? "bg-[#eee8f3] text-[#46266e]"
                              : "bg-gray-100 text-gray-700"
                        )}
                      >
                        {course.publicationStatus}
                      </span>
                    </td>
                    <td className="px-5 py-4" data-label="Actions">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          href={`/admin/courses/${course.id}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#46266e]/20 px-2.5 py-1 text-[11px] font-medium text-[#1d1230] hover:bg-[#eee8f3]"
                        >
                          <Edit className="h-3 w-3" />
                          <span>Edit</span>
                        </Link>
                        {course.publicationStatus !== "PUBLISHED" ? (
                          <button
                            type="button"
                            disabled={busyId === course.id}
                            onClick={() => runAction(course.id, "publish")}
                            className="inline-flex items-center gap-1 rounded-lg bg-[#46266e] px-2.5 py-1 text-[11px] font-medium text-[#f7f3fa] hover:bg-[#7145a0]"
                          >
                            <Send className="h-3 w-3" />
                            <span>Publish</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={busyId === course.id}
                            onClick={() => runAction(course.id, "unpublish")}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#46266e]/20 px-2.5 py-1 text-[11px] font-medium text-[#1d1230] hover:bg-[#eee8f3]"
                          >
                            <EyeOff className="h-3 w-3" />
                            <span>Unpublish</span>
                          </button>
                        )}
                        {course.publicationStatus !== "ARCHIVED" && (
                          <button
                            type="button"
                            disabled={busyId === course.id}
                            onClick={() => runAction(course.id, "archive")}
                            className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1 text-[11px] font-medium text-red-700 hover:bg-red-50"
                          >
                            <Archive className="h-3 w-3" />
                            <span>Archive</span>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-[#5a4875]">
          <span>
            Page {page} of {totalPages}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="rounded-full border border-[#46266e]/20 px-3 py-1 disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="rounded-full border border-[#46266e]/20 px-3 py-1 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
