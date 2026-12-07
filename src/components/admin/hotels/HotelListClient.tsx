"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus, Search, Edit, Send, Archive, Trash2 } from "lucide-react";
import type { PublicationStatus } from "@/models/Course";
import { cn } from "@/lib/cn";

export interface AdminHotelListItem {
  id: string;
  name: string;
  slug: string;
  city: string;
  propertyType: string;
  publicationStatus: PublicationStatus;
  displayOrder: number;
  updatedAt: string;
}

const STATUS_BADGE: Record<PublicationStatus, string> = {
  DRAFT: "border-white/15 bg-white/5 text-[#B8AED0]",
  PUBLISHED: "border-emerald-400/35 bg-emerald-500/15 text-emerald-200",
  ARCHIVED: "border-amber-400/35 bg-amber-500/15 text-amber-200",
};

export function HotelListClient({
  initialItems,
  dbConfigured,
}: {
  initialItems: AdminHotelListItem[];
  dbConfigured: boolean;
}) {
  const [items, setItems] = useState(initialItems);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<PublicationStatus | "ALL">(
    "ALL"
  );
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const filtered = items
    .filter((item) => {
      if (statusFilter !== "ALL" && item.publicationStatus !== statusFilter) {
        return false;
      }
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        return (
          item.name.toLowerCase().includes(q) ||
          item.city.toLowerCase().includes(q) ||
          item.slug.includes(q)
        );
      }
      return true;
    })
    .sort(
      (a, b) =>
        a.displayOrder - b.displayOrder || a.name.localeCompare(b.name)
    );

  async function runAction(
    id: string,
    action: "publish" | "archive" | "delete"
  ) {
    setBusyId(id);
    setError(null);
    try {
      const res = await fetch(
        action === "delete"
          ? `/api/admin/hotels/${id}`
          : `/api/admin/hotels/${id}/${action}`,
        { method: action === "delete" ? "DELETE" : "POST" }
      );
      const json = (await res.json()) as {
        hotel?: { publicationStatus: PublicationStatus; updatedAt: string };
        deleted?: boolean;
        error?: { message?: string };
      };
      if (!res.ok) {
        setError(json.error?.message ?? `Failed to ${action} hotel.`);
        return;
      }
      if (action === "delete") {
        setItems((prev) => prev.filter((item) => item.id !== id));
        return;
      }
      if (json.hotel) {
        setItems((prev) =>
          prev.map((item) =>
            item.id === id
              ? {
                  ...item,
                  publicationStatus: json.hotel!.publicationStatus,
                  updatedAt: json.hotel!.updatedAt,
                }
              : item
          )
        );
      }
    } catch {
      setError(`Network error while attempting to ${action} hotel.`);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      {!dbConfigured ? (
        <div className="rounded-2xl border border-amber-400/30 bg-amber-500/10 p-4 text-sm text-amber-100">
          MongoDB is not configured. Hotel records cannot be saved.
        </div>
      ) : null}
      {error ? (
        <div className="rounded-xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          {error}
        </div>
      ) : null}

      <div className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-[#1C1232]/85 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div className="relative min-w-0 w-full flex-1 sm:min-w-[220px]">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9E92BA]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search hotel name, city, or slug..."
              className="w-full rounded-xl border border-white/10 bg-[#140D24] py-2 pl-9 pr-3 text-sm text-white"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as PublicationStatus | "ALL")
            }
            className="rounded-xl border border-white/10 bg-[#140D24] px-3 py-2 text-sm text-white"
          >
            <option value="ALL">All statuses</option>
            <option value="DRAFT">Draft</option>
            <option value="PUBLISHED">Published</option>
            <option value="ARCHIVED">Archived</option>
          </select>
        </div>
        <Link
          href="/admin/hotels/new"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#D8C39E] px-4 py-2 text-sm font-medium text-[#140D24]"
        >
          <Plus className="h-4 w-4" />
          Add Hotel
        </Link>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-white/10">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-white/5 text-xs uppercase tracking-wide text-[#B8AED0]">
            <tr>
              <th className="px-4 py-3">Hotel</th>
              <th className="px-4 py-3">City</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {filtered.map((item) => (
              <tr key={item.id} className="text-[#E9E1FA]">
                <td className="px-4 py-3">
                  <p className="font-medium">{item.name}</p>
                  <p className="text-xs text-[#9E92BA]">
                    {item.propertyType} · /{item.slug}
                  </p>
                </td>
                <td className="px-4 py-3">{item.city}</td>
                <td className="px-4 py-3">
                  <span
                    className={cn(
                      "inline-flex rounded-full border px-2.5 py-0.5 text-[10px] uppercase tracking-wide",
                      STATUS_BADGE[item.publicationStatus]
                    )}
                  >
                    {item.publicationStatus}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-2">
                    <Link
                      href={`/admin/hotels/${item.id}`}
                      className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-2.5 py-1 text-xs"
                    >
                      <Edit className="h-3 w-3" />
                      Edit
                    </Link>
                    {item.publicationStatus !== "PUBLISHED" ? (
                      <button
                        type="button"
                        disabled={busyId === item.id}
                        onClick={() => runAction(item.id, "publish")}
                        className="inline-flex items-center gap-1 rounded-lg border border-emerald-400/30 px-2.5 py-1 text-xs text-emerald-200"
                      >
                        <Send className="h-3 w-3" />
                        Publish
                      </button>
                    ) : null}
                    {item.publicationStatus !== "ARCHIVED" ? (
                      <button
                        type="button"
                        disabled={busyId === item.id}
                        onClick={() => runAction(item.id, "archive")}
                        className="inline-flex items-center gap-1 rounded-lg border border-amber-400/30 px-2.5 py-1 text-xs text-amber-200"
                      >
                        <Archive className="h-3 w-3" />
                        Archive
                      </button>
                    ) : null}
                    {item.publicationStatus === "DRAFT" ? (
                      <button
                        type="button"
                        disabled={busyId === item.id}
                        onClick={() => runAction(item.id, "delete")}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-400/30 px-2.5 py-1 text-xs text-rose-200"
                      >
                        <Trash2 className="h-3 w-3" />
                        Delete
                      </button>
                    ) : null}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 ? (
          <p className="p-6 text-sm text-[#B8AED0]">No hotels match your filters.</p>
        ) : null}
      </div>
    </div>
  );
}