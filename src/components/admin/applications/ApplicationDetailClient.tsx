"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  MessageCircle,
  Save,
  XCircle,
  Clock,
} from "lucide-react";
import {
  APPLICATION_ALLOWED_TRANSITIONS,
  type ApplicationStatus,
} from "@/lib/admissions/constants";
import {
  buildAdminApplicationReplyMessage,
  manualWhatsAppProvider,
} from "@/lib/admissions/whatsapp";
import { formatColomboDateTime } from "@/lib/admissions/references";
import { cn } from "@/lib/cn";

export interface ApplicationDetailData {
  id: string;
  referenceCode: string;
  fullName: string;
  whatsappNumber: string;
  email: string;
  cityDistrict: string;
  courseTitle: string;
  courseFeeLabel: string;
  batchLabel: string | null;
  batchStatus: string | null;
  batchCapacity: number | null;
  batchApprovedCount: number;
  message: string;
  status: ApplicationStatus;
  internalNotes: string;
  submittedAt: string;
  reviewedAt: string | null;
  approvedAt: string | null;
  rejectedAt: string | null;
  reviewedByEmail: string | null;
  decisionReason: string;
  revision: number;
  statusHistory: {
    fromStatus: ApplicationStatus | null;
    toStatus: ApplicationStatus;
    changedByEmail: string;
    note: string;
    changedAt: string;
  }[];
}

export function ApplicationDetailClient({
  initialData,
}: {
  initialData: ApplicationDetailData;
}) {
  const router = useRouter();
  const [data, setData] = useState<ApplicationDetailData>(initialData);
  const [internalNoteInput, setInternalNoteInput] = useState("");
  const [decisionNote, setDecisionNote] = useState("");
  const [confirmTarget, setConfirmTarget] =
    useState<ApplicationStatus | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const allowedNext = APPLICATION_ALLOWED_TRANSITIONS[data.status];
  const isTerminal = allowedNext.length === 0;

  const whatsappUrl = manualWhatsAppProvider.prepareMessage(
    data.whatsappNumber,
    buildAdminApplicationReplyMessage({
      referenceCode: data.referenceCode,
      applicantName: data.fullName,
      courseTitle: data.courseTitle,
      batchLabel: data.batchLabel,
      status: data.status,
    })
  ).url;

  async function handleTransition(nextStatus: ApplicationStatus) {
    setBusy(true);
    setError(null);
    setNotice(null);

    try {
      const res = await fetch(`/api/admin/applications/${data.id}/transition`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nextStatus,
          decisionNote: decisionNote.trim(),
          expectedRevision: data.revision,
        }),
      });
      const json = (await res.json()) as {
        application?: {
          status: ApplicationStatus;
          revision: number;
          reviewedAt?: string | null;
          approvedAt?: string | null;
          rejectedAt?: string | null;
          decisionMeta?: { reason?: string };
          statusHistory?: ApplicationDetailData["statusHistory"];
        };
        error?: { message?: string };
      };
      if (!res.ok || !json.application) {
        setError(json.error?.message ?? "Transition failed.");
        return;
      }

      setData((prev) => ({
        ...prev,
        status: json.application!.status,
        revision: json.application!.revision,
        reviewedAt: json.application!.reviewedAt ?? prev.reviewedAt,
        approvedAt: json.application!.approvedAt ?? prev.approvedAt,
        rejectedAt: json.application!.rejectedAt ?? prev.rejectedAt,
        decisionReason:
          json.application!.decisionMeta?.reason ?? prev.decisionReason,
        statusHistory:
          json.application!.statusHistory ?? prev.statusHistory,
        batchApprovedCount:
          json.application!.status === "APPROVED"
            ? prev.batchApprovedCount + 1
            : prev.batchApprovedCount,
      }));
      setConfirmTarget(null);
      setDecisionNote("");
      setNotice(`Application moved to ${json.application.status}.`);
      router.refresh();
    } catch {
      setError("Network error while updating application status.");
    } finally {
      setBusy(false);
    }
  }

  async function handleAddNote() {
    if (!internalNoteInput.trim()) return;
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch(`/api/admin/applications/${data.id}/notes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          note: internalNoteInput.trim(),
          expectedRevision: data.revision,
        }),
      });
      const json = (await res.json()) as {
        application?: {
          internalNotes: string;
          revision: number;
          statusHistory?: ApplicationDetailData["statusHistory"];
        };
        error?: { message?: string };
      };
      if (!res.ok || !json.application) {
        setError(json.error?.message ?? "Failed to add internal note.");
        return;
      }
      setData((prev) => ({
        ...prev,
        internalNotes: json.application!.internalNotes,
        revision: json.application!.revision,
        statusHistory:
          json.application!.statusHistory ?? prev.statusHistory,
      }));
      setInternalNoteInput("");
      setNotice("Internal note recorded.");
      router.refresh();
    } catch {
      setError("Network error while adding note.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/admin/applications"
          className="inline-flex items-center gap-2 text-sm text-[#46266e] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Applications
        </Link>

        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl border border-emerald-600/30 bg-emerald-50 px-3.5 py-2 text-xs font-medium text-emerald-800 hover:bg-emerald-100"
          >
            <MessageCircle className="h-4 w-4" />
            Open WhatsApp Conversation
          </a>
        </div>
      </div>

      {error ? (
        <div className="rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          {error}
        </div>
      ) : null}

      {notice ? (
        <div className="rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {notice}
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <section className="rounded-2xl border border-[#46266e]/15 bg-white p-6 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#46266e]/10 pb-4">
              <div>
                <p className="font-mono text-xs font-semibold text-[#7145a0]">
                  {data.referenceCode} · Rev {data.revision}
                </p>
                <h2 className="mt-1 font-geist text-2xl font-medium text-[#140d24]">
                  {data.fullName}
                </h2>
              </div>
              <span className="rounded-full border border-[#46266e]/20 bg-[#f7f3fa] px-3 py-1 text-xs font-semibold text-[#46266e]">
                {data.status.replace("_", " ")}
              </span>
            </div>

            <div className="grid gap-4 text-sm sm:grid-cols-2">
              <div>
                <p className="text-xs text-[#6a5a85]">WhatsApp Number</p>
                <p className="mt-0.5 font-mono font-medium text-[#140d24]">
                  {data.whatsappNumber}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#6a5a85]">City / District</p>
                <p className="mt-0.5 font-medium text-[#140d24]">
                  {data.cityDistrict}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#6a5a85]">Email</p>
                <p className="mt-0.5 text-[#140d24]">
                  {data.email || "Not provided"}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#6a5a85]">Submitted (SLST)</p>
                <p className="mt-0.5 text-[#140d24]">
                  {formatColomboDateTime(data.submittedAt)}
                </p>
              </div>
            </div>

            {data.message ? (
              <div className="rounded-xl border border-[#46266e]/10 bg-[#f7f3fa] p-4">
                <p className="text-xs font-medium text-[#7145a0]">
                  Applicant Supporting Note
                </p>
                <p className="mt-1 whitespace-pre-wrap text-sm text-[#2c1f43]">
                  {data.message}
                </p>
              </div>
            ) : null}
          </section>

          <section className="rounded-2xl border border-[#46266e]/15 bg-white p-6 shadow-xs space-y-4">
            <h3 className="font-geist text-lg font-medium text-[#140d24]">
              Internal Notes &amp; Admissions Log
            </h3>
            {data.internalNotes ? (
              <pre className="whitespace-pre-wrap rounded-xl border border-[#46266e]/10 bg-[#f7f3fa] p-4 font-sans text-xs leading-relaxed text-[#2c1f43]">
                {data.internalNotes}
              </pre>
            ) : (
              <p className="text-xs text-[#6a5a85]">
                No internal notes added yet.
              </p>
            )}

            <div className="flex gap-2">
              <input
                value={internalNoteInput}
                onChange={(e) => setInternalNoteInput(e.target.value)}
                placeholder="Add private admissions review note..."
                className="flex-1 rounded-xl border border-[#46266e]/20 px-3.5 py-2 text-sm text-[#140d24] focus:border-[#46266e] focus:outline-none"
              />
              <button
                type="button"
                disabled={busy || !internalNoteInput.trim()}
                onClick={handleAddNote}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#46266e] px-4 py-2 text-xs font-medium text-white hover:bg-[#5c358b] disabled:opacity-50"
              >
                <Save className="h-3.5 w-3.5" />
                Add Note
              </button>
            </div>
          </section>

          <section className="rounded-2xl border border-[#46266e]/15 bg-white p-6 shadow-xs space-y-3">
            <h3 className="font-geist text-lg font-medium text-[#140d24]">
              Status Activity History
            </h3>
            <div className="space-y-2.5">
              {data.statusHistory.map((h, i) => (
                <div
                  key={`${h.changedAt}-${i}`}
                  className="flex items-start gap-3 rounded-xl border border-[#46266e]/10 bg-[#f7f3fa]/70 p-3 text-xs"
                >
                  <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#7145a0]" />
                  <div>
                    <p className="font-medium text-[#140d24]">
                      {h.fromStatus ? `${h.fromStatus} → ` : ""}
                      {h.toStatus}
                    </p>
                    <p className="text-[#6a5a85]">
                      {h.changedByEmail} · {formatColomboDateTime(h.changedAt)}
                    </p>
                    {h.note ? (
                      <p className="mt-1 text-[#2c1f43]">{h.note}</p>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        <aside className="space-y-6 lg:col-span-4">
          <section className="rounded-2xl border border-[#46266e]/15 bg-white p-6 shadow-xs space-y-3">
            <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#7145a0]">
              Academic Selection
            </p>
            <p className="font-geist text-lg font-medium text-[#140d24]">
              {data.courseTitle}
            </p>
            <p className="text-xs text-[#6a5a85]">Fee: {data.courseFeeLabel}</p>
            {data.batchLabel ? (
              <div className="rounded-xl border border-[#46266e]/15 bg-[#f7f3fa] p-3 text-xs space-y-1">
                <p className="font-medium text-[#140d24]">{data.batchLabel}</p>
                <p className="text-[#6a5a85]">
                  Batch Status: {data.batchStatus ?? "Unknown"}
                </p>
                <p className="text-[#46266e] font-medium">
                  {data.batchCapacity !== null
                    ? `Approved Seats: ${data.batchApprovedCount} / ${data.batchCapacity}`
                    : `Approved Seats: ${data.batchApprovedCount} (Unbounded)`}
                </p>
              </div>
            ) : (
              <p className="text-xs text-[#6a5a85]">
                No specific batch selected (course-level application).
              </p>
            )}
          </section>

          <section className="rounded-2xl border border-[#46266e]/15 bg-white p-6 shadow-xs space-y-4">
            <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#7145a0]">
              Admissions Decision Controls
            </p>

            {isTerminal ? (
              <div className="rounded-xl border border-[#46266e]/15 bg-[#f7f3fa] p-4 text-xs text-[#4a3a65] space-y-1">
                <p className="font-semibold text-[#140d24]">
                  Decision Finalized ({data.status})
                </p>
                {data.decisionReason ? <p>{data.decisionReason}</p> : null}
                {data.reviewedByEmail ? (
                  <p className="text-[#6a5a85]">
                    Reviewed by: {data.reviewedByEmail}
                  </p>
                ) : null}
              </div>
            ) : (
              <>
                {data.status === "NEW" ? (
                  <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-xl p-3">
                    Direct approval from NEW is disabled. Move to{" "}
                    <strong>CONTACTED</strong> or <strong>IN REVIEW</strong>{" "}
                    first.
                  </p>
                ) : null}

                <div className="flex flex-col gap-2">
                  {allowedNext.map((target) => {
                    const isApprove = target === "APPROVED";
                    const isReject =
                      target === "REJECTED" || target === "CANCELLED";
                    return (
                      <button
                        key={target}
                        type="button"
                        disabled={busy}
                        onClick={() => setConfirmTarget(target)}
                        className={cn(
                          "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition disabled:opacity-50",
                          isApprove
                            ? "bg-emerald-600 text-white hover:bg-emerald-700"
                            : isReject
                              ? "border border-rose-300 bg-rose-50 text-rose-800 hover:bg-rose-100"
                              : "border border-[#46266e]/25 bg-[#f7f3fa] text-[#46266e] hover:bg-[#ede4f6]"
                        )}
                      >
                        {isApprove ? (
                          <CheckCircle2 className="h-4 w-4" />
                        ) : isReject ? (
                          <XCircle className="h-4 w-4" />
                        ) : null}
                        <span>Move to {target.replace("_", " ")}</span>
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            {confirmTarget ? (
              <div className="rounded-xl border border-[#46266e]/30 bg-[#f7f3fa] p-4 space-y-3">
                <p className="text-xs font-semibold text-[#140d24]">
                  Confirm transition to {confirmTarget.replace("_", " ")}
                </p>
                <textarea
                  rows={2}
                  value={decisionNote}
                  onChange={(e) => setDecisionNote(e.target.value)}
                  placeholder="Optional internal decision note..."
                  className="w-full rounded-lg border border-[#46266e]/20 bg-white p-2 text-xs text-[#140d24]"
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleTransition(confirmTarget)}
                    className="flex-1 rounded-lg bg-[#46266e] px-3 py-2 text-xs font-medium text-white hover:bg-[#5c358b]"
                  >
                    {busy ? "Processing..." : "Confirm"}
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => setConfirmTarget(null)}
                    className="rounded-lg border border-[#46266e]/20 bg-white px-3 py-2 text-xs text-[#46266e]"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : null}
          </section>
        </aside>
      </div>
    </div>
  );
}
