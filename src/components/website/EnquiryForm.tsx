"use client";

import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowUpRight,
  CheckCircle2,
  MessageCircle,
  RotateCcw,
  Info,
  AlertTriangle,
} from "lucide-react";
import { enquirySchema, type EnquiryInput } from "@/lib/validation/enquiry";
import {
  COURSE_SLUG_TO_INQUIRY_LABEL,
  type PublicInquiryLabel,
} from "@/lib/admissions/constants";
import type { PublicFormCourse } from "@/features/courses/public-forms";
import { buildWhatsAppUrl } from "@/content/site";
import { cn } from "@/lib/cn";

interface EnquiryFormProps {
  courses: PublicFormCourse[];
  whatsappNotice: string;
}

function resolveInquiryPayload(
  selection: string,
  courses: PublicFormCourse[]
): { inquiryType: PublicInquiryLabel; courseId: string | null } {
  if (selection === "general") {
    return { inquiryType: "General Course Enquiry", courseId: null };
  }
  if (selection === "hotel-partner") {
    return { inquiryType: "Hotel Partner Early Interest", courseId: null };
  }
  if (selection.startsWith("course:")) {
    const courseId = selection.slice("course:".length);
    const course = courses.find((c) => c.id === courseId);
    const inquiryType =
      (course && COURSE_SLUG_TO_INQUIRY_LABEL[course.slug]) ??
      "General Course Enquiry";
    return { inquiryType, courseId: course ? courseId : null };
  }
  return { inquiryType: "General Course Enquiry", courseId: null };
}

function createIdempotencyKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `enq-${crypto.randomUUID()}`;
  }
  return `enq-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function EnquiryForm({ courses, whatsappNotice }: EnquiryFormProps) {
  const defaultSelection =
    courses.length > 0 ? `course:${courses[0].id}` : "general";
  const [idempotencyKey, setIdempotencyKey] = useState<string>("");
  const [savedEnquiry, setSavedEnquiry] = useState<{
    enquiryReference: string;
    inquiryLabel: string;
    whatsappUrl: string;
    previewText: string;
  } | null>(null);
  const [whatsappSent, setWhatsappSent] = useState(false);
  const awaitingWhatsAppReturn = useRef(false);
  const whatsappOpenedAt = useRef(0);
  const leftPageForWhatsApp = useRef(false);
  const [submitError, setSubmitError] = useState<{
    message: string;
    fallbackWhatsappUrl: string;
  } | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<EnquiryInput>({
    resolver: zodResolver(enquirySchema),
    defaultValues: {
      fullName: "",
      whatsappNumber: "",
      cityDistrict: "",
      inquirySelection: defaultSelection,
      message: "",
    },
  });

  useEffect(() => {
    function finishWhatsAppStep() {
      if (!awaitingWhatsAppReturn.current) return;
      if (document.visibilityState === "hidden") {
        leftPageForWhatsApp.current = true;
        return;
      }
      if (!leftPageForWhatsApp.current) return;
      if (Date.now() - whatsappOpenedAt.current < 800) return;
      awaitingWhatsAppReturn.current = false;
      leftPageForWhatsApp.current = false;
      setWhatsappSent(true);
    }

    document.addEventListener("visibilitychange", finishWhatsAppStep);
    window.addEventListener("focus", finishWhatsAppStep);
    return () => {
      document.removeEventListener("visibilitychange", finishWhatsAppStep);
      window.removeEventListener("focus", finishWhatsAppStep);
    };
  }, []);

  function openWhatsApp(url: string) {
    whatsappOpenedAt.current = Date.now();
    awaitingWhatsAppReturn.current = true;
    window.open(url, "_blank", "noopener,noreferrer");
  }

  async function onSubmit(data: EnquiryInput) {
    setSubmitError(null);
    const { inquiryType, courseId } = resolveInquiryPayload(
      data.inquirySelection,
      courses
    );

    const fallbackLines = [
      "Hello Insider Sri Lanka Hotel Management Institute,",
      "",
      `Enquiry Type: ${inquiryType}`,
      `Full Name: ${data.fullName}`,
      `WhatsApp Number: ${data.whatsappNumber}`,
      `City / District: ${data.cityDistrict}`,
    ];
    if (data.message && data.message.trim().length > 0) {
      fallbackLines.push(`Message: ${data.message.trim()}`);
    }
    const fallbackWhatsappUrl = buildWhatsAppUrl(fallbackLines.join("\n"));

    const activeKey = idempotencyKey || createIdempotencyKey();
    if (!idempotencyKey) {
      setIdempotencyKey(activeKey);
    }

    try {
      const res = await fetch("/api/public/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: data.fullName,
          whatsappNumber: data.whatsappNumber,
          cityDistrict: data.cityDistrict,
          message: data.message,
          inquiryType,
          courseId,
          idempotencyKey: activeKey,
        }),
      });

      const json = (await res.json()) as {
        enquiryReference?: string;
        inquiryLabel?: string;
        whatsapp?: { url: string; previewText: string };
        error?: { message?: string };
      };

      if (!res.ok || !json.enquiryReference) {
        setSubmitError({
          message:
            json.error?.message ??
            "Your enquiry could not be saved right now. Please try again or contact our Enrolment Desk directly on WhatsApp.",
          fallbackWhatsappUrl,
        });
        return;
      }

      const whatsappUrl = json.whatsapp?.url ?? fallbackWhatsappUrl;
      setWhatsappSent(false);
      setSavedEnquiry({
        enquiryReference: json.enquiryReference,
        inquiryLabel: json.inquiryLabel ?? inquiryType,
        whatsappUrl,
        previewText: json.whatsapp?.previewText ?? fallbackLines.join("\n"),
      });
      openWhatsApp(whatsappUrl);
    } catch {
      setSubmitError({
        message:
          "Network error: your enquiry was NOT saved. Please retry or contact our Enrolment Desk directly via WhatsApp.",
        fallbackWhatsappUrl,
      });
    }
  }

  function handleReset() {
    awaitingWhatsAppReturn.current = false;
    leftPageForWhatsApp.current = false;
    setSavedEnquiry(null);
    setWhatsappSent(false);
    setSubmitError(null);
    setIdempotencyKey("");
  }

  if (savedEnquiry && whatsappSent) {
    return (
      <div className="glass-panel-gold rounded-2xl p-6 sm:p-8">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-1 h-5 w-5 shrink-0 text-emerald-300" />
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-gold-champagne">
              Submitted · {savedEnquiry.enquiryReference}
            </p>
            <h3 className="mt-1 font-geist text-2xl text-ivory">
              Thank you for your inquiry
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-ivory/78">
              Reference{" "}
              <span className="font-mono font-semibold text-gold-champagne">
                {savedEnquiry.enquiryReference}
              </span>{" "}
              is recorded with our Enrolment Desk ({savedEnquiry.inquiryLabel}),
              and your WhatsApp message has been sent.
            </p>
          </div>
        </div>

        <pre className="mt-5 whitespace-pre-wrap rounded-xl border border-white/12 bg-forest-night/70 p-4 font-sans text-xs leading-relaxed text-ivory/85">
          {savedEnquiry.previewText}
        </pre>

        <div className="mt-6 flex flex-wrap items-center gap-3.5">
          <a
            href={savedEnquiry.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-gold px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-forest-night transition-transform hover:scale-[1.03] hover:bg-gold-champagne focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
          >
            <span>Open WhatsApp again</span>
            <ArrowUpRight className="h-4 w-4" />
          </a>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-5 py-3 text-xs font-medium text-ivory/85 transition-colors hover:bg-white/10"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Submit Another Enquiry</span>
          </button>
        </div>
      </div>
    );
  }

  if (savedEnquiry) {
    return (
      <div className="glass-panel-gold rounded-2xl p-6 sm:p-8">
        <div className="flex items-start gap-3">
          <MessageCircle className="mt-1 h-5 w-5 shrink-0 text-gold" />
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-gold-champagne">
              Enquiry saved · send WhatsApp
            </p>
            <h3 className="mt-1 font-geist text-2xl text-ivory">
              Send the WhatsApp message to finish
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-ivory/78">
              Reference{" "}
              <span className="font-mono font-semibold text-gold-champagne">
                {savedEnquiry.enquiryReference}
              </span>{" "}
              is saved. Send the prepared message in WhatsApp, then return to
              this page. The thank-you confirmation appears only after that
              step is finished.
            </p>
          </div>
        </div>

        <pre className="mt-5 whitespace-pre-wrap rounded-xl border border-white/12 bg-forest-night/70 p-4 font-sans text-xs leading-relaxed text-ivory/85">
          {savedEnquiry.previewText}
        </pre>

        <div className="mt-6 flex flex-wrap items-center gap-3.5">
          <button
            type="button"
            onClick={() => openWhatsApp(savedEnquiry.whatsappUrl)}
            className="inline-flex items-center gap-2 rounded-full bg-gold px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-forest-night transition-transform hover:scale-[1.03] hover:bg-gold-champagne focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
          >
            <span>Send on WhatsApp</span>
            <ArrowUpRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-5 py-3 text-xs font-medium text-ivory/85 transition-colors hover:bg-white/10"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Start again</span>
          </button>
        </div>
      </div>
    );
  }

  const inputBase =
    "min-h-12 w-full rounded-xl border bg-forest-night/60 px-4 py-3 text-base text-ivory placeholder:text-ivory/35 transition-colors focus:outline-none focus:ring-2 focus:ring-gold/70";

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="glass-panel rounded-2xl p-6 sm:p-8 space-y-5"
    >
      {submitError ? (
        <div
          role="alert"
          className="rounded-xl border border-rose-400/35 bg-rose-500/10 p-4 text-xs leading-relaxed text-rose-100"
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" />
            <div className="space-y-2.5">
              <p className="font-medium text-white">Enquiry Not Saved</p>
              <p>{submitError.message}</p>
              <a
                href={submitError.fallbackWhatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-gold/15 px-3.5 py-1.5 text-[11px] font-medium text-gold-champagne hover:bg-gold/25"
              >
                <span>Open WhatsApp as Alternative</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      ) : null}

      <div className="grid gap-5 sm:grid-cols-2">
        {/* Full Name */}
        <div>
          <label
            htmlFor="fullName"
            className="mb-1.5 block text-xs font-medium text-ivory/90"
          >
            Full Name <span className="text-gold">*</span>
          </label>
          <input
            id="fullName"
            type="text"
            autoComplete="name"
            placeholder="e.g., Kavinda Perera"
            aria-invalid={Boolean(errors.fullName)}
            aria-describedby={errors.fullName ? "fullName-error" : undefined}
            className={cn(
              inputBase,
              errors.fullName ? "border-red-400/70" : "border-white/15"
            )}
            {...register("fullName")}
          />
          {errors.fullName && (
            <p id="fullName-error" className="mt-1.5 text-xs text-red-300">
              {errors.fullName.message}
            </p>
          )}
        </div>

        {/* WhatsApp Number */}
        <div>
          <label
            htmlFor="whatsappNumber"
            className="mb-1.5 block text-xs font-medium text-ivory/90"
          >
            WhatsApp Number <span className="text-gold">*</span>
          </label>
          <input
            id="whatsappNumber"
            type="tel"
            autoComplete="tel"
            placeholder="e.g., +94 71 234 5678"
            aria-invalid={Boolean(errors.whatsappNumber)}
            aria-describedby={
              errors.whatsappNumber ? "whatsappNumber-error" : undefined
            }
            className={cn(
              inputBase,
              errors.whatsappNumber ? "border-red-400/70" : "border-white/15"
            )}
            {...register("whatsappNumber")}
          />
          {errors.whatsappNumber && (
            <p
              id="whatsappNumber-error"
              className="mt-1.5 text-xs text-red-300"
            >
              {errors.whatsappNumber.message}
            </p>
          )}
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        {/* City / District */}
        <div>
          <label
            htmlFor="cityDistrict"
            className="mb-1.5 block text-xs font-medium text-ivory/90"
          >
            City / District <span className="text-gold">*</span>
          </label>
          <input
            id="cityDistrict"
            type="text"
            placeholder="e.g., Bandarawela / Badulla"
            aria-invalid={Boolean(errors.cityDistrict)}
            aria-describedby={
              errors.cityDistrict ? "cityDistrict-error" : undefined
            }
            className={cn(
              inputBase,
              errors.cityDistrict ? "border-red-400/70" : "border-white/15"
            )}
            {...register("cityDistrict")}
          />
          {errors.cityDistrict && (
            <p id="cityDistrict-error" className="mt-1.5 text-xs text-red-300">
              {errors.cityDistrict.message}
            </p>
          )}
        </div>

        {/* Course / inquiry topic */}
        <div>
          <label
            htmlFor="inquirySelection"
            className="mb-1.5 block text-xs font-medium text-ivory/90"
          >
            Course / Inquiry <span className="text-gold">*</span>
          </label>
          <select
            id="inquirySelection"
            aria-invalid={Boolean(errors.inquirySelection)}
            aria-describedby={
              errors.inquirySelection ? "inquirySelection-error" : undefined
            }
            className={cn(
              inputBase,
              errors.inquirySelection ? "border-red-400/70" : "border-white/15"
            )}
            {...register("inquirySelection")}
          >
            {courses.map((course) => (
              <option
                key={course.id}
                value={`course:${course.id}`}
                className="bg-forest-night text-ivory"
              >
                {course.title}
              </option>
            ))}
            <option value="general" className="bg-forest-night text-ivory">
              General Course Enquiry
            </option>
            <option value="hotel-partner" className="bg-forest-night text-ivory">
              Hotel Partner Early Interest
            </option>
          </select>
          {errors.inquirySelection && (
            <p
              id="inquirySelection-error"
              className="mt-1.5 text-xs text-red-300"
            >
              {errors.inquirySelection.message}
            </p>
          )}
        </div>
      </div>

      {/* Optional Message */}
      <div>
        <label
          htmlFor="message"
          className="mb-1.5 block text-xs font-medium text-ivory/90"
        >
          Message <span className="text-ivory/45">(Optional)</span>
        </label>
        <textarea
          id="message"
          rows={3}
          placeholder="Share any questions regarding schedule, fees, or campus visits..."
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? "message-error" : undefined}
          className={cn(
            inputBase,
            errors.message ? "border-red-400/70" : "border-white/15"
          )}
          {...register("message")}
        />
        {errors.message && (
          <p id="message-error" className="mt-1.5 text-xs text-red-300">
            {errors.message.message}
          </p>
        )}
      </div>

      <div className="flex items-start gap-2.5 rounded-xl border border-white/10 bg-white/[0.03] p-3.5 text-xs text-ivory/65">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
        <p>
          Your enquiry is saved first, then sent on WhatsApp. The thank-you
          confirmation appears after you return from sending that message. (
          {whatsappNotice})
        </p>
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-gold px-6 py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-forest-night shadow-[0_8px_24px_-6px_rgba(200,162,75,0.4)] transition-all hover:bg-gold-champagne focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold disabled:opacity-60 sm:w-auto"
      >
        <MessageCircle className="h-4 w-4" />
        <span>{isSubmitting ? "Submitting..." : "Submit Enquiry"}</span>
      </button>
    </form>
  );
}
