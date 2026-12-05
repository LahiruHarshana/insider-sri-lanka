"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Save, ArrowRight } from "lucide-react";
import {
  BATCH_ALLOWED_TRANSITIONS,
  type BatchStatus,
} from "@/lib/academic/constants";

export interface CourseOption {
  id: string;
  title: string;
  publicationStatus: string;
}

export interface BatchFormInitialData {
  id: string;
  courseId: string;
  batchName: string;
  batchReference: string;
  startDate: string;
  endDate: string;
  applicationOpenDate: string;
  applicationCloseDate: string;
  schedule: string;
  deliveryMode: string;
  applicationsOpen: boolean;
  capacity: string;
  status: BatchStatus;
  internalNotes: string;
  revision: number;
}

interface BatchFormClientProps {
  mode: "create" | "edit";
  courses: CourseOption[];
  initialData?: BatchFormInitialData;
}

export function BatchFormClient({
  mode,
  courses,
  initialData,
}: BatchFormClientProps) {
  const router = useRouter();
  const [courseId, setCourseId] = useState(
    initialData?.courseId ?? courses[0]?.id ?? ""
  );
  const [batchName, setBatchName] = useState(initialData?.batchName ?? "");
  const [batchReference, setBatchReference] = useState(
    initialData?.batchReference ?? ""
  );
  const [startDate, setStartDate] = useState(initialData?.startDate ?? "");
  const [endDate, setEndDate] = useState(initialData?.endDate ?? "");
  const [applicationOpenDate, setApplicationOpenDate] = useState(
    initialData?.applicationOpenDate ?? ""
  );
  const [applicationCloseDate, setApplicationCloseDate] = useState(
    initialData?.applicationCloseDate ?? ""
  );
  const [schedule, setSchedule] = useState(initialData?.schedule ?? "");
  const [deliveryMode, setDeliveryMode] = useState(
    initialData?.deliveryMode ?? "Online & Practical"
  );
  const [applicationsOpen, setApplicationsOpen] = useState(
    initialData?.applicationsOpen ?? false
  );
  const [capacity, setCapacity] = useState(initialData?.capacity ?? "");
  const [status, setStatus] = useState<BatchStatus>(
    initialData?.status ?? "DRAFT"
  );
  const [internalNotes, setInternalNotes] = useState(
    initialData?.internalNotes ?? ""
  );
  const [revision, setRevision] = useState(initialData?.revision ?? 1);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const isTerminal = status === "COMPLETED" || status === "CANCELLED";
  const allowedTransitions = BATCH_ALLOWED_TRANSITIONS[status];

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setNotice(null);

    const payload = {
      courseId,
      batchName: batchName.trim(),
      batchReference: batchReference.trim().toUpperCase(),
      startDate: startDate ? new Date(startDate).toISOString() : null,
      endDate: endDate ? new Date(endDate).toISOString() : null,
      applicationOpenDate: applicationOpenDate
        ? new Date(applicationOpenDate).toISOString()
        : null,
      applicationCloseDate: applicationCloseDate
        ? new Date(applicationCloseDate).toISOString()
        : null,
      schedule: schedule.trim(),
      deliveryMode: deliveryMode.trim(),
      applicationsOpen,
      capacity: capacity.trim() ? Number(capacity) : null,
      internalNotes: internalNotes.trim(),
      ...(mode === "edit" ? { expectedRevision: revision } : {}),
    };

    try {
      const endpoint =
        mode === "create"
          ? "/api/admin/batches"
          : `/api/admin/batches/${initialData!.id}`;
      const method = mode === "create" ? "POST" : "PATCH";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as {
        batch?: { _id?: string; id?: string; revision: number };
        error?: { message?: string };
      };

      if (!res.ok || !json.batch) {
        setError(json.error?.message ?? "Failed to save batch.");
        return;
      }

      if (mode === "create") {
        const createdId = json.batch._id ?? json.batch.id;
        router.push(`/admin/batches/${createdId}`);
        router.refresh();
        return;
      }

      setRevision(json.batch.revision);
      setNotice("Batch saved cleanly.");
      router.refresh();
    } catch {
      setError("Network error while saving batch.");
    } finally {
      setSaving(false);
    }
  }

  async function handleTransition(nextStatus: BatchStatus) {
    if (!initialData?.id) return;
    setSaving(true);
    setError(null);
    setNotice(null);

    try {
      const res = await fetch(
        `/api/admin/batches/${initialData.id}/transition`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            nextStatus,
            applicationsOpen: nextStatus === "OPEN" ? true : applicationsOpen,
          }),
        }
      );
      const json = (await res.json()) as {
        batch?: {
          status: BatchStatus;
          applicationsOpen: boolean;
          revision: number;
        };
        error?: { message?: string };
      };
      if (!res.ok || !json.batch) {
        setError(json.error?.message ?? "Transition failed.");
        return;
      }
      setStatus(json.batch.status);
      setApplicationsOpen(json.batch.applicationsOpen);
      setRevision(json.batch.revision);
      setNotice(`Batch status transitioned to ${json.batch.status}.`);
      router.refresh();
    } catch {
      setError("Network error during status transition.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/admin/batches"
          className="inline-flex items-center gap-2 text-sm text-[#B8AED0] hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Batches
        </Link>

        {mode === "edit" ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-[#D8C39E]/30 bg-[#D8C39E]/10 px-3 py-1 text-xs font-medium text-[#D8C39E]">
              Status: {status.replace("_", " ")} • Rev {revision}
            </span>
            {allowedTransitions.map((nextStatus) => (
              <button
                key={nextStatus}
                type="button"
                disabled={saving}
                onClick={() => handleTransition(nextStatus)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-white transition hover:border-[#D8C39E]/50"
              >
                <ArrowRight className="h-3.5 w-3.5" />
                Move to {nextStatus.replace("_", " ")}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      {error ? (
        <div className="rounded-xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          {error}
        </div>
      ) : null}

      {notice ? (
        <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
          {notice}
        </div>
      ) : null}

      {isTerminal ? (
        <div className="rounded-xl border border-amber-400/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-100">
          This batch is {status} and locked from further structural edits or
          transitions.
        </div>
      ) : null}

      <div className="grid gap-6 rounded-2xl border border-white/10 bg-[#1C1232]/85 p-6 md:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#9E92BA]">
            Linked Course *
          </label>
          <select
            required
            disabled={isTerminal}
            value={courseId}
            onChange={(e) => setCourseId(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-[#140D24] px-3.5 py-2.5 text-sm text-white focus:border-[#D8C39E]/60 focus:outline-none disabled:opacity-60"
          >
            {courses.length === 0 ? (
              <option value="">No courses found — create a course first</option>
            ) : (
              courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title} ({c.publicationStatus})
                </option>
              ))
            )}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#9E92BA]">
            Batch Reference Code *
          </label>
          <input
            required
            disabled={isTerminal}
            value={batchReference}
            onChange={(e) => setBatchReference(e.target.value.toUpperCase())}
            placeholder="e.g. ECO-2026-B1"
            className="w-full rounded-xl border border-white/10 bg-[#140D24] px-3.5 py-2.5 font-mono text-sm uppercase text-white placeholder-[#6D628B] focus:border-[#D8C39E]/60 focus:outline-none disabled:opacity-60"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#9E92BA]">
            Batch Name *
          </label>
          <input
            required
            disabled={isTerminal}
            value={batchName}
            onChange={(e) => setBatchName(e.target.value)}
            placeholder="e.g. Cohort 01 — Evening Intake"
            className="w-full rounded-xl border border-white/10 bg-[#140D24] px-3.5 py-2.5 text-sm text-white placeholder-[#6D628B] focus:border-[#D8C39E]/60 focus:outline-none disabled:opacity-60"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#9E92BA]">
            Delivery Mode *
          </label>
          <input
            required
            disabled={isTerminal}
            value={deliveryMode}
            onChange={(e) => setDeliveryMode(e.target.value)}
            placeholder="Online & Practical / On-Campus"
            className="w-full rounded-xl border border-white/10 bg-[#140D24] px-3.5 py-2.5 text-sm text-white placeholder-[#6D628B] focus:border-[#D8C39E]/60 focus:outline-none disabled:opacity-60"
          />
        </div>

        <div className="md:col-span-2">
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#9E92BA]">
            Schedule Summary * (Asia/Colombo)
          </label>
          <input
            required
            disabled={isTerminal}
            value={schedule}
            onChange={(e) => setSchedule(e.target.value)}
            placeholder="e.g. Tuesday & Thursday • 8:00 PM – 10:00 PM (SLST)"
            className="w-full rounded-xl border border-white/10 bg-[#140D24] px-3.5 py-2.5 text-sm text-white placeholder-[#6D628B] focus:border-[#D8C39E]/60 focus:outline-none disabled:opacity-60"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#9E92BA]">
            Start Date
          </label>
          <input
            type="date"
            disabled={isTerminal}
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-[#140D24] px-3.5 py-2.5 text-sm text-white focus:border-[#D8C39E]/60 focus:outline-none disabled:opacity-60"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#9E92BA]">
            End Date
          </label>
          <input
            type="date"
            disabled={isTerminal}
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-[#140D24] px-3.5 py-2.5 text-sm text-white focus:border-[#D8C39E]/60 focus:outline-none disabled:opacity-60"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#9E92BA]">
            Application Open Date
          </label>
          <input
            type="date"
            disabled={isTerminal}
            value={applicationOpenDate}
            onChange={(e) => setApplicationOpenDate(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-[#140D24] px-3.5 py-2.5 text-sm text-white focus:border-[#D8C39E]/60 focus:outline-none disabled:opacity-60"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#9E92BA]">
            Application Close Date
          </label>
          <input
            type="date"
            disabled={isTerminal}
            value={applicationCloseDate}
            onChange={(e) => setApplicationCloseDate(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-[#140D24] px-3.5 py-2.5 text-sm text-white focus:border-[#D8C39E]/60 focus:outline-none disabled:opacity-60"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#9E92BA]">
            Seat Capacity (optional)
          </label>
          <input
            type="number"
            min={1}
            disabled={isTerminal}
            value={capacity}
            onChange={(e) => setCapacity(e.target.value)}
            placeholder="Leave blank if unbounded"
            className="w-full rounded-xl border border-white/10 bg-[#140D24] px-3.5 py-2.5 text-sm text-white placeholder-[#6D628B] focus:border-[#D8C39E]/60 focus:outline-none disabled:opacity-60"
          />
        </div>

        <div className="flex items-center gap-3 pt-6">
          <input
            id="applicationsOpen"
            type="checkbox"
            disabled={isTerminal}
            checked={applicationsOpen}
            onChange={(e) => setApplicationsOpen(e.target.checked)}
            className="h-4 w-4 rounded border-white/20 bg-[#140D24] text-[#D8C39E]"
          />
          <label
            htmlFor="applicationsOpen"
            className="text-sm font-medium text-white"
          >
            Accepting applications / public intake active
          </label>
        </div>

        <div className="md:col-span-2">
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#9E92BA]">
            Internal Notes (Admin-only)
          </label>
          <textarea
            rows={3}
            disabled={isTerminal}
            value={internalNotes}
            onChange={(e) => setInternalNotes(e.target.value)}
            placeholder="Operational notes for admissions & faculty..."
            className="w-full rounded-xl border border-white/10 bg-[#140D24] px-3.5 py-2.5 text-sm text-white placeholder-[#6D628B] focus:border-[#D8C39E]/60 focus:outline-none disabled:opacity-60"
          />
        </div>
      </div>

      {!isTerminal ? (
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving || !courseId}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#D8C39E] to-[#BFA376] px-5 py-2.5 text-sm font-semibold text-[#140D24] transition hover:brightness-105 disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            {saving
              ? "Saving..."
              : mode === "create"
                ? "Create Draft Batch"
                : "Save Batch Changes"}
          </button>
        </div>
      ) : null}
    </form>
  );
}
