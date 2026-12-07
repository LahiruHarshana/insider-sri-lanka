"use client";

import Link from "next/link";
import { ArrowUpRight, ExternalLink } from "lucide-react";
import { formatColomboDateTime } from "@/lib/admissions/references";

export interface AdminEnrollmentInquiryListItem {
  id: string;
  referenceCode: string;
  fullName: string;
  age: number;
  employment: string;
  courseTitle: string;
  paymentSlipUrl: string;
  createdAt: string;
}

export function EnrollmentInquiryListClient({
  initialItems,
  dbConfigured,
}: {
  initialItems: AdminEnrollmentInquiryListItem[];
  dbConfigured: boolean;
}) {
  if (!dbConfigured) {
    return (
      <p className="rounded-xl border border-amber-400/30 bg-amber-500/10 p-4 text-sm text-amber-100">
        Database is not configured.
      </p>
    );
  }

  if (initialItems.length === 0) {
    return (
      <p className="rounded-xl border border-white/10 bg-white/5 p-6 text-sm text-slate-300">
        No enrollment inquiries submitted yet.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-white/10">
      <table className="min-w-full text-left text-sm">
        <thead className="bg-white/5 text-xs uppercase tracking-wide text-slate-400">
          <tr>
            <th className="px-4 py-3">Reference</th>
            <th className="px-4 py-3">Name</th>
            <th className="px-4 py-3">Course</th>
            <th className="px-4 py-3">Submitted</th>
            <th className="px-4 py-3">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/10">
          {initialItems.map((item) => (
            <tr key={item.id} className="text-slate-200">
              <td className="px-4 py-3 font-mono text-xs">{item.referenceCode}</td>
              <td className="px-4 py-3">
                <p className="font-medium">{item.fullName}</p>
                <p className="text-xs text-slate-400">
                  Age {item.age} · {item.employment}
                </p>
              </td>
              <td className="px-4 py-3">{item.courseTitle}</td>
              <td className="px-4 py-3 text-xs text-slate-400">
                {formatColomboDateTime(item.createdAt)}
              </td>
              <td className="px-4 py-3">
                <div className="flex flex-wrap gap-2">
                  <Link
                    href={`/admin/enrollment-inquiries/${item.id}`}
                    className="inline-flex items-center gap-1 rounded-full border border-white/15 px-3 py-1 text-xs hover:bg-white/10"
                  >
                    View
                    <ArrowUpRight className="h-3 w-3" />
                  </Link>
                  <a
                    href={item.paymentSlipUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-full border border-gold/30 px-3 py-1 text-xs text-gold-champagne hover:bg-gold/10"
                  >
                    Slip
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}