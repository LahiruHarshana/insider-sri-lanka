"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Save, Send, EyeOff, Archive, AlertCircle, CheckCircle2 } from "lucide-react";
import type {
  CurriculumType,
  FeeDisplayMode,
  ICourseLevel,
  ICourseModule,
  PublicationStatus,
} from "@/models/Course";
import { CurriculumEditor } from "@/components/admin/courses/CurriculumEditor";

export interface CourseFormInitial {
  id?: string;
  revision?: number;
  publicationStatus?: PublicationStatus;
  title: string;
  slug: string;
  shortDescription: string;
  description: string;
  academicDivision: string;
  durationValue: number | null;
  durationUnit: string;
  duration: string;
  lectureHours: string;
  deliveryMode: string;
  targetAudience: string;
  scheduleDays: string;
  sessionStartTime: string;
  sessionEndTime: string;
  timezone: string;
  schedule: string;
  feeDisplayMode: FeeDisplayMode;
  feeAmount: number | null;
  feeDescription: string;
  curriculumType: CurriculumType;
  modules: ICourseModule[];
  levels: ICourseLevel[];
  facultyRefs: string[];
  imageAssetId: string | null;
  imageUrl: string;
  featured: boolean;
  displayOrder: number;
  seoTitle: string;
  seoDescription: string;
}

interface OptionItem {
  id: string;
  label: string;
}

interface CourseFormClientProps {
  initial: CourseFormInitial;
  facultyOptions: OptionItem[];
  mediaOptions: OptionItem[];
}

export function CourseFormClient({
  initial,
  facultyOptions,
  mediaOptions,
}: CourseFormClientProps) {
  const router = useRouter();
  const [form, setForm] = useState<CourseFormInitial>(initial);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (dirty) {
        e.preventDefault();
      }
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  function updateField<K extends keyof CourseFormInitial>(
    key: K,
    value: CourseFormInitial[K]
  ) {
    setDirty(true);
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    const isNew = !form.id;
    const url = isNew ? "/api/admin/courses" : `/api/admin/courses/${form.id}`;
    const method = isNew ? "POST" : "PATCH";
    const payload = isNew ? form : { ...form, expectedRevision: form.revision ?? 1 };

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as {
        course?: { _id: string; revision: number };
        error?: { message?: string };
      };
      if (!res.ok || !json.course) {
        setFeedback({
          type: "error",
          text: json.error?.message ?? "Failed to save course.",
        });
        return;
      }

      setDirty(false);
      if (isNew) {
        router.replace(`/admin/courses/${json.course._id}`);
      } else {
        setForm((prev) => ({ ...prev, revision: json.course!.revision }));
        setFeedback({
          type: "success",
          text: `Draft saved (Revision ${json.course.revision}).`,
        });
      }
    } catch {
      setFeedback({ type: "error", text: "Network error while saving." });
    } finally {
      setSaving(false);
    }
  }

  async function runStatusAction(action: "publish" | "unpublish" | "archive") {
    if (!form.id) return;
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/courses/${form.id}/${action}`, {
        method: "POST",
      });
      const json = (await res.json()) as {
        course?: { publicationStatus: PublicationStatus; revision: number };
        error?: { message?: string };
      };
      if (!res.ok || !json.course) {
        setFeedback({
          type: "error",
          text: json.error?.message ?? `Failed to ${action}.`,
        });
        return;
      }
      setForm((prev) => ({
        ...prev,
        publicationStatus: json.course!.publicationStatus,
        revision: json.course!.revision,
      }));
      setFeedback({
        type: "success",
        text: `Course status updated to ${json.course.publicationStatus}.`,
      });
    } catch {
      setFeedback({ type: "error", text: "Network error." });
    } finally {
      setSaving(false);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-[#46266e]/20 bg-[#f7f3fa]/50 px-3.5 py-2.5 text-sm text-[#1d1230] focus:outline-none focus:ring-2 focus:ring-[#7145a0]";

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {feedback && (
        <div
          role="status"
          className={`flex items-center gap-2 rounded-xl border p-3.5 text-xs ${
            feedback.type === "success"
              ? "border-emerald-300 bg-emerald-50 text-emerald-900"
              : "border-red-300 bg-red-50 text-red-900"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="h-4 w-4" />
          ) : (
            <AlertCircle className="h-4 w-4" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#46266e]/15 bg-white p-4">
        <div className="text-xs text-[#5a4875]">
          Status:{" "}
          <strong className="text-[#46266e]">
            {form.publicationStatus ?? "DRAFT"}
          </strong>
          {form.revision ? ` · Revision ${form.revision}` : ""}
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#46266e] px-5 py-2 text-xs font-medium text-[#f7f3fa] hover:bg-[#7145a0] disabled:opacity-60"
          >
            <Save className="h-3.5 w-3.5" />
            <span>{saving ? "Saving..." : "Save Draft"}</span>
          </button>
          {form.id && form.publicationStatus !== "PUBLISHED" && (
            <button
              type="button"
              onClick={() => runStatusAction("publish")}
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#d8b875] px-5 py-2 text-xs font-medium text-[#140d24] hover:brightness-105"
            >
              <Send className="h-3.5 w-3.5" />
              <span>Publish</span>
            </button>
          )}
          {form.id && form.publicationStatus === "PUBLISHED" && (
            <button
              type="button"
              onClick={() => runStatusAction("unpublish")}
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#46266e]/25 px-4 py-2 text-xs font-medium text-[#1d1230] hover:bg-[#eee8f3]"
            >
              <EyeOff className="h-3.5 w-3.5" />
              <span>Unpublish</span>
            </button>
          )}
          {form.id && form.publicationStatus !== "ARCHIVED" && (
            <button
              type="button"
              onClick={() => runStatusAction("archive")}
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-full border border-red-200 px-4 py-2 text-xs font-medium text-red-700 hover:bg-red-50"
            >
              <Archive className="h-3.5 w-3.5" />
              <span>Archive</span>
            </button>
          )}
        </div>
      </div>

      {/* Basic Info */}
      <div className="rounded-2xl border border-[#46266e]/15 bg-white p-6 space-y-4">
        <h2 className="font-geist text-lg font-medium text-[#1d1230]">
          Basic Information
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-[#1d1230]">
              Course Title *
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => updateField("title", e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#1d1230]">
              URL Slug *
            </label>
            <input
              type="text"
              required
              value={form.slug}
              onChange={(e) => updateField("slug", e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#1d1230]">
              Academic Division *
            </label>
            <input
              type="text"
              required
              value={form.academicDivision}
              onChange={(e) => updateField("academicDivision", e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#1d1230]">
              Course Image (Cloudinary Asset)
            </label>
            <select
              value={form.imageAssetId ?? ""}
              onChange={(e) =>
                updateField("imageAssetId", e.target.value || null)
              }
              className={inputClass}
            >
              <option value="">Use default / placeholder image</option>
              {mediaOptions.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-[#1d1230]">
            Full Description *
          </label>
          <textarea
            rows={3}
            required
            value={form.description}
            onChange={(e) => updateField("description", e.target.value)}
            className={inputClass}
          />
        </div>

        <div className="flex flex-wrap items-center gap-6">
          <label className="inline-flex items-center gap-2 text-xs font-medium text-[#1d1230]">
            <input
              type="checkbox"
              checked={form.featured}
              onChange={(e) => updateField("featured", e.target.checked)}
            />
            <span>Featured on Home Page</span>
          </label>
          <div className="flex items-center gap-2">
            <label className="text-xs font-medium text-[#1d1230]">
              Display Order
            </label>
            <input
              type="number"
              min={0}
              value={form.displayOrder}
              onChange={(e) =>
                updateField("displayOrder", Number(e.target.value) || 0)
              }
              className="w-20 rounded-xl border border-[#46266e]/20 px-3 py-1.5 text-xs text-[#1d1230]"
            />
          </div>
        </div>
      </div>

      {/* Structure, Schedule & Pricing */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#46266e]/15 bg-white p-6 space-y-4">
          <h2 className="font-geist text-lg font-medium text-[#1d1230]">
            Structure &amp; Schedule (Asia/Colombo)
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#1d1230]">
                Duration Label *
              </label>
              <input
                type="text"
                required
                value={form.duration}
                onChange={(e) => updateField("duration", e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#1d1230]">
                Lecture Hours
              </label>
              <input
                type="text"
                value={form.lectureHours}
                onChange={(e) => updateField("lectureHours", e.target.value)}
                className={inputClass}
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#1d1230]">
              Standard Schedule *
            </label>
            <input
              type="text"
              required
              value={form.schedule}
              onChange={(e) => updateField("schedule", e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#1d1230]">
              Delivery Mode
            </label>
            <input
              type="text"
              value={form.deliveryMode}
              onChange={(e) => updateField("deliveryMode", e.target.value)}
              className={inputClass}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-[#46266e]/15 bg-white p-6 space-y-4">
          <h2 className="font-geist text-lg font-medium text-[#1d1230]">
            Pricing (LKR) &amp; Faculty
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#1d1230]">
                Fee Display Mode
              </label>
              <select
                value={form.feeDisplayMode}
                onChange={(e) =>
                  updateField(
                    "feeDisplayMode",
                    e.target.value as FeeDisplayMode
                  )
                }
                className={inputClass}
              >
                <option value="FIXED_PRICE">Fixed Price (LKR)</option>
                <option value="ENQUIRE_FOR_FEE">Enquire for Fee</option>
                <option value="NOT_CONFIRMED">Not Confirmed</option>
              </select>
            </div>
            {form.feeDisplayMode === "FIXED_PRICE" && (
              <div>
                <label className="mb-1 block text-xs font-medium text-[#1d1230]">
                  Course Fee (LKR)
                </label>
                <input
                  type="number"
                  min={1}
                  value={form.feeAmount ?? ""}
                  onChange={(e) =>
                    updateField(
                      "feeAmount",
                      e.target.value ? Number(e.target.value) : null
                    )
                  }
                  className={inputClass}
                />
              </div>
            )}
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#1d1230]">
              Custom Fee Label (optional)
            </label>
            <input
              type="text"
              value={form.feeDescription}
              onChange={(e) => updateField("feeDescription", e.target.value)}
              placeholder="e.g., Level 1: Rs. 6,000"
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#1d1230]">
              Assigned Faculty
            </label>
            <div className="flex flex-wrap gap-2">
              {facultyOptions.length === 0 ? (
                <p className="text-xs text-[#5a4875]">
                  No faculty records loaded yet.
                </p>
              ) : (
                facultyOptions.map((fac) => {
                  const checked = form.facultyRefs.includes(fac.id);
                  return (
                    <label
                      key={fac.id}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#46266e]/20 px-3 py-1 text-xs text-[#1d1230]"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) => {
                          if (e.target.checked) {
                            updateField("facultyRefs", [
                              ...form.facultyRefs,
                              fac.id,
                            ]);
                          } else {
                            updateField(
                              "facultyRefs",
                              form.facultyRefs.filter((id) => id !== fac.id)
                            );
                          }
                        }}
                      />
                      <span>{fac.label}</span>
                    </label>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Dynamic Curriculum Builder */}
      <CurriculumEditor
        curriculumType={form.curriculumType}
        onChangeType={(next) => updateField("curriculumType", next)}
        modules={form.modules}
        onChangeModules={(next) => updateField("modules", next)}
        levels={form.levels}
        onChangeLevels={(next) => updateField("levels", next)}
      />

      {/* SEO */}
      <div className="rounded-2xl border border-[#46266e]/15 bg-white p-6 space-y-4">
        <h2 className="font-geist text-lg font-medium text-[#1d1230]">
          SEO Metadata
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <input
            type="text"
            placeholder="Meta Title"
            value={form.seoTitle}
            onChange={(e) => updateField("seoTitle", e.target.value)}
            className={inputClass}
          />
          <input
            type="text"
            placeholder="Meta Description"
            value={form.seoDescription}
            onChange={(e) => updateField("seoDescription", e.target.value)}
            className={inputClass}
          />
        </div>
      </div>
    </form>
  );
}
