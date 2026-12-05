"use client";

import { useState } from "react";
import Link from "next/link";
import { Search, Eye, MessageCircle, AlertCircle } from "lucide-react";
import {
  ENQUIRY_STATUSES,
  type EnquiryStatus,
} from "@/lib/admissions/constants";
import {
  buildAdminEnquiryReplyMessage,
  manualWhatsAppProvider,
} from "@/lib/admissions/whatsapp";
import { formatColomboDateTime } from "@/lib/admissions/references";
import { cn } from "@/lib/cn";

export interface AdminEnquiryListItem {
  id: string;
  enquiryReference: string;
  fullName: string;
  whatsappNumber: string;
  cityDistrict: string;
  inquiryLabel: string;
  courseTitle: string | null;
  status: EnquiryStatus;
  nextFollowUpAt: string | null;
  createdAt: string;
}

const STATUS_BADGE: Record<EnquiryStatus, string> = {
  NEW: "border-purple-400/35 bg-purple-500/15 text-purple-200",
  CONTACTED: "border-sky-400/35 bg-sky-500/15 text-sky-200",
  IN_PROGRESS: "border-amber-400/35 bg-amber-500/15 text-amber-200",
  RESOLVED: "border-emerald-400/35 bg-emerald-500/15 text-emerald-200",
  CLOSED: "border-white/15 bg-white/5 text-[#B8AED0]",
  ARCHIVED: "border-white/10 bg-white/[0.03] text-[#8E82AB]",
};

export function EnquiryListClient({
  initialItems,
  dbConfigured,
}: {
  initialItems: AdminEnquiryListItem[];
  dbConfigured: boolean;
}) {
  const [items] = useState<AdminEnquiryListItem[]>(initialItems);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<EnquiryStatus | "ALL">(
    "ALL"
  );
  const [overdueOnly, setOverdueOnly] = useState(false);
  const [page, setPage] = useState(1);

  const pageSize = 12;
  const [nowMs] = useState(() => Date.now());

  const filtered = items.filter((item) => {
    if (statusFilter !== "ALL" && item.status !== statusFilter) return false;
    const isOverdue =
      item.nextFollowUpAt !== null &&
      new Date(item.nextFollowUpAt).getTime() < nowMs &&
      !["RESOLVED", "CLOSED", "ARCHIVED"].includes(item.status);
    if (overdueOnly && !isOverdue) return false;
    if (search.trim().length > 0) {
      const q = search.trim().toLowerCase();
      return (
        item.enquiryReference.toLowerCase().includes(q) ||
        item.fullName.toLowerCase().includes(q) ||
        item.whatsappNumber.toLowerCase().includes(q) ||
        item.inquiryLabel.toLowerCase().includes(q) ||
        item.cityDistrict.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="space-y-6">
      {!dbConfigured ? (
        <div className="rounded-2xl border border-amber-400/30 bg-amber-500/10 p-4 text-sm text-amber-100">
          MongoDB is not configured (`MONGODB_URI` is unset). Enquiry CRM
          records require an active database connection.
        </div>
      ) : null}

      <div className="admin-filters flex flex-col gap-3 rounded-2xl border border-white/10 bg-[#1C1232]/90 p-4 sm:flex-row sm:items-center sm:p-5">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9E92BA]" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search reference, name, WhatsApp, or inquiry type..."
            className="w-full rounded-xl border border-white/10 bg-[#140D24] py-2 pl-9 pr-3 text-sm text-white placeholder-[#7F739D] focus:border-[#D8C39E]/60 focus:outline-none"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value as EnquiryStatus | "ALL");
            setPage(1);
          }}
          className="rounded-xl border border-white/10 bg-[#140D24] px-3 py-2 text-sm text-white focus:border-[#D8C39E]/60 focus:outline-none"
        >
          <option value="ALL">All Statuses</option>
          {ENQUIRY_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s.replace("_", " ")}
            </option>
          ))}
        </select>

        <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/10 bg-[#140D24] px-3.5 py-2 text-xs text-[#E4DCF7]">
          <input
            type="checkbox"
            checked={overdueOnly}
            onChange={(e) => {
              setOverdueOnly(e.target.checked);
              setPage(1);
            }}
            className="h-4 w-4 rounded border-white/20"
          />
          <span>Overdue Follow-ups Only</span>
        </label>
      </div>

      <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#1C1232]/90">
        {paginated.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#9E92BA]">
            No enquiries match your filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="data-table-cards w-full text-left text-sm">
              <thead className="border-b border-white/10 bg-[#140D24]/60 text-xs uppercase tracking-wider text-[#9E92BA]">
                <tr>
                  <th className="px-5 py-3.5">Reference &amp; Contact</th>
                  <th className="px-5 py-3.5">Inquiry Type</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Follow-up (SLST)</th>
                  <th className="px-5 py-3.5">Received</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {paginated.map((item) => {
                  const isOverdue =
                    item.nextFollowUpAt !== null &&
                    new Date(item.nextFollowUpAt).getTime() < nowMs &&
                    !["RESOLVED", "CLOSED", "ARCHIVED"].includes(item.status);
                  const waUrl = manualWhatsAppProvider.prepareMessage(
                    item.whatsappNumber,
                    buildAdminEnquiryReplyMessage({
                      enquiryReference: item.enquiryReference,
                      fullName: item.fullName,
                      inquiryLabel: item.inquiryLabel,
                      courseTitle: item.courseTitle,
                    })
                  ).url;

                  return (
                    <tr key={item.id} className="hover:bg-white/[0.02]">
                      <td className="px-5 py-4" data-label="Contact">
                        <div className="font-mono text-xs font-semibold text-[#D8C39E]">
                          {item.enquiryReference}
                        </div>
                        <div className="mt-0.5 font-medium text-white">
                          {item.fullName}
                        </div>
                        <div className="text-xs text-[#9E92BA]">
                          {item.whatsappNumber} · {item.cityDistrict}
                        </div>
                      </td>
                      <td className="px-5 py-4" data-label="Inquiry">
                        <div className="text-[#E4DCF7]">{item.inquiryLabel}</div>
                        {item.courseTitle ? (
                          <div className="mt-0.5 text-xs text-[#9E92BA]">
                            {item.courseTitle}
                          </div>
                        ) : null}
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
                      <td className="px-5 py-4 text-xs" data-label="Follow-up">
                        {item.nextFollowUpAt ? (
                          <div
                            className={cn(
                              "inline-flex items-center gap-1.5",
                              isOverdue ? "text-rose-300 font-medium" : "text-[#B8AED0]"
                            )}
                          >
                            {isOverdue ? (
                              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                            ) : null}
                            <span>
                              {formatColomboDateTime(item.nextFollowUpAt)}
                            </span>
                          </div>
                        ) : (
                          <span className="text-[#7F739D]">None scheduled</span>
                        )}
                      </td>
                      <td className="px-5 py-4 text-xs text-[#B8AED0]" data-label="Received">
                        {formatColomboDateTime(item.createdAt)}
                      </td>
                      <td className="px-5 py-4 text-right" data-label="Actions">
                        <div className="inline-flex items-center gap-2">
                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-lg border border-emerald-400/30 bg-emerald-500/10 px-2.5 py-1.5 text-xs text-emerald-200 hover:bg-emerald-500/20"
                          >
                            <MessageCircle className="h-3.5 w-3.5" />
                            WhatsApp
                          </a>
                          <Link
                            href={`/admin/enquiries/${item.id}`}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#D8C39E]/30 bg-[#D8C39E]/10 px-3 py-1.5 text-xs font-medium text-[#D8C39E] hover:bg-[#D8C39E]/20"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            Manage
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
