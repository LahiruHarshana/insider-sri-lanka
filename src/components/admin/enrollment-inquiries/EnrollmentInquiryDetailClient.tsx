"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { formatColomboDateTime } from "@/lib/admissions/references";

export interface EnrollmentInquiryDetailData {
  id: string;
  referenceCode: string;
  fullName: string;
  age: number;
  employment: string;
  courseTitle: string;
  notes: string;
  paymentSlipUrl: string;
  createdAt: string;
}

export function EnrollmentInquiryDetailClient({
  data,
}: {
  data: EnrollmentInquiryDetailData;
}) {
  return (
    <div className="space-y-6">
      <Link
        href="/admin/enrollment-inquiries"
        className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to enrollment inquiries
      </Link>

      <div className="rounded-xl border border-white/10 bg-white/[0.03] p-6">
        <p className="text-xs uppercase tracking-wide text-gold-champagne">
          {data.referenceCode}
        </p>
        <h2 className="mt-1 text-2xl font-semibold text-white">{data.fullName}</h2>
        <p className="mt-1 text-sm text-slate-400">
          Submitted {formatColomboDateTime(data.createdAt)}
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <DetailField label="Age" value={String(data.age)} />
        <DetailField label="Employment" value={data.employment} />
        <DetailField label="Course" value={data.courseTitle} className="md:col-span-2" />
        <DetailField
          label="Notes"
          value={data.notes.trim() || "—"}
          className="md:col-span-2"
        />
      </div>

      <div className="rounded-xl border border-white/10 bg-white/[0.03] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-sm font-medium text-white">Payment slip</h3>
          <a
            href={data.paymentSlipUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs text-gold-champagne hover:underline"
          >
            Open original
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
        <div className="relative mt-4 aspect-[4/3] max-w-lg overflow-hidden rounded-lg border border-white/10 bg-black/40">
          <Image
            src={data.paymentSlipUrl}
            alt={`Payment slip for ${data.fullName}`}
            fill
            className="object-contain"
            sizes="(min-width: 768px) 512px, 100vw"
          />
        </div>
      </div>
    </div>
  );
}

function DetailField({
  label,
  value,
  className = "",
}: {
  label: string;
  value: string;
  className?: string;
}) {
  return (
    <div
      className={`rounded-xl border border-white/10 bg-white/[0.03] p-4 ${className}`}
    >
      <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-slate-400">
        {label}
      </p>
      <p className="mt-2 text-sm text-white">{value}</p>
    </div>
  );
}