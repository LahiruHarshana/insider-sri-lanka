"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus, Search, Edit, Send, Archive } from "lucide-react";
import type { PublicationStatus } from "@/models/Course";
import { cn } from "@/lib/cn";

export interface AdminFacultyListItem {
  id: string;
  name: string;
  academicTitle: string;
  professionalTitle: string;
  specialization: string;
  portraitUrl: string;
  displayOrder: number;
  publicationStatus: PublicationStatus;
  assignedCourseTitles: string[];
  updatedAt: string;
}

interface FacultyListClientProps {
  initialItems: AdminFacultyListItem[];
  dbConfigured: boolean;
}

const STATUS_BADGE: Record<PublicationStatus, string> = {
  DRAFT: "border-white/15 bg-white/5 text-[#B8AED0]",
  PUBLISHED: "border-emerald-400/35 bg-emerald-500/15 text-emerald-200",
  ARCHIVED: "border-amber-400/35 bg-amber-500/15 text-amber-200",
};

export function FacultyListClient({
  initialItems,
  dbConfigured,
}: FacultyListClientProps) {
  const [items, setItems] = useState<AdminFacultyListItem[]>(initialItems);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<PublicationStatus | "ALL">("ALL");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const filtered = items
    .filter((item) => {
      if (statusFilter !== "ALL" && item.publicationStatus !== statusFilter) return false;
      if (search.trim().length > 0) {
        const q = search.trim().toLowerCase();
        return (
          item.name.toLowerCase().includes(q) ||
          item.academicTitle.toLowerCase().includes(q) ||
          item.specialization.toLowerCase().includes(q)
        );
      }
      return true;
    })
    .sort((a, b) => a.displayOrder - b.displayOrder || a.name.localeCompare(b.name));

  async function runAction(id: string, action: "publish" | "archive") {
    setBusyId(id);
    setError(null);
    try {
      const res = await fetch(`/api/admin/faculty/${id}/${action}`, {
        method: "POST",
      });
      const json = (await res.json()) as {
        faculty?: { publicationStatus: PublicationStatus; updatedAt: string };
        error?: { message?: string };
      };
      if (!res.ok || !json.faculty) {
        setError(json.error?.message ?? `Failed to ${action} faculty profile.`);
        return;
      }
      setItems((prev) =>
        prev.map((item) =>
          item.id === id
            ? {
                ...item,
                publicationStatus: json.faculty!.publicationStatus,
                updatedAt: json.faculty!.updatedAt,
              }
            : item
        )
      );
    } catch {
      setError(`Network error while attempting to ${action} faculty profile.`);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      {!dbConfigured ? (
        <div className="rounded-2xl border border-amber-400/30 bg-amber-500/10 p-4 text-sm text-amber-100">
          MongoDB is not configured (`MONGODB_URI` is unset). Public pages fall
          back to verified static faculty profiles.
        </div>
      ) : null}

      {error ? (
        <div className="rounded-xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          {error}
        </div>
      ) : null}

      <div className="admin-filters flex flex-col gap-4 rounded-2xl border border-white/10 bg-[#1C1232]/85 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div className="relative min-w-0 w-full flex-1 sm:min-w-[220px]">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9E92BA]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search faculty name, role, or specialization..."
              className="w-full rounded-xl border border-white/10 bg-[#140D24] py-2 pl-9 pr-3 text-sm text-white placeholder-[#7F739D] focus:border-[#D8C39E]/60 focus:outline-none"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as PublicationStatus | "ALL")}
            className="rounded-xl border border-white/10 bg-[#140D24] px-3 py-2 text-sm text-white focus:border-[#D8C39E]/60 focus:outline-none"
          >
            <option value="ALL">All Statuses</option>
            <option value="DRAFT">Draft</option>
            <option value="PUBLISHED">Published</option>
            <option value="ARCHIVED">Archived</option>
          </select>
        </div>

        <Link
          href="/admin/faculty/new"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#D8C39E] to-[#BFA376] px-4 py-2.5 text-sm font-medium text-[#140D24] transition hover:brightness-105"
        >
          <Plus className="h-4 w-4" />
          Add Faculty Member
        </Link>
      </div>

      <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#1C1232]/85">
        {filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#9E92BA]">
            No faculty members match your filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="data-table-cards w-full text-left text-sm">
              <thead className="border-b border-white/10 bg-[#140D24]/60 text-xs uppercase tracking-wider text-[#9E92BA]">
                <tr>
                  <th className="px-5 py-3.5">Faculty Member</th>
                  <th className="px-5 py-3.5">Specialization</th>
                  <th className="px-5 py-3.5">Assigned Courses</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-white/[0.02]">
                    <td className="px-5 py-4" data-label="Faculty">
                      <div className="font-medium text-white">{item.name}</div>
                      <div className="mt-0.5 text-xs text-[#D8C39E]">
                        {item.academicTitle}
                      </div>
                      {item.professionalTitle ? (
                        <div className="text-xs text-[#9E92BA]">
                          {item.professionalTitle}
                        </div>
                      ) : null}
                    </td>
                    <td className="px-5 py-4 text-[#D2C9E8]" data-label="Specialization">
                      {item.specialization}
                    </td>
                    <td className="px-5 py-4 text-xs text-[#B8AED0]" data-label="Courses">
                      {item.assignedCourseTitles.length > 0
                        ? item.assignedCourseTitles.join(", ")
                        : "Unassigned"}
                    </td>
                    <td className="px-5 py-4" data-label="Status">
                      <span
                        className={cn(
                          "inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium",
                          STATUS_BADGE[item.publicationStatus]
                        )}
                      >
                        {item.publicationStatus}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right" data-label="Actions">
                      <div className="inline-flex items-center justify-end gap-2">
                        {item.publicationStatus !== "PUBLISHED" ? (
                          <button
                            type="button"
                            disabled={busyId === item.id}
                            onClick={() => runAction(item.id, "publish")}
                            className="inline-flex items-center gap-1 rounded-lg border border-emerald-400/30 bg-emerald-500/10 px-2.5 py-1.5 text-xs text-emerald-200 transition hover:bg-emerald-500/20 disabled:opacity-50"
                          >
                            <Send className="h-3.5 w-3.5" />
                            Publish
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={busyId === item.id}
                            onClick={() => runAction(item.id, "archive")}
                            className="inline-flex items-center gap-1 rounded-lg border border-amber-400/30 bg-amber-500/10 px-2.5 py-1.5 text-xs text-amber-200 transition hover:bg-amber-500/20 disabled:opacity-50"
                          >
                            <Archive className="h-3.5 w-3.5" />
                            Archive
                          </button>
                        )}
                        <Link
                          href={`/admin/faculty/${item.id}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#D8C39E]/30 bg-[#D8C39E]/10 px-3 py-1.5 text-xs font-medium text-[#D8C39E] transition hover:bg-[#D8C39E]/20"
                        >
                          <Edit className="h-3.5 w-3.5" />
                          Edit
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
