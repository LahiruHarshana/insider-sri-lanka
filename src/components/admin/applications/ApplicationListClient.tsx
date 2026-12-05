"use client";

import { useState } from "react";
import Link from "next/link";
import { Search, Eye, MessageCircle } from "lucide-react";
import {
  APPLICATION_STATUSES,
  type ApplicationStatus,
} from "@/lib/admissions/constants";
import {
  buildAdminApplicationReplyMessage,
  manualWhatsAppProvider,
} from "@/lib/admissions/whatsapp";
import { formatColomboDateTime } from "@/lib/admissions/references";
import { cn } from "@/lib/cn";

export interface AdminApplicationListItem {
  id: string;
  referenceCode: string;
  fullName: string;
  whatsappNumber: string;
  cityDistrict: string;
  courseId: string;
  courseTitle: string;
  batchId: string | null;
  batchLabel: string | null;
  status: ApplicationStatus;
  submittedAt: string;
}

interface CourseFilterOption {
  id: string;
  title: string;
}

interface BatchFilterOption {
  id: string;
  label: string;
}

interface ApplicationListClientProps {
  initialItems: AdminApplicationListItem[];
  courses: CourseFilterOption[];
  batches: BatchFilterOption[];
  dbConfigured: boolean;
}

const STATUS_BADGE: Record<ApplicationStatus, string> = {
  NEW: "border-purple-400/35 bg-purple-500/15 text-purple-200",
  CONTACTED: "border-sky-400/35 bg-sky-500/15 text-sky-200",
  IN_REVIEW: "border-amber-400/35 bg-amber-500/15 text-amber-200",
  APPROVED: "border-emerald-400/35 bg-emerald-500/15 text-emerald-200",
  REJECTED: "border-rose-400/35 bg-rose-500/15 text-rose-200",
  CANCELLED: "border-white/15 bg-white/5 text-[#B8AED0]",
};

export function ApplicationListClient({
  initialItems,
  courses,
  batches,
  dbConfigured,
}: ApplicationListClientProps) {
  const [items] = useState<AdminApplicationListItem[]>(initialItems);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<ApplicationStatus | "ALL">(
    "ALL"
  );
  const [courseFilter, setCourseFilter] = useState("ALL");
  const [batchFilter, setBatchFilter] = useState("ALL");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");
  const [page, setPage] = useState(1);

  const pageSize = 12;

  const filtered = items
    .filter((item) => {
      if (statusFilter !== "ALL" && item.status !== statusFilter) return false;
      if (courseFilter !== "ALL" && item.courseId !== courseFilter) return false;
      if (batchFilter !== "ALL" && item.batchId !== batchFilter) return false;
      if (fromDate) {
        if (new Date(item.submittedAt) < new Date(fromDate)) return false;
      }
      if (toDate) {
        const end = new Date(toDate);
        end.setHours(23, 59, 59, 999);
        if (new Date(item.submittedAt) > end) return false;
      }
      if (search.trim().length > 0) {
        const q = search.trim().toLowerCase();
        return (
          item.referenceCode.toLowerCase().includes(q) ||
          item.fullName.toLowerCase().includes(q) ||
          item.whatsappNumber.toLowerCase().includes(q) ||
          item.cityDistrict.toLowerCase().includes(q) ||
          item.courseTitle.toLowerCase().includes(q)
        );
      }
      return true;
    })
    .sort((a, b) => {
      const diff =
        new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime();
      return sortOrder === "newest" ? diff : -diff;
    });

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="space-y-6">
      {!dbConfigured ? (
        <div className="rounded-2xl border border-amber-400/30 bg-amber-500/10 p-4 text-sm text-amber-100">
          MongoDB is not configured (`MONGODB_URI` is unset). Student
          applications require an active database connection.
        </div>
      ) : null}

      <div className="admin-filters grid gap-3 rounded-2xl border border-white/10 bg-[#1C1232]/90 p-4 sm:p-5 md:grid-cols-6">
        <div className="relative md:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9E92BA]" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search reference, name, phone, city..."
            className="w-full rounded-xl border border-white/10 bg-[#140D24] py-2 pl-9 pr-3 text-sm text-white placeholder-[#7F739D] focus:border-[#D8C39E]/60 focus:outline-none"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value as ApplicationStatus | "ALL");
            setPage(1);
          }}
          className="rounded-xl border border-white/10 bg-[#140D24] px-3 py-2 text-sm text-white focus:border-[#D8C39E]/60 focus:outline-none"
        >
          <option value="ALL">All Statuses</option>
          {APPLICATION_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s.replace("_", " ")}
            </option>
          ))}
        </select>

        <select
          value={courseFilter}
          onChange={(e) => {
            setCourseFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-xl border border-white/10 bg-[#140D24] px-3 py-2 text-sm text-white focus:border-[#D8C39E]/60 focus:outline-none"
        >
          <option value="ALL">All Courses</option>
          {courses.map((c) => (
            <option key={c.id} value={c.id}>
              {c.title}
            </option>
          ))}
        </select>

        <select
          value={batchFilter}
          onChange={(e) => {
            setBatchFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-xl border border-white/10 bg-[#140D24] px-3 py-2 text-sm text-white focus:border-[#D8C39E]/60 focus:outline-none"
        >
          <option value="ALL">All Batches</option>
          {batches.map((b) => (
            <option key={b.id} value={b.id}>
              {b.label}
            </option>
          ))}
        </select>

        <select
          value={sortOrder}
          onChange={(e) =>
            setSortOrder(e.target.value as "newest" | "oldest")
          }
          className="rounded-xl border border-white/10 bg-[#140D24] px-3 py-2 text-sm text-white focus:border-[#D8C39E]/60 focus:outline-none"
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
        </select>

        <div className="flex flex-wrap items-center gap-2 md:col-span-3">
          <span className="text-xs text-[#9E92BA]">Submitted from:</span>
          <input
            type="date"
            value={fromDate}
            onChange={(e) => {
              setFromDate(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-white/10 bg-[#140D24] px-2.5 py-1.5 text-xs text-white"
          />
          <span className="text-xs text-[#9E92BA]">to:</span>
          <input
            type="date"
            value={toDate}
            onChange={(e) => {
              setToDate(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-white/10 bg-[#140D24] px-2.5 py-1.5 text-xs text-white"
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#1C1232]/90">
        {paginated.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#9E92BA]">
            No student applications match the current filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="data-table-cards w-full text-left text-sm">
              <thead className="border-b border-white/10 bg-[#140D24]/60 text-xs uppercase tracking-wider text-[#9E92BA]">
                <tr>
                  <th className="px-5 py-3.5">Reference &amp; Applicant</th>
                  <th className="px-5 py-3.5">WhatsApp</th>
                  <th className="px-5 py-3.5">Programme &amp; Batch</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Submitted (SLST)</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {paginated.map((item) => {
                  const waUrl = manualWhatsAppProvider.prepareMessage(
                    item.whatsappNumber,
                    buildAdminApplicationReplyMessage({
                      referenceCode: item.referenceCode,
                      applicantName: item.fullName,
                      courseTitle: item.courseTitle,
                      batchLabel: item.batchLabel,
                      status: item.status,
                    })
                  ).url;

                  return (
                    <tr key={item.id} className="hover:bg-white/[0.02]">
                      <td className="px-5 py-4" data-label="Applicant">
                        <div className="font-mono text-xs font-semibold text-[#D8C39E]">
                          {item.referenceCode}
                        </div>
                        <div className="mt-0.5 font-medium text-white">
                          {item.fullName}
                        </div>
                        <div className="text-xs text-[#9E92BA]">
                          {item.cityDistrict}
                        </div>
                      </td>
                      <td className="px-5 py-4 font-mono text-xs text-[#D2C9E8]" data-label="WhatsApp">
                        {item.whatsappNumber}
                      </td>
                      <td className="px-5 py-4" data-label="Programme">
                        <div className="text-[#E4DCF7]">{item.courseTitle}</div>
                        <div className="mt-0.5 text-xs text-[#9E92BA]">
                          {item.batchLabel ?? "Course-level intake"}
                        </div>
                      </td>
                      <td className="px-5 py-4" data-label="Status">
                        <span
                          className={cn(
                            "inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium",
                            STATUS_BADGE[item.status]
                          )}
                        >
                          {item.status.replace("_", " ")}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-xs text-[#B8AED0]" data-label="Submitted">
                        {formatColomboDateTime(item.submittedAt)}
                      </td>
                      <td className="px-5 py-4 text-right" data-label="Actions">
                        <div className="inline-flex items-center gap-2">
                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Open WhatsApp conversation"
                            className="inline-flex items-center gap-1 rounded-lg border border-emerald-400/30 bg-emerald-500/10 px-2.5 py-1.5 text-xs text-emerald-200 hover:bg-emerald-500/20"
                          >
                            <MessageCircle className="h-3.5 w-3.5" />
                            WhatsApp
                          </a>
                          <Link
                            href={`/admin/applications/${item.id}`}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#D8C39E]/30 bg-[#D8C39E]/10 px-3 py-1.5 text-xs font-medium text-[#D8C39E] hover:bg-[#D8C39E]/20"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            Review
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {totalPages > 1 ? (
        <div className="flex items-center justify-between text-xs text-[#9E92BA]">
          <span>
            Page {page} of {totalPages} ({filtered.length} applications)
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-lg border border-white/10 px-3 py-1.5 disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="rounded-lg border border-white/10 px-3 py-1.5 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
