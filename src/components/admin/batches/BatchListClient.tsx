"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus, Search, Edit, ArrowRight } from "lucide-react";
import {
  BATCH_ALLOWED_TRANSITIONS,
  BATCH_STATUSES,
  type BatchStatus,
} from "@/lib/academic/constants";
import { cn } from "@/lib/cn";

export interface AdminBatchListItem {
  id: string;
  courseId: string;
  courseTitle: string;
  batchName: string;
  batchReference: string;
  startDate: string | null;
  endDate: string | null;
  schedule: string;
  deliveryMode: string;
  applicationsOpen: boolean;
  capacity: number | null;
  status: BatchStatus;
  updatedAt: string;
}

interface BatchListClientProps {
  initialItems: AdminBatchListItem[];
  dbConfigured: boolean;
}

const STATUS_BADGE_CLASS: Record<BatchStatus, string> = {
  DRAFT: "border-white/15 bg-white/5 text-[#B8AED0]",
  UPCOMING: "border-purple-400/30 bg-purple-500/15 text-purple-200",
  OPEN: "border-emerald-400/35 bg-emerald-500/15 text-emerald-200",
  CLOSED: "border-amber-400/35 bg-amber-500/15 text-amber-200",
  IN_PROGRESS: "border-sky-400/35 bg-sky-500/15 text-sky-200",
  COMPLETED: "border-[#D8C39E]/35 bg-[#D8C39E]/15 text-[#D8C39E]",
  CANCELLED: "border-rose-400/35 bg-rose-500/15 text-rose-200",
};

export function BatchListClient({
  initialItems,
  dbConfigured,
}: BatchListClientProps) {
  const [items, setItems] = useState<AdminBatchListItem[]>(initialItems);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<BatchStatus | "ALL">("ALL");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  const pageSize = 8;

  const filtered = items
    .filter((item) => {
      if (statusFilter !== "ALL" && item.status !== statusFilter) return false;
      if (search.trim().length > 0) {
        const q = search.trim().toLowerCase();
        return (
          item.batchName.toLowerCase().includes(q) ||
          item.batchReference.toLowerCase().includes(q) ||
          item.courseTitle.toLowerCase().includes(q)
        );
      }
      return true;
    })
    .sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  async function handleTransition(id: string, nextStatus: BatchStatus) {
    setBusyId(id);
    setError(null);
    try {
      const res = await fetch(`/api/admin/batches/${id}/transition`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nextStatus,
          applicationsOpen: nextStatus === "OPEN",
        }),
      });
      const json = (await res.json()) as {
        batch?: {
          status: BatchStatus;
          applicationsOpen: boolean;
          updatedAt: string;
        };
        error?: { message?: string };
      };
      if (!res.ok || !json.batch) {
        setError(json.error?.message ?? "Failed to transition batch status.");
        return;
      }
      setItems((prev) =>
        prev.map((item) =>
          item.id === id
            ? {
                ...item,
                status: json.batch!.status,
                applicationsOpen: json.batch!.applicationsOpen,
                updatedAt: json.batch!.updatedAt,
              }
            : item
        )
      );
    } catch {
      setError("Network error while updating batch status.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      {!dbConfigured ? (
        <div className="rounded-2xl border border-amber-400/30 bg-amber-500/10 p-4 text-sm text-amber-100">
          MongoDB is not configured (`MONGODB_URI` is unset). Batch records
          require an active database connection.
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
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search batch, reference, or course..."
              className="w-full rounded-xl border border-white/10 bg-[#140D24] py-2 pl-9 pr-3 text-sm text-white placeholder-[#7F739D] focus:border-[#D8C39E]/60 focus:outline-none"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as BatchStatus | "ALL");
              setPage(1);
            }}
            className="rounded-xl border border-white/10 bg-[#140D24] px-3 py-2 text-sm text-white focus:border-[#D8C39E]/60 focus:outline-none"
          >
            <option value="ALL">All Statuses</option>
            {BATCH_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s.replace("_", " ")}
              </option>
            ))}
          </select>
        </div>

        <Link
          href="/admin/batches/new"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#D8C39E] to-[#BFA376] px-4 py-2.5 text-sm font-medium text-[#140D24] transition hover:brightness-105"
        >
          <Plus className="h-4 w-4" />
          New Batch
        </Link>
      </div>

      <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#1C1232]/85">
        {paginated.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#9E92BA]">
            No batches match your current filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="data-table-cards w-full text-left text-sm">
              <thead className="border-b border-white/10 bg-[#140D24]/60 text-xs uppercase tracking-wider text-[#9E92BA]">
                <tr>
                  <th className="px-5 py-3.5">Batch</th>
                  <th className="px-5 py-3.5">Course</th>
                  <th className="px-5 py-3.5">Schedule &amp; Mode</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {paginated.map((item) => {
                  const allowedNext = BATCH_ALLOWED_TRANSITIONS[item.status];
                  return (
                    <tr key={item.id} className="hover:bg-white/[0.02]">
                      <td className="px-5 py-4" data-label="Batch">
                        <div className="font-medium text-white">
                          {item.batchName}
                        </div>
                        <div className="mt-0.5 font-mono text-xs text-[#D8C39E]">
                          {item.batchReference}
                        </div>
                      </td>
                      <td className="px-5 py-4 text-[#D2C9E8]" data-label="Course">
                        <div>{item.courseTitle}</div>
                        <div className="mt-0.5 text-xs text-[#9E92BA]">
                          {item.capacity
                            ? `Capacity: ${item.capacity}`
                            : "Capacity: Unbounded"}
                        </div>
                      </td>
                      <td className="px-5 py-4 text-[#B8AED0]" data-label="Schedule">
                        <div>{item.schedule}</div>
                        <div className="mt-0.5 text-xs text-[#9E92BA]">
                          {item.deliveryMode}
                          {item.startDate
                            ? ` • Starts ${item.startDate.slice(0, 10)}`
                            : ""}
                        </div>
                      </td>
                      <td className="px-5 py-4" data-label="Status">
                        <span
                          className={cn(
                            "inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium",
                            STATUS_BADGE_CLASS[item.status]
                          )}
                        >
                          {item.status.replace("_", " ")}
                        </span>
                        {item.applicationsOpen ? (
                          <div className="mt-1 text-[11px] text-emerald-300">
                            Applications Open
                          </div>
                        ) : null}
                      </td>
                      <td className="px-5 py-4 text-right" data-label="Actions">
                        <div className="inline-flex flex-wrap items-center justify-end gap-2">
                          {allowedNext.slice(0, 2).map((nextStatus) => (
                            <button
                              key={nextStatus}
                              type="button"
                              disabled={busyId === item.id}
                              onClick={() =>
                                handleTransition(item.id, nextStatus)
                              }
                              className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs text-[#E4DCF7] transition hover:border-[#D8C39E]/40 hover:text-white disabled:opacity-50"
                            >
                              <ArrowRight className="h-3 w-3" />
                              {nextStatus.replace("_", " ")}
                            </button>
                          ))}
                          <Link
                            href={`/admin/batches/${item.id}`}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#D8C39E]/30 bg-[#D8C39E]/10 px-3 py-1.5 text-xs font-medium text-[#D8C39E] transition hover:bg-[#D8C39E]/20"
                          >
                            <Edit className="h-3.5 w-3.5" />
                            Edit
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
            Page {page} of {totalPages}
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
