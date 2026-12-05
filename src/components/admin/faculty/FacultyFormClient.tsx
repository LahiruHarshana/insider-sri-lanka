"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Save, Send, Archive } from "lucide-react";
import type { PublicationStatus } from "@/models/Course";

export interface FacultyCourseOption {
  id: string;
  title: string;
}

export interface FacultyFormInitialData {
  id: string;
  name: string;
  professionalTitle: string;
  academicTitle: string;
  shortBio: string;
  biography: string;
  specialization: string;
  specializations: string[];
  qualifications: string[];
  imageAssetId: string | null;
  portraitUrl: string;
  assignedCourses: string[];
  displayOrder: number;
  publicationStatus: PublicationStatus;
  revision: number;
}

interface FacultyFormClientProps {
  mode: "create" | "edit";
  courses: FacultyCourseOption[];
  initialData?: FacultyFormInitialData;
}

export function FacultyFormClient({
  mode,
  courses,
  initialData,
}: FacultyFormClientProps) {
  const router = useRouter();
  const [name, setName] = useState(initialData?.name ?? "");
  const [academicTitle, setAcademicTitle] = useState(
    initialData?.academicTitle ?? ""
  );
  const [professionalTitle, setProfessionalTitle] = useState(
    initialData?.professionalTitle ?? ""
  );
  const [specialization, setSpecialization] = useState(
    initialData?.specialization ?? ""
  );
  const [specializationsText, setSpecializationsText] = useState(
    (initialData?.specializations ?? []).join(", ")
  );
  const [qualificationsText, setQualificationsText] = useState(
    (initialData?.qualifications ?? []).join("\n")
  );
  const [shortBio, setShortBio] = useState(initialData?.shortBio ?? "");
  const [biography, setBiography] = useState(initialData?.biography ?? "");
  const [portraitUrl, setPortraitUrl] = useState(
    initialData?.portraitUrl ?? ""
  );
  const [imageAssetId, setImageAssetId] = useState(
    initialData?.imageAssetId ?? ""
  );
  const [assignedCourses, setAssignedCourses] = useState<string[]>(
    initialData?.assignedCourses ?? []
  );
  const [displayOrder, setDisplayOrder] = useState(
    String(initialData?.displayOrder ?? 0)
  );
  const [publicationStatus, setPublicationStatus] = useState<PublicationStatus>(
    initialData?.publicationStatus ?? "DRAFT"
  );
  const [revision, setRevision] = useState(initialData?.revision ?? 1);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  function toggleCourse(courseId: string) {
    setAssignedCourses((prev) =>
      prev.includes(courseId)
        ? prev.filter((id) => id !== courseId)
        : [...prev, courseId]
    );
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setNotice(null);

    const specializations = specializationsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const qualifications = qualificationsText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      name: name.trim(),
      academicTitle: academicTitle.trim(),
      professionalTitle: professionalTitle.trim(),
      specialization: specialization.trim(),
      specializations,
      qualifications,
      shortBio: shortBio.trim(),
      biography: biography.trim(),
      portraitUrl: portraitUrl.trim(),
      imageAssetId: imageAssetId.trim() || null,
      assignedCourses,
      displayOrder: Number(displayOrder) || 0,
      ...(mode === "edit" ? { expectedRevision: revision } : {}),
    };

    try {
      const endpoint =
        mode === "create"
          ? "/api/admin/faculty"
          : `/api/admin/faculty/${initialData!.id}`;
      const method = mode === "create" ? "POST" : "PATCH";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as {
        faculty?: { _id?: string; id?: string; revision: number };
        error?: { message?: string };
      };

      if (!res.ok || !json.faculty) {
        setError(json.error?.message ?? "Failed to save faculty profile.");
        return;
      }

      if (mode === "create") {
        const createdId = json.faculty._id ?? json.faculty.id;
        router.push(`/admin/faculty/${createdId}`);
        router.refresh();
        return;
      }

      setRevision(json.faculty.revision);
      setNotice("Faculty profile saved cleanly.");
      router.refresh();
    } catch {
      setError("Network error while saving faculty profile.");
    } finally {
      setSaving(false);
    }
  }

  async function handlePublishAction(action: "publish" | "archive") {
    if (!initialData?.id) return;
    setSaving(true);
    setError(null);
    setNotice(null);

    try {
      const res = await fetch(`/api/admin/faculty/${initialData.id}/${action}`, {
        method: "POST",
      });
      const json = (await res.json()) as {
        faculty?: { publicationStatus: PublicationStatus; revision: number };
        error?: { message?: string };
      };
      if (!res.ok || !json.faculty) {
        setError(json.error?.message ?? `Failed to ${action} faculty profile.`);
        return;
      }
      setPublicationStatus(json.faculty.publicationStatus);
      setRevision(json.faculty.revision);
      setNotice(
        action === "publish"
          ? "Faculty profile published to public website."
          : "Faculty profile archived."
      );
      router.refresh();
    } catch {
      setError(`Network error while attempting to ${action}.`);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/admin/faculty"
          className="inline-flex items-center gap-2 text-sm text-[#B8AED0] hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Faculty
        </Link>

        {mode === "edit" ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-[#D8C39E]/30 bg-[#D8C39E]/10 px-3 py-1 text-xs font-medium text-[#D8C39E]">
              {publicationStatus} • Rev {revision}
            </span>
            {publicationStatus !== "PUBLISHED" ? (
              <button
                type="button"
                disabled={saving}
                onClick={() => handlePublishAction("publish")}
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/35 bg-emerald-500/15 px-3.5 py-2 text-xs font-medium text-emerald-200 hover:bg-emerald-500/25"
              >
                <Send className="h-3.5 w-3.5" />
                Publish
              </button>
            ) : (
              <button
                type="button"
                disabled={saving}
                onClick={() => handlePublishAction("archive")}
                className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/35 bg-amber-500/15 px-3.5 py-2 text-xs font-medium text-amber-200 hover:bg-amber-500/25"
              >
                <Archive className="h-3.5 w-3.5" />
                Archive
              </button>
            )}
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

      <div className="grid gap-6 rounded-2xl border border-white/10 bg-[#1C1232]/85 p-6 md:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#9E92BA]">
            Full Name *
          </label>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Mr. Chinthaka Karunarathne"
            className="w-full rounded-xl border border-white/10 bg-[#140D24] px-3.5 py-2.5 text-sm text-white placeholder-[#6D628B] focus:border-[#D8C39E]/60 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#9E92BA]">
            Academic Title / Role *
          </label>
          <input
            required
            value={academicTitle}
            onChange={(e) => setAcademicTitle(e.target.value)}
            placeholder="e.g. Senior Lecturer — Eco-Tourism & Guiding"
            className="w-full rounded-xl border border-white/10 bg-[#140D24] px-3.5 py-2.5 text-sm text-white placeholder-[#6D628B] focus:border-[#D8C39E]/60 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#9E92BA]">
            Professional Title
          </label>
          <input
            value={professionalTitle}
            onChange={(e) => setProfessionalTitle(e.target.value)}
            placeholder="e.g. Licensed National Tourist Guide Lecturer"
            className="w-full rounded-xl border border-white/10 bg-[#140D24] px-3.5 py-2.5 text-sm text-white placeholder-[#6D628B] focus:border-[#D8C39E]/60 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#9E92BA]">
            Primary Specialization *
          </label>
          <input
            required
            value={specialization}
            onChange={(e) => setSpecialization(e.target.value)}
            placeholder="e.g. Eco-Tourism & Nature Interpretation"
            className="w-full rounded-xl border border-white/10 bg-[#140D24] px-3.5 py-2.5 text-sm text-white placeholder-[#6D628B] focus:border-[#D8C39E]/60 focus:outline-none"
          />
        </div>

        <div className="md:col-span-2">
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#9E92BA]">
            Additional Specializations (comma-separated)
          </label>
          <input
            value={specializationsText}
            onChange={(e) => setSpecializationsText(e.target.value)}
            placeholder="Sustainable Tourism, Field Operations, Wildlife Interpretation"
            className="w-full rounded-xl border border-white/10 bg-[#140D24] px-3.5 py-2.5 text-sm text-white placeholder-[#6D628B] focus:border-[#D8C39E]/60 focus:outline-none"
          />
        </div>

        <div className="md:col-span-2">
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#9E92BA]">
            Short Bio (for cards)
          </label>
          <textarea
            rows={2}
            value={shortBio}
            onChange={(e) => setShortBio(e.target.value)}
            placeholder="Concise 1–2 sentence summary displayed on faculty cards..."
            className="w-full rounded-xl border border-white/10 bg-[#140D24] px-3.5 py-2.5 text-sm text-white placeholder-[#6D628B] focus:border-[#D8C39E]/60 focus:outline-none"
          />
        </div>

        <div className="md:col-span-2">
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#9E92BA]">
            Full Biography
          </label>
          <textarea
            rows={4}
            value={biography}
            onChange={(e) => setBiography(e.target.value)}
            placeholder="Detailed academic and industry background..."
            className="w-full rounded-xl border border-white/10 bg-[#140D24] px-3.5 py-2.5 text-sm text-white placeholder-[#6D628B] focus:border-[#D8C39E]/60 focus:outline-none"
          />
        </div>

        <div className="md:col-span-2">
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#9E92BA]">
            Qualifications (one per line)
          </label>
          <textarea
            rows={3}
            value={qualificationsText}
            onChange={(e) => setQualificationsText(e.target.value)}
            placeholder="M.Sc. in Sustainable Tourism&#10;SLTDA Certified Guide Lecturer"
            className="w-full rounded-xl border border-white/10 bg-[#140D24] px-3.5 py-2.5 text-sm text-white placeholder-[#6D628B] focus:border-[#D8C39E]/60 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#9E92BA]">
            Portrait Image URL
          </label>
          <input
            value={portraitUrl}
            onChange={(e) => setPortraitUrl(e.target.value)}
            placeholder="/images1/... or https://res.cloudinary.com/..."
            className="w-full rounded-xl border border-white/10 bg-[#140D24] px-3.5 py-2.5 text-sm text-white placeholder-[#6D628B] focus:border-[#D8C39E]/60 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#9E92BA]">
              Media Asset ID (optional)
            </label>
            <input
              value={imageAssetId}
              onChange={(e) => setImageAssetId(e.target.value)}
              placeholder="ObjectId"
              className="w-full rounded-xl border border-white/10 bg-[#140D24] px-3.5 py-2.5 font-mono text-sm text-white placeholder-[#6D628B] focus:border-[#D8C39E]/60 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#9E92BA]">
              Display Order
            </label>
            <input
              type="number"
              min={0}
              value={displayOrder}
              onChange={(e) => setDisplayOrder(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#140D24] px-3.5 py-2.5 text-sm text-white focus:border-[#D8C39E]/60 focus:outline-none"
            />
          </div>
        </div>

        <div className="md:col-span-2">
          <label className="mb-2 block text-xs font-medium uppercase tracking-wider text-[#9E92BA]">
            Assigned Courses
          </label>
          {courses.length === 0 ? (
            <p className="text-xs text-[#9E92BA]">
              No courses available yet. Create courses first to assign them.
            </p>
          ) : (
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {courses.map((course) => {
                const checked = assignedCourses.includes(course.id);
                return (
                  <label
                    key={course.id}
                    className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-white/10 bg-[#140D24] px-3 py-2 text-sm text-[#D2C9E8] hover:border-[#D8C39E]/40"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleCourse(course.id)}
                      className="h-4 w-4 rounded border-white/20 bg-[#140D24]"
                    />
                    <span className="truncate">{course.title}</span>
                  </label>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#D8C39E] to-[#BFA376] px-5 py-2.5 text-sm font-semibold text-[#140D24] transition hover:brightness-105 disabled:opacity-50"
        >
          <Save className="h-4 w-4" />
          {saving
            ? "Saving..."
            : mode === "create"
              ? "Create Faculty Profile"
              : "Save Faculty Changes"}
        </button>
      </div>
    </form>
  );
}
