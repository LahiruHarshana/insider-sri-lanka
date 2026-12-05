"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarPlus,
  Check,
  Clock,
  MessageCircle,
  Save,
} from "lucide-react";
import {
  ENQUIRY_ALLOWED_TRANSITIONS,
  type EnquiryStatus,
} from "@/lib/admissions/constants";
import {
  buildAdminEnquiryReplyMessage,
  manualWhatsAppProvider,
} from "@/lib/admissions/whatsapp";
import { formatColomboDateTime } from "@/lib/admissions/references";
import { cn } from "@/lib/cn";

export interface EnquiryFollowUpItem {
  id: string;
  note: string;
  contactMethod: "WHATSAPP" | "PHONE_CALL" | "EMAIL" | "IN_PERSON" | "INTERNAL_NOTE";
  outcome: string;
  scheduledFor: string | null;
  completedAt: string | null;
  createdByEmail: string;
  createdAt: string;
}

export interface EnquiryDetailData {
  id: string;
  enquiryReference: string;
  inquiryLabel: string;
  courseTitle: string | null;
  fullName: string;
  whatsappNumber: string;
  cityDistrict: string;
  message: string;
  status: EnquiryStatus;
  internalNotes: string;
  nextFollowUpAt: string | null;
  lastContactedAt: string | null;
  revision: number;
  createdAt: string;
  followUps: EnquiryFollowUpItem[];
  statusHistory: {
    fromStatus: EnquiryStatus | null;
    toStatus: EnquiryStatus;
    changedByEmail: string;
    note: string;
    changedAt: string;
  }[];
}

export function EnquiryDetailClient({
  initialData,
}: {
  initialData: EnquiryDetailData;
}) {
  const router = useRouter();
  const [data, setData] = useState<EnquiryDetailData>(initialData);
  const [internalNotes, setInternalNotes] = useState(initialData.internalNotes);
  const [followUpNote, setFollowUpNote] = useState("");
  const [contactMethod, setContactMethod] =
    useState<EnquiryFollowUpItem["contactMethod"]>("WHATSAPP");
  const [outcome, setOutcome] = useState("");
  const [scheduledFor, setScheduledFor] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const allowedNext = ENQUIRY_ALLOWED_TRANSITIONS[data.status];

  const whatsappUrl = manualWhatsAppProvider.prepareMessage(
    data.whatsappNumber,
    buildAdminEnquiryReplyMessage({
      enquiryReference: data.enquiryReference,
      fullName: data.fullName,
      inquiryLabel: data.inquiryLabel,
      courseTitle: data.courseTitle,
    })
  ).url;

  async function handleSaveNotes() {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch(`/api/admin/enquiries/${data.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          expectedRevision: data.revision,
          internalNotes,
        }),
      });
      const json = (await res.json()) as {
        enquiry?: { internalNotes: string; revision: number };
        error?: { message?: string };
      };
      if (!res.ok || !json.enquiry) {
        setError(json.error?.message ?? "Failed to save internal notes.");
        return;
      }
      setData((prev) => ({
        ...prev,
        internalNotes: json.enquiry!.internalNotes,
        revision: json.enquiry!.revision,
      }));
      setNotice("Internal notes saved.");
      router.refresh();
    } catch {
      setError("Network error while saving notes.");
    } finally {
      setBusy(false);
    }
  }

  async function handleTransition(nextStatus: EnquiryStatus) {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch(`/api/admin/enquiries/${data.id}/transition`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nextStatus,
          expectedRevision: data.revision,
        }),
      });
      const json = (await res.json()) as {
        enquiry?: {
          status: EnquiryStatus;
          revision: number;
          nextFollowUpAt?: string | null;
          statusHistory?: EnquiryDetailData["statusHistory"];
        };
        error?: { message?: string };
      };
      if (!res.ok || !json.enquiry) {
        setError(json.error?.message ?? "Failed to update status.");
        return;
      }
      setData((prev) => ({
        ...prev,
        status: json.enquiry!.status,
        revision: json.enquiry!.revision,
        nextFollowUpAt: json.enquiry!.nextFollowUpAt ?? null,
        statusHistory: json.enquiry!.statusHistory ?? prev.statusHistory,
      }));
      setNotice(`Enquiry status updated to ${json.enquiry.status}.`);
      router.refresh();
    } catch {
      setError("Network error during status transition.");
    } finally {
      setBusy(false);
    }
  }

  async function handleAddFollowUp(e: FormEvent) {
    e.preventDefault();
    if (!followUpNote.trim()) return;
    setBusy(true);
    setError(null);
    setNotice(null);

    try {
      const res = await fetch(`/api/admin/enquiries/${data.id}/follow-ups`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          note: followUpNote.trim(),
          contactMethod,
          outcome: outcome.trim(),
          scheduledFor: scheduledFor
            ? new Date(scheduledFor).toISOString()
            : null,
        }),
      });
      const json = (await res.json()) as {
        enquiry?: {
          revision: number;
          nextFollowUpAt?: string | null;
          followUps?: Array<{
            _id: string;
            note: string;
            contactMethod: EnquiryFollowUpItem["contactMethod"];
            outcome: string;
            scheduledFor: string | null;
            completedAt: string | null;
            createdByEmail: string;
            createdAt: string;
          }>;
        };
        error?: { message?: string };
      };
      if (!res.ok || !json.enquiry) {
        setError(json.error?.message ?? "Failed to record follow-up.");
        return;
      }
      setData((prev) => ({
        ...prev,
        revision: json.enquiry!.revision,
        nextFollowUpAt: json.enquiry!.nextFollowUpAt ?? prev.nextFollowUpAt,
        followUps: (json.enquiry!.followUps ?? []).map((f) => ({
          id: String(f._id),
          note: f.note,
          contactMethod: f.contactMethod,
          outcome: f.outcome,
          scheduledFor: f.scheduledFor,
          completedAt: f.completedAt,
          createdByEmail: f.createdByEmail,
          createdAt: f.createdAt,
        })),
      }));
      setFollowUpNote("");
      setOutcome("");
      setScheduledFor("");
      setNotice("Follow-up logged.");
      router.refresh();
    } catch {
      setError("Network error while recording follow-up.");
    } finally {
      setBusy(false);
    }
  }

  async function handleCompleteFollowUp(followUpId: string) {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/admin/enquiries/${data.id}/follow-ups/${followUpId}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ completed: true }),
        }
      );
      const json = (await res.json()) as {
        enquiry?: {
          revision: number;
          nextFollowUpAt?: string | null;
          followUps?: Array<{
            _id: string;
            note: string;
            contactMethod: EnquiryFollowUpItem["contactMethod"];
            outcome: string;
            scheduledFor: string | null;
            completedAt: string | null;
            createdByEmail: string;
            createdAt: string;
          }>;
        };
        error?: { message?: string };
      };
      if (!res.ok || !json.enquiry) {
        setError(json.error?.message ?? "Failed to complete follow-up.");
        return;
      }
      setData((prev) => ({
        ...prev,
        revision: json.enquiry!.revision,
        nextFollowUpAt: json.enquiry!.nextFollowUpAt ?? null,
        followUps: (json.enquiry!.followUps ?? []).map((f) => ({
          id: String(f._id),
          note: f.note,
          contactMethod: f.contactMethod,
          outcome: f.outcome,
          scheduledFor: f.scheduledFor,
          completedAt: f.completedAt,
          createdByEmail: f.createdByEmail,
          createdAt: f.createdAt,
        })),
      }));
      router.refresh();
    } catch {
      setError("Network error while updating follow-up.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/admin/enquiries"
          className="inline-flex items-center gap-2 text-sm text-[#46266e] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Enquiries
        </Link>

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
                  {data.enquiryReference} · Rev {data.revision}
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
                <p className="text-xs text-[#6a5a85]">Inquiry Type</p>
                <p className="mt-0.5 text-[#140d24]">{data.inquiryLabel}</p>
              </div>
              <div>
                <p className="text-xs text-[#6a5a85]">Received (SLST)</p>
                <p className="mt-0.5 text-[#140d24]">
                  {formatColomboDateTime(data.createdAt)}
                </p>
              </div>
            </div>

            {data.message ? (
              <div className="rounded-xl border border-[#46266e]/10 bg-[#f7f3fa] p-4">
                <p className="text-xs font-medium text-[#7145a0]">
                  Enquirer Message
                </p>
                <p className="mt-1 whitespace-pre-wrap text-sm text-[#2c1f43]">
                  {data.message}
                </p>
              </div>
            ) : null}
          </section>

          <section className="rounded-2xl border border-[#46266e]/15 bg-white p-6 shadow-xs space-y-4">
            <h3 className="font-geist text-lg font-medium text-[#140d24]">
              Follow-Up Log &amp; Scheduler (Asia/Colombo)
            </h3>

            <form
              onSubmit={handleAddFollowUp}
              className="grid gap-3 rounded-xl border border-[#46266e]/15 bg-[#f7f3fa] p-4 sm:grid-cols-2"
            >
              <div>
                <label className="mb-1 block text-xs font-medium text-[#4a3a65]">
                  Contact Method
                </label>
                <select
                  value={contactMethod}
                  onChange={(e) =>
                    setContactMethod(
                      e.target.value as EnquiryFollowUpItem["contactMethod"]
                    )
                  }
                  className="w-full rounded-lg border border-[#46266e]/20 bg-white px-3 py-2 text-xs text-[#140d24]"
                >
                  <option value="WHATSAPP">WhatsApp</option>
                  <option value="PHONE_CALL">Phone Call</option>
                  <option value="EMAIL">Email</option>
                  <option value="IN_PERSON">In Person</option>
                  <option value="INTERNAL_NOTE">Internal Note</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#4a3a65]">
                  Next Follow-Up Date/Time (Optional)
                </label>
                <input
                  type="datetime-local"
                  value={scheduledFor}
                  onChange={(e) => setScheduledFor(e.target.value)}
                  className="w-full rounded-lg border border-[#46266e]/20 bg-white px-3 py-2 text-xs text-[#140d24]"
                />
              </div>

              <div className="sm:col-span-2">
                <input
                  required
                  value={followUpNote}
                  onChange={(e) => setFollowUpNote(e.target.value)}
                  placeholder="Describe conversation summary or next action..."
                  className="w-full rounded-lg border border-[#46266e]/20 bg-white px-3 py-2 text-xs text-[#140d24]"
                />
              </div>

              <div>
                <input
                  value={outcome}
                  onChange={(e) => setOutcome(e.target.value)}
                  placeholder="Outcome (e.g., Interested in Cohort 01)"
                  className="w-full rounded-lg border border-[#46266e]/20 bg-white px-3 py-2 text-xs text-[#140d24]"
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={busy || !followUpNote.trim()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#46266e] px-4 py-2 text-xs font-medium text-white hover:bg-[#5c358b] disabled:opacity-50"
                >
                  <CalendarPlus className="h-3.5 w-3.5" />
                  Log Follow-Up
                </button>
              </div>
            </form>

            <div className="space-y-2.5">
              {data.followUps.length === 0 ? (
                <p className="text-xs text-[#6a5a85]">
                  No follow-ups recorded yet.
                </p>
              ) : (
                data.followUps.map((f) => (
                  <div
                    key={f.id}
                    className="flex items-start justify-between gap-3 rounded-xl border border-[#46266e]/10 bg-[#f7f3fa]/60 p-3.5 text-xs"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-md bg-[#46266e]/10 px-2 py-0.5 font-medium text-[#46266e]">
                          {f.contactMethod.replace("_", " ")}
                        </span>
                        <span className="text-[#6a5a85]">
                          {f.createdByEmail} ·{" "}
                          {formatColomboDateTime(f.createdAt)}
                        </span>
                      </div>
                      <p className="text-[#140d24]">{f.note}</p>
                      {f.outcome ? (
                        <p className="text-[#4a3a65]">Outcome: {f.outcome}</p>
                      ) : null}
                      {f.scheduledFor ? (
                        <p className="text-[#7145a0]">
                          Scheduled: {formatColomboDateTime(f.scheduledFor)}
                        </p>
                      ) : null}
                    </div>

                    {f.completedAt ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-medium text-emerald-800">
                        <Check className="h-3 w-3" />
                        Done
                      </span>
                    ) : (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleCompleteFollowUp(f.id)}
                        className="shrink-0 rounded-lg border border-[#46266e]/25 bg-white px-2.5 py-1 text-[11px] font-medium text-[#46266e] hover:bg-[#f7f3fa]"
                      >
                        Mark Complete
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          </section>

          <section className="rounded-2xl border border-[#46266e]/15 bg-white p-6 shadow-xs space-y-3">
            <h3 className="font-geist text-lg font-medium text-[#140d24]">
              Internal Notes
            </h3>
            <textarea
              rows={3}
              value={internalNotes}
              onChange={(e) => setInternalNotes(e.target.value)}
              placeholder="Private admissions CRM notes..."
              className="w-full rounded-xl border border-[#46266e]/20 p-3 text-sm text-[#140d24]"
            />
            <button
              type="button"
              disabled={busy}
              onClick={handleSaveNotes}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#46266e] px-4 py-2 text-xs font-medium text-white hover:bg-[#5c358b]"
            >
              <Save className="h-3.5 w-3.5" />
              Save Notes
            </button>
          </section>
        </div>

        <aside className="space-y-6 lg:col-span-4">
          <section className="rounded-2xl border border-[#46266e]/15 bg-white p-6 shadow-xs space-y-3">
            <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#7145a0]">
              Workflow Status Transitions
            </p>
            {data.nextFollowUpAt ? (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                Next Follow-up: {formatColomboDateTime(data.nextFollowUpAt)}
              </div>
            ) : null}
            <div className="flex flex-col gap-2">
              {allowedNext.length === 0 ? (
                <p className="text-xs text-[#6a5a85]">
                  No further status transitions available ({data.status}).
                </p>
              ) : (
                allowedNext.map((target) => (
                  <button
                    key={target}
                    type="button"
                    disabled={busy}
                    onClick={() => handleTransition(target)}
                    className={cn(
                      "rounded-xl border border-[#46266e]/25 bg-[#f7f3fa] px-4 py-2.5 text-xs font-semibold text-[#46266e] transition hover:bg-[#ede4f6] disabled:opacity-50"
                    )}
                  >
                    Move to {target.replace("_", " ")}
                  </button>
                ))
              )}
            </div>
          </section>

          <section className="rounded-2xl border border-[#46266e]/15 bg-white p-6 shadow-xs space-y-3">
            <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#7145a0]">
              Status Timeline
            </p>
            <div className="space-y-2.5">
              {data.statusHistory.map((h, i) => (
                <div
                  key={`${h.changedAt}-${i}`}
                  className="flex items-start gap-2.5 rounded-xl border border-[#46266e]/10 bg-[#f7f3fa]/70 p-3 text-xs"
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
                  </div>
                </div>
              ))}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
