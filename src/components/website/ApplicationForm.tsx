"use client";

import { useMemo, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  Clock,
  GraduationCap,
  ShieldCheck,
} from "lucide-react";
import { buildWhatsAppUrl } from "@/content/site";
import { cn } from "@/lib/cn";

export interface PublicApplyCourse {
  id: string;
  slug: string;
  title: string;
  academicDivision: string;
  duration: string;
  schedule: string;
  feeLabel: string;
}

export interface PublicApplyBatch {
  id: string;
  courseId: string;
  batchName: string;
  batchReference: string;
  schedule: string;
  deliveryMode: string;
  startDate: string | null;
  status: string;
  remainingSeats: number | null;
}

interface ApplicationFormProps {
  courses: PublicApplyCourse[];
  batches: PublicApplyBatch[];
  dbConfigured: boolean;
  initialCourseSlug?: string;
}

function createApplicationIdempotencyKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `app-${crypto.randomUUID()}`;
  }
  return `app-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function ApplicationForm({
  courses,
  batches,
  dbConfigured,
  initialCourseSlug,
}: ApplicationFormProps) {
  const defaultCourseId = useMemo(() => {
    if (initialCourseSlug) {
      const match = courses.find((c) => c.slug === initialCourseSlug);
      if (match) return match.id;
    }
    return courses[0]?.id ?? "";
  }, [courses, initialCourseSlug]);

  const idempotencyKeyRef = useRef<string>("");
  const [fullName, setFullName] = useState("");
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [cityDistrict, setCityDistrict] = useState("");
  const [email, setEmail] = useState("");
  const [courseId, setCourseId] = useState(defaultCourseId);
  const [batchId, setBatchId] = useState("");
  const [message, setMessage] = useState("");
  const [privacyAcknowledged, setPrivacyAcknowledged] = useState(false);
  const [accuracyConfirmed, setAccuracyConfirmed] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<{
    referenceCode: string;
    status: string;
    courseTitle: string;
    batchLabel: string | null;
    whatsappUrl: string;
  } | null>(null);

  const selectedCourse = courses.find((c) => c.id === courseId) ?? null;
  const eligibleBatches = batches.filter((b) => b.courseId === courseId);
  const selectedBatch =
    eligibleBatches.find((b) => b.id === batchId) ?? null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (submitting) return;
    setError(null);

    if (!dbConfigured) {
      setError(
        "Online application persistence is temporarily unavailable. Please use our Contact / WhatsApp Enrolment Desk instead."
      );
      return;
    }

    if (!privacyAcknowledged || !accuracyConfirmed) {
      setError(
        "Please acknowledge the privacy notice and confirm your details are accurate."
      );
      return;
    }

    setSubmitting(true);
    if (!idempotencyKeyRef.current) {
      idempotencyKeyRef.current = createApplicationIdempotencyKey();
    }
    const activeKey = idempotencyKeyRef.current;

    try {
      const res = await fetch("/api/public/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          whatsappNumber: whatsappNumber.trim(),
          email: email.trim(),
          cityDistrict: cityDistrict.trim(),
          courseId,
          batchId: batchId || null,
          message: message.trim(),
          privacyAcknowledged: true,
          accuracyConfirmed: true,
          idempotencyKey: activeKey,
        }),
      });

      const json = (await res.json()) as {
        referenceCode?: string;
        status?: string;
        courseTitle?: string;
        batchLabel?: string | null;
        whatsapp?: { url: string };
        error?: { message?: string };
      };

      if (!res.ok || !json.referenceCode) {
        setError(
          json.error?.message ??
            "Your application could not be submitted. Please review your details and try again."
        );
        return;
      }

      setSubmitted({
        referenceCode: json.referenceCode,
        status: json.status ?? "NEW",
        courseTitle: json.courseTitle ?? selectedCourse?.title ?? "Programme",
        batchLabel: json.batchLabel ?? null,
        whatsappUrl:
          json.whatsapp?.url ??
          buildWhatsAppUrl(
            `Application Reference: ${json.referenceCode} (${json.courseTitle ?? ""})`
          ),
      });
    } catch {
      setError(
        "Network error: your application was NOT saved. Please retry or contact our Enrolment Desk."
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="glass-panel-gold rounded-3xl p-7 sm:p-10 space-y-6">
        <div className="flex items-start gap-3.5">
          <CheckCircle2 className="mt-1 h-6 w-6 shrink-0 text-emerald-300" />
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-gold-champagne">
              Application Received · Status: {submitted.status}
            </p>
            <h2 className="mt-1.5 font-geist text-2xl text-ivory sm:text-3xl">
              Your application is pending manual review
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ivory/78">
              Submitting an application does not automatically confirm admission.
              Our Admissions Desk will review your details and contact you via
              WhatsApp regarding eligibility and next steps.
            </p>
          </div>
        </div>

        <div className="grid gap-4 rounded-2xl border border-white/12 bg-forest-night/60 p-5 sm:grid-cols-3">
          <div>
            <p className="text-[10px] uppercase tracking-[0.18em] text-ivory/55">
              Application Reference
            </p>
            <p className="mt-1 font-mono text-base font-semibold text-gold-champagne">
              {submitted.referenceCode}
            </p>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-[0.18em] text-ivory/55">
              Programme
            </p>
            <p className="mt-1 text-sm font-medium text-ivory">
              {submitted.courseTitle}
            </p>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-[0.18em] text-ivory/55">
              Selected Batch
            </p>
            <p className="mt-1 text-sm text-ivory/85">
              {submitted.batchLabel ?? "Course-Level Application (Next Available)"}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3.5">
          <a
            href={submitted.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-gold px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-forest-night transition-transform hover:scale-[1.03] hover:bg-gold-champagne"
          >
            <span>Optional: Message Admissions on WhatsApp</span>
            <ArrowUpRight className="h-4 w-4" />
          </a>
          <button
            type="button"
            onClick={() => {
              setSubmitted(null);
              idempotencyKeyRef.current = createApplicationIdempotencyKey();
            }}
            className="rounded-full border border-white/20 bg-white/5 px-5 py-3 text-xs font-medium text-ivory/85 hover:bg-white/10"
          >
            Submit Another Application
          </button>
        </div>
      </div>
    );
  }

  const inputBase =
    "min-h-12 w-full rounded-xl border border-white/15 bg-forest-night/65 px-4 py-3 text-base text-ivory placeholder:text-ivory/35 focus:border-gold/70 focus:outline-none focus:ring-2 focus:ring-gold/50";

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <form
        onSubmit={handleSubmit}
        className="glass-panel rounded-3xl p-6 sm:p-8 space-y-6 lg:col-span-8"
      >
        {!dbConfigured ? (
          <div className="rounded-2xl border border-amber-400/35 bg-amber-500/10 p-4 text-xs leading-relaxed text-amber-100">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
              <div>
                <p className="font-semibold text-white">
                  Online Application Database Temporarily Unavailable
                </p>
                <p className="mt-1">
                  Live database persistence is not configured right now. Please
                  contact our Enrolment Desk via{" "}
                  <Link href="/contact" className="underline text-gold-champagne">
                    Enroll &amp; Contact
                  </Link>{" "}
                  or WhatsApp.
                </p>
              </div>
            </div>
          </div>
        ) : null}

        {error ? (
          <div
            role="alert"
            className="rounded-xl border border-rose-400/35 bg-rose-500/10 px-4 py-3 text-xs text-rose-100"
          >
            {error}
          </div>
        ) : null}

        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-gold-champagne">
            Step 01 · Applicant Information
          </p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="app-fullName"
                className="mb-1.5 block text-xs font-medium text-ivory/90"
              >
                Full Name <span className="text-gold">*</span>
              </label>
              <input
                id="app-fullName"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g., Dilshan Jayawardena"
                className={inputBase}
              />
            </div>

            <div>
              <label
                htmlFor="app-whatsapp"
                className="mb-1.5 block text-xs font-medium text-ivory/90"
              >
                WhatsApp Number <span className="text-gold">*</span>
              </label>
              <input
                id="app-whatsapp"
                type="tel"
                required
                value={whatsappNumber}
                onChange={(e) => setWhatsappNumber(e.target.value)}
                placeholder="e.g., +94 71 234 5678"
                className={inputBase}
              />
            </div>

            <div>
              <label
                htmlFor="app-city"
                className="mb-1.5 block text-xs font-medium text-ivory/90"
              >
                City / District <span className="text-gold">*</span>
              </label>
              <input
                id="app-city"
                required
                value={cityDistrict}
                onChange={(e) => setCityDistrict(e.target.value)}
                placeholder="e.g., Bandarawela / Badulla"
                className={inputBase}
              />
            </div>

            <div>
              <label
                htmlFor="app-email"
                className="mb-1.5 block text-xs font-medium text-ivory/90"
              >
                Email Address{" "}
                <span className="text-ivory/45">(Optional)</span>
              </label>
              <input
                id="app-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className={inputBase}
              />
            </div>
          </div>
        </div>

        <div className="border-t border-white/10 pt-5">
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-gold-champagne">
            Step 02 · Academic Selection
          </p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="app-course"
                className="mb-1.5 block text-xs font-medium text-ivory/90"
              >
                Published Programme <span className="text-gold">*</span>
              </label>
              <select
                id="app-course"
                required
                value={courseId}
                onChange={(e) => {
                  setCourseId(e.target.value);
                  setBatchId("");
                }}
                className={inputBase}
              >
                {courses.length === 0 ? (
                  <option value="">No published courses available</option>
                ) : (
                  courses.map((c) => (
                    <option
                      key={c.id}
                      value={c.id}
                      className="bg-forest-night text-ivory"
                    >
                      {c.title}
                    </option>
                  ))
                )}
              </select>
            </div>

            <div>
              <label
                htmlFor="app-batch"
                className="mb-1.5 block text-xs font-medium text-ivory/90"
              >
                Cohort / Batch{" "}
                <span className="text-ivory/45">(When Available)</span>
              </label>
              <select
                id="app-batch"
                value={batchId}
                onChange={(e) => setBatchId(e.target.value)}
                className={inputBase}
              >
                <option value="" className="bg-forest-night text-ivory">
                  {eligibleBatches.length > 0
                    ? "Any upcoming intake (or select a batch)"
                    : "No open batch scheduled — course-level application"}
                </option>
                {eligibleBatches.map((b) => (
                  <option
                    key={b.id}
                    value={b.id}
                    className="bg-forest-night text-ivory"
                  >
                    {b.batchName} ({b.batchReference})
                    {b.remainingSeats !== null
                      ? ` · ${b.remainingSeats} seats left`
                      : ""}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="border-t border-white/10 pt-5 space-y-4">
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-gold-champagne">
            Step 03 · Supporting Notes &amp; Declarations
          </p>

          <div>
            <label
              htmlFor="app-message"
              className="mb-1.5 block text-xs font-medium text-ivory/90"
            >
              Applicant Note{" "}
              <span className="text-ivory/45">(Optional background or questions)</span>
            </label>
            <textarea
              id="app-message"
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Share your hospitality experience, preferred intake timing, or questions..."
              className={inputBase}
            />
          </div>

          <div className="space-y-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-xs text-ivory/80">
            <label className="flex cursor-pointer items-start gap-2.5">
              <input
                type="checkbox"
                checked={privacyAcknowledged}
                onChange={(e) => setPrivacyAcknowledged(e.target.checked)}
                className="mt-0.5 h-5 w-5 shrink-0 rounded border-white/25 bg-forest-night text-gold"
              />
              <span>
                I understand my contact details are collected solely to review
                this admission application and communicate via our Enrolment
                Desk. No NIC, passport, or payment details are requested here.
              </span>
            </label>

            <label className="flex cursor-pointer items-start gap-2.5">
              <input
                type="checkbox"
                checked={accuracyConfirmed}
                onChange={(e) => setAccuracyConfirmed(e.target.checked)}
                className="mt-0.5 h-5 w-5 shrink-0 rounded border-white/25 bg-forest-night text-gold"
              />
              <span>
                I confirm the information provided is accurate and understand
                that formal admission requires manual Super Admin review.
              </span>
            </label>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <Link
            href="/contact"
            className="inline-flex min-h-11 items-center text-sm text-ivory/70 underline hover:text-gold-champagne"
          >
            Have a question first? Submit a general enquiry
          </Link>

          <button
            type="submit"
            disabled={submitting || !dbConfigured || courses.length === 0}
            className={cn(
              "inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-gold px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-forest-night transition-all hover:bg-gold-champagne disabled:opacity-50 sm:w-auto"
            )}
          >
            <GraduationCap className="h-4 w-4" />
            <span>
              {submitting ? "Submitting Application..." : "Submit Application"}
            </span>
          </button>
        </div>
      </form>

      {/* Right Summary Sidebar */}
      <aside className="space-y-5 lg:col-span-4">
        {selectedCourse ? (
          <div className="glass-panel-gold rounded-3xl p-6 space-y-4">
            <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-gold-champagne">
              Selected Programme
            </p>
            <h2 className="font-geist text-2xl text-ivory">
              {selectedCourse.title}
            </h2>
            <p className="text-xs text-ivory/70">
              {selectedCourse.academicDivision}
            </p>
            <div className="space-y-2.5 border-t border-white/10 pt-3 text-xs text-ivory/82">
              <div className="flex items-center gap-2">
                <Clock className="h-3.5 w-3.5 text-gold" />
                <span>Duration: {selectedCourse.duration}</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="h-3.5 w-3.5 text-gold" />
                <span>{selectedCourse.schedule}</span>
              </div>
              <div className="font-medium text-gold-champagne">
                Fee: {selectedCourse.feeLabel}
              </div>
            </div>
          </div>
        ) : null}

        {selectedBatch ? (
          <div className="glass-panel rounded-3xl p-6 space-y-2.5 text-xs text-ivory/80">
            <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-gold-champagne">
              Selected Batch Details
            </p>
            <p className="font-geist text-lg text-ivory">
              {selectedBatch.batchName}
            </p>
            <p className="font-mono text-[11px] text-gold-champagne">
              {selectedBatch.batchReference} · {selectedBatch.status}
            </p>
            <p>{selectedBatch.schedule}</p>
            <p className="text-ivory/65">{selectedBatch.deliveryMode}</p>
          </div>
        ) : null}

        <div className="glass-panel rounded-3xl p-6 space-y-2.5 text-xs leading-relaxed text-ivory/72">
          <div className="flex items-center gap-2 text-gold-champagne font-medium">
            <ShieldCheck className="h-4 w-4" />
            <span>Manual Admissions Review</span>
          </div>
          <p>
            Applications are never automatically approved or billed online. Once
            submitted, our Enrolment Desk reviews eligibility and contacts you
            to confirm seat allocation.
          </p>
        </div>
      </aside>
    </div>
  );
}
