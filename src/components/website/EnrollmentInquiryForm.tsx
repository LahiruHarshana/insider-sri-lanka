"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import {
  ArrowUpRight,
  CheckCircle2,
  MessageCircle,
  RotateCcw,
  Upload,
  AlertTriangle,
  Info,
} from "lucide-react";
import { buildEnrollmentInquiryWhatsAppMessage } from "@/lib/admissions/whatsapp";
import { buildWhatsAppUrl } from "@/content/site";
import { assertPaymentSlipFile } from "@/lib/validation/payment-slip";
import type { PublicFormCourse } from "@/features/courses/public-forms";
import { cn } from "@/lib/cn";

interface EnrollmentInquiryFormProps {
  courses: PublicFormCourse[];
  dbConfigured: boolean;
  cloudinaryConfigured: boolean;
  initialCourseSlug?: string;
  whatsappNotice: string;
}

function createIdempotencyKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `enr-${crypto.randomUUID()}`;
  }
  return `enr-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function EnrollmentInquiryForm({
  courses,
  dbConfigured,
  cloudinaryConfigured,
  initialCourseSlug,
  whatsappNotice,
}: EnrollmentInquiryFormProps) {
  const defaultCourseId = useMemo(() => {
    if (initialCourseSlug) {
      const match = courses.find((c) => c.slug === initialCourseSlug);
      if (match) return match.id;
    }
    return courses[0]?.id ?? "";
  }, [courses, initialCourseSlug]);

  const [idempotencyKey, setIdempotencyKey] = useState("");
  const [fullName, setFullName] = useState("");
  const [age, setAge] = useState("");
  const [employment, setEmployment] = useState("");
  const [courseId, setCourseId] = useState(defaultCourseId);
  const [notes, setNotes] = useState("");
  const [paymentFile, setPaymentFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [savedInquiry, setSavedInquiry] = useState<{
    referenceCode: string;
    courseTitle: string;
    whatsappUrl: string;
    previewText: string;
  } | null>(null);
  const [whatsappSent, setWhatsappSent] = useState(false);

  const awaitingWhatsAppReturn = useRef(false);
  const whatsappOpenedAt = useRef(0);
  const leftPageForWhatsApp = useRef(false);

  useEffect(() => {
    setCourseId(defaultCourseId);
  }, [defaultCourseId]);

  useEffect(() => {
    if (!paymentFile) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(paymentFile);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [paymentFile]);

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

  function handleReset() {
    awaitingWhatsAppReturn.current = false;
    leftPageForWhatsApp.current = false;
    setSavedInquiry(null);
    setWhatsappSent(false);
    setSubmitError(null);
    setFieldErrors({});
    setIdempotencyKey("");
    setPaymentFile(null);
  }

  function validateClient(): boolean {
    const errors: Record<string, string> = {};
    if (fullName.trim().length < 2) {
      errors.fullName = "Please enter your full name";
    }
    const ageNum = Number(age);
    if (!Number.isInteger(ageNum) || ageNum < 15 || ageNum > 80) {
      errors.age = "Please enter a valid age (15–80)";
    }
    if (employment.trim().length < 2) {
      errors.employment = "Please enter your employment or occupation";
    }
    if (!courseId) {
      errors.courseId = "Please select a programme";
    }
    if (!paymentFile) {
      errors.paymentSlip = "Please upload your payment slip image";
    } else {
      try {
        assertPaymentSlipFile(paymentFile);
      } catch (err) {
        errors.paymentSlip =
          err instanceof Error ? err.message : "Invalid payment slip image";
      }
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (submitting) return;
    setSubmitError(null);
    if (!validateClient()) return;

    if (!dbConfigured || !cloudinaryConfigured) {
      setSubmitError(
        "Online enrollment is temporarily unavailable. Please contact our Enrolment Desk via WhatsApp."
      );
      return;
    }

    const selectedCourse = courses.find((c) => c.id === courseId);
    const fallbackPreview = buildEnrollmentInquiryWhatsAppMessage({
      fullName: fullName.trim(),
      age: Number(age),
      employment: employment.trim(),
      courseTitle: selectedCourse?.title ?? "Programme",
      notes,
      paymentSlipUrl: "(payment slip link)",
    });
    const fallbackWhatsappUrl = buildWhatsAppUrl(fallbackPreview);

    const activeKey = idempotencyKey || createIdempotencyKey();
    if (!idempotencyKey) setIdempotencyKey(activeKey);

    setSubmitting(true);
    try {
      const uploadForm = new FormData();
      uploadForm.append("file", paymentFile as File);

      const uploadRes = await fetch(
        "/api/public/enrollment-inquiries/payment-slip",
        { method: "POST", body: uploadForm }
      );
      const uploadJson = (await uploadRes.json()) as {
        secureUrl?: string;
        publicId?: string;
        error?: { message?: string };
      };

      if (!uploadRes.ok || !uploadJson.secureUrl) {
        setSubmitError(
          uploadJson.error?.message ??
            "Payment slip upload failed. Your inquiry was not saved."
        );
        return;
      }

      const saveRes = await fetch("/api/public/enrollment-inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          age: Number(age),
          employment: employment.trim(),
          courseId,
          paymentSlipUrl: uploadJson.secureUrl,
          paymentSlipPublicId: uploadJson.publicId ?? "",
          notes: notes.trim(),
          idempotencyKey: activeKey,
        }),
      });

      const saveJson = (await saveRes.json()) as {
        referenceCode?: string;
        courseTitle?: string;
        whatsapp?: { url: string; previewText: string };
        error?: { message?: string };
      };

      if (!saveRes.ok || !saveJson.referenceCode) {
        setSubmitError(
          saveJson.error?.message ??
            "Your enrollment inquiry could not be saved. Please try again."
        );
        return;
      }

      const whatsappUrl = saveJson.whatsapp?.url ?? fallbackWhatsappUrl;
      setWhatsappSent(false);
      setSavedInquiry({
        referenceCode: saveJson.referenceCode,
        courseTitle: saveJson.courseTitle ?? selectedCourse?.title ?? "",
        whatsappUrl,
        previewText:
          saveJson.whatsapp?.previewText ?? fallbackPreview.replace(
            "(payment slip link)",
            uploadJson.secureUrl
          ),
      });
      openWhatsApp(whatsappUrl);
    } catch {
      setSubmitError(
        "Network error: your enrollment inquiry was NOT saved. Please retry."
      );
    } finally {
      setSubmitting(false);
    }
  }

  const inputBase =
    "min-h-12 w-full rounded-xl border bg-forest-night/60 px-4 py-3 text-base text-ivory placeholder:text-ivory/35 transition-colors focus:outline-none focus:ring-2 focus:ring-gold/70";

  if (!dbConfigured || !cloudinaryConfigured || courses.length === 0) {
    return (
      <div
        role="alert"
        className="glass-panel rounded-2xl border border-amber-400/30 bg-amber-500/10 p-6 text-sm leading-relaxed text-amber-50"
      >
        <div className="flex items-start gap-2.5">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <p className="font-medium">Enrollment form unavailable</p>
            <p className="mt-2 text-amber-100/90">
              Online enrollment with payment slip upload requires a configured
              database and Cloudinary. Please contact our Enrolment Desk on
              WhatsApp or use the{" "}
              <a href="/contact" className="underline text-gold-champagne">
                Contact
              </a>{" "}
              page for general enquiries.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (savedInquiry && whatsappSent) {
    return (
      <div className="glass-panel-gold rounded-2xl p-6 sm:p-8">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-1 h-5 w-5 shrink-0 text-emerald-300" />
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-gold-champagne">
              Submitted · {savedInquiry.referenceCode}
            </p>
            <h3 className="mt-1 font-geist text-2xl text-ivory">
              Thank you for your inquiry
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-ivory/78">
              Your enrollment inquiry for {savedInquiry.courseTitle} is recorded
              and your WhatsApp message has been sent.
            </p>
          </div>
        </div>
        <pre className="mt-5 whitespace-pre-wrap rounded-xl border border-white/12 bg-forest-night/70 p-4 font-sans text-xs leading-relaxed text-ivory/85">
          {savedInquiry.previewText}
        </pre>
        <div className="mt-6 flex flex-wrap gap-3.5">
          <a
            href={savedInquiry.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-gold px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-forest-night"
          >
            <span>Open WhatsApp again</span>
            <ArrowUpRight className="h-4 w-4" />
          </a>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-5 py-3 text-xs font-medium text-ivory/85"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Submit another inquiry</span>
          </button>
        </div>
      </div>
    );
  }

  if (savedInquiry) {
    return (
      <div className="glass-panel-gold rounded-2xl p-6 sm:p-8">
        <div className="flex items-start gap-3">
          <MessageCircle className="mt-1 h-5 w-5 shrink-0 text-gold" />
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-gold-champagne">
              Inquiry saved · send WhatsApp
            </p>
            <h3 className="mt-1 font-geist text-2xl text-ivory">
              Send the WhatsApp message to finish
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-ivory/78">
              Reference {savedInquiry.referenceCode} is saved. Send the message
              in WhatsApp, then return here for confirmation.
            </p>
          </div>
        </div>
        <pre className="mt-5 whitespace-pre-wrap rounded-xl border border-white/12 bg-forest-night/70 p-4 font-sans text-xs leading-relaxed text-ivory/85">
          {savedInquiry.previewText}
        </pre>
        <div className="mt-6 flex flex-wrap gap-3.5">
          <button
            type="button"
            onClick={() => openWhatsApp(savedInquiry.whatsappUrl)}
            className="inline-flex items-center gap-2 rounded-full bg-gold px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-forest-night"
          >
            <span>Send on WhatsApp</span>
            <ArrowUpRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-5 py-3 text-xs font-medium text-ivory/85"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Start again</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      id="enquiry"
      onSubmit={handleSubmit}
      noValidate
      className="glass-panel rounded-2xl p-6 sm:p-8 space-y-5"
    >
      {submitError ? (
        <div
          role="alert"
          className="rounded-xl border border-rose-400/35 bg-rose-500/10 p-4 text-xs text-rose-100"
        >
          {submitError}
        </div>
      ) : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="enr-fullName" className="mb-1.5 block text-xs font-medium text-ivory/90">
            Full Name <span className="text-gold">*</span>
          </label>
          <input
            id="enr-fullName"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className={cn(inputBase, fieldErrors.fullName ? "border-red-400/70" : "border-white/15")}
          />
          {fieldErrors.fullName ? (
            <p className="mt-1.5 text-xs text-red-300">{fieldErrors.fullName}</p>
          ) : null}
        </div>
        <div>
          <label htmlFor="enr-age" className="mb-1.5 block text-xs font-medium text-ivory/90">
            Age <span className="text-gold">*</span>
          </label>
          <input
            id="enr-age"
            type="number"
            min={15}
            max={80}
            value={age}
            onChange={(e) => setAge(e.target.value)}
            className={cn(inputBase, fieldErrors.age ? "border-red-400/70" : "border-white/15")}
          />
          {fieldErrors.age ? (
            <p className="mt-1.5 text-xs text-red-300">{fieldErrors.age}</p>
          ) : null}
        </div>
      </div>

      <div>
        <label htmlFor="enr-employment" className="mb-1.5 block text-xs font-medium text-ivory/90">
          Employment <span className="text-gold">*</span>
        </label>
        <input
          id="enr-employment"
          value={employment}
          onChange={(e) => setEmployment(e.target.value)}
          placeholder="Current role or occupation"
          className={cn(inputBase, fieldErrors.employment ? "border-red-400/70" : "border-white/15")}
        />
        {fieldErrors.employment ? (
          <p className="mt-1.5 text-xs text-red-300">{fieldErrors.employment}</p>
        ) : null}
      </div>

      <div>
        <label htmlFor="enr-course" className="mb-1.5 block text-xs font-medium text-ivory/90">
          Course <span className="text-gold">*</span>
        </label>
        <select
          id="enr-course"
          value={courseId}
          onChange={(e) => setCourseId(e.target.value)}
          className={cn(inputBase, fieldErrors.courseId ? "border-red-400/70" : "border-white/15")}
        >
          {courses.map((course) => (
            <option key={course.id} value={course.id} className="bg-forest-night">
              {course.title}
            </option>
          ))}
        </select>
        {fieldErrors.courseId ? (
          <p className="mt-1.5 text-xs text-red-300">{fieldErrors.courseId}</p>
        ) : null}
      </div>

      <div>
        <label htmlFor="enr-slip" className="mb-1.5 block text-xs font-medium text-ivory/90">
          Payment Slip Upload <span className="text-gold">*</span>
        </label>
        <label
          htmlFor="enr-slip"
          className={cn(
            "flex min-h-28 cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed bg-forest-night/50 px-4 py-6 text-center text-xs text-ivory/70",
            fieldErrors.paymentSlip ? "border-red-400/70" : "border-white/20"
          )}
        >
          <Upload className="h-5 w-5 text-gold" />
          <span>{paymentFile ? paymentFile.name : "Select JPEG, PNG, or WebP (max 5 MB)"}</span>
          <input
            id="enr-slip"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            onChange={(e) => setPaymentFile(e.target.files?.[0] ?? null)}
          />
        </label>
        {previewUrl ? (
          <div className="relative mt-3 aspect-[4/3] max-w-xs overflow-hidden rounded-xl border border-white/15">
            <Image
              src={previewUrl}
              alt="Payment slip preview"
              fill
              className="object-cover"
              unoptimized
            />
          </div>
        ) : null}
        {fieldErrors.paymentSlip ? (
          <p className="mt-1.5 text-xs text-red-300">{fieldErrors.paymentSlip}</p>
        ) : null}
      </div>

      <div>
        <label htmlFor="enr-notes" className="mb-1.5 block text-xs font-medium text-ivory/90">
          Notes <span className="text-ivory/45">(Optional)</span>
        </label>
        <textarea
          id="enr-notes"
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className={cn(inputBase, "border-white/15")}
        />
      </div>

      <div className="flex items-start gap-2.5 rounded-xl border border-white/10 bg-white/[0.03] p-3.5 text-xs text-ivory/65">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
        <p>
          Your payment slip uploads first, then the inquiry is saved and sent on
          WhatsApp. The thank-you confirmation appears after you return from
          sending that message. ({whatsappNotice})
        </p>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-gold px-6 py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-forest-night disabled:opacity-60 sm:w-auto"
      >
        <MessageCircle className="h-4 w-4" />
        <span>{submitting ? "Submitting..." : "Submit Enrollment Inquiry"}</span>
      </button>
    </form>
  );
}