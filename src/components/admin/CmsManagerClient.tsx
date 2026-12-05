"use client";

import { useState } from "react";
import { Save, Send, Eye, CheckCircle2, AlertCircle } from "lucide-react";
import { cn } from "@/lib/cn";

export interface CmsPageSummary {
  slug: string;
  title: string;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  revision: number;
  publishedAt: string | null;
  draft: Record<string, unknown>;
}

interface CmsManagerClientProps {
  initialPages: CmsPageSummary[];
}

export function CmsManagerClient({ initialPages }: CmsManagerClientProps) {
  const [pages, setPages] = useState<CmsPageSummary[]>(initialPages);
  const [selectedSlug, setSelectedSlug] = useState<string>(
    initialPages[0]?.slug ?? "home"
  );

  const activePage =
    pages.find((p) => p.slug === selectedSlug) ?? initialPages[0];

  const [title, setTitle] = useState(activePage?.title ?? "");
  const [seoTitle, setSeoTitle] = useState(
    String((activePage?.draft?.seoTitle as string | undefined) ?? "")
  );
  const [seoDescription, setSeoDescription] = useState(
    String((activePage?.draft?.seoDescription as string | undefined) ?? "")
  );
  const [draftJson, setDraftJson] = useState(
    JSON.stringify(activePage?.draft ?? {}, null, 2)
  );
  const [previewOpen, setPreviewOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  function selectPage(slug: string) {
    const next = pages.find((p) => p.slug === slug);
    if (!next) return;
    setSelectedSlug(slug);
    setTitle(next.title);
    setSeoTitle(String((next.draft?.seoTitle as string | undefined) ?? ""));
    setSeoDescription(
      String((next.draft?.seoDescription as string | undefined) ?? "")
    );
    setDraftJson(JSON.stringify(next.draft ?? {}, null, 2));
    setFeedback(null);
  }

  async function handleSaveDraft() {
    setFeedback(null);
    let parsedDraft: Record<string, unknown>;
    try {
      parsedDraft = JSON.parse(draftJson) as Record<string, unknown>;
    } catch {
      setFeedback({
        type: "error",
        text: "Draft content must be valid JSON.",
      });
      return;
    }

    setSaving(true);
    try {
      const res = await fetch(`/api/admin/cms/pages/${selectedSlug}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          draft: parsedDraft,
          seoTitle,
          seoDescription,
        }),
      });
      const json = (await res.json()) as {
        page?: CmsPageSummary;
        error?: { message?: string };
      };
      if (!res.ok || !json.page) {
        setFeedback({
          type: "error",
          text: json.error?.message ?? "Failed to save draft.",
        });
        return;
      }

      setPages((prev) =>
        prev.map((p) =>
          p.slug === selectedSlug
            ? {
                ...p,
                title: json.page!.title,
                revision: json.page!.revision,
                draft: json.page!.draft,
              }
            : p
        )
      );
      setFeedback({
        type: "success",
        text: `Draft saved (Revision ${json.page.revision}).`,
      });
    } catch {
      setFeedback({ type: "error", text: "Network error while saving draft." });
    } finally {
      setSaving(false);
    }
  }

  async function handlePublish() {
    setFeedback(null);
    setPublishing(true);
    try {
      const res = await fetch(`/api/admin/cms/pages/${selectedSlug}/publish`, {
        method: "POST",
      });
      const json = (await res.json()) as {
        page?: CmsPageSummary;
        error?: { message?: string };
      };
      if (!res.ok || !json.page) {
        setFeedback({
          type: "error",
          text: json.error?.message ?? "Failed to publish page.",
        });
        return;
      }

      setPages((prev) =>
        prev.map((p) =>
          p.slug === selectedSlug
            ? {
                ...p,
                status: json.page!.status,
                revision: json.page!.revision,
                publishedAt: json.page!.publishedAt,
              }
            : p
        )
      );
      setFeedback({
        type: "success",
        text: `Published "${selectedSlug}" (Revision ${json.page.revision}).`,
      });
    } catch {
      setFeedback({ type: "error", text: "Network error while publishing." });
    } finally {
      setPublishing(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Page Selector Pills */}
      <div className="flex flex-wrap items-center gap-2.5">
        {pages.map((page) => (
          <button
            key={page.slug}
            type="button"
            onClick={() => selectPage(page.slug)}
            className={cn(
              "font-geist inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium transition-colors",
              page.slug === selectedSlug
                ? "bg-[#46266e] text-[#f7f3fa]"
                : "border border-[#46266e]/20 bg-white text-[#1d1230] hover:border-[#7145a0]"
            )}
          >
            <span>{page.title}</span>
            <span className="rounded-full bg-black/15 px-2 py-0.5 text-[10px] uppercase">
              {page.status}
            </span>
          </button>
        ))}
      </div>

      {feedback && (
        <div
          role="status"
          className={cn(
            "flex items-center gap-2.5 rounded-xl border p-3.5 text-xs",
            feedback.type === "success"
              ? "border-emerald-300 bg-emerald-50 text-emerald-900"
              : "border-red-300 bg-red-50 text-red-900"
          )}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Editor Card */}
      <div className="rounded-2xl border border-[#46266e]/15 bg-white p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#46266e]/10 pb-4">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#7145a0]">
              Slug: /{selectedSlug === "home" ? "" : selectedSlug}
            </p>
            <h2 className="font-geist text-xl font-medium text-[#1d1230]">
              Section Draft &amp; SEO Editor
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setPreviewOpen((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#46266e]/25 px-4 py-2 text-xs font-medium text-[#1d1230] hover:bg-[#eee8f3]"
            >
              <Eye className="h-3.5 w-3.5" />
              <span>{previewOpen ? "Hide Preview" : "Preview Draft"}</span>
            </button>
            <button
              type="button"
              onClick={handleSaveDraft}
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#46266e] px-4 py-2 text-xs font-medium text-[#f7f3fa] hover:bg-[#7145a0] disabled:opacity-60"
            >
              <Save className="h-3.5 w-3.5" />
              <span>{saving ? "Saving..." : "Save Draft"}</span>
            </button>
            <button
              type="button"
              onClick={handlePublish}
              disabled={publishing}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#d8b875] px-4 py-2 text-xs font-medium text-[#140d24] hover:brightness-105 disabled:opacity-60"
            >
              <Send className="h-3.5 w-3.5" />
              <span>{publishing ? "Publishing..." : "Publish"}</span>
            </button>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="cms-title"
              className="mb-1 block text-xs font-medium text-[#1d1230]"
            >
              Page Title
            </label>
            <input
              id="cms-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-xl border border-[#46266e]/20 bg-[#f7f3fa]/50 px-3.5 py-2.5 text-sm text-[#1d1230] focus:outline-none focus:ring-2 focus:ring-[#7145a0]"
            />
          </div>
          <div>
            <label
              htmlFor="cms-seo-title"
              className="mb-1 block text-xs font-medium text-[#1d1230]"
            >
              SEO Meta Title
            </label>
            <input
              id="cms-seo-title"
              type="text"
              value={seoTitle}
              onChange={(e) => setSeoTitle(e.target.value)}
              placeholder="Optional custom meta title"
              className="w-full rounded-xl border border-[#46266e]/20 bg-[#f7f3fa]/50 px-3.5 py-2.5 text-sm text-[#1d1230] focus:outline-none focus:ring-2 focus:ring-[#7145a0]"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="cms-seo-desc"
            className="mb-1 block text-xs font-medium text-[#1d1230]"
          >
            SEO Meta Description
          </label>
          <input
            id="cms-seo-desc"
            type="text"
            value={seoDescription}
            onChange={(e) => setSeoDescription(e.target.value)}
            placeholder="Optional custom meta description"
            className="w-full rounded-xl border border-[#46266e]/20 bg-[#f7f3fa]/50 px-3.5 py-2.5 text-sm text-[#1d1230] focus:outline-none focus:ring-2 focus:ring-[#7145a0]"
          />
        </div>

        <div>
          <label
            htmlFor="cms-draft-json"
            className="mb-1 block text-xs font-medium text-[#1d1230]"
          >
            Structured Section Content (JSON Draft)
          </label>
          <textarea
            id="cms-draft-json"
            rows={14}
            value={draftJson}
            onChange={(e) => setDraftJson(e.target.value)}
            className="w-full rounded-xl border border-[#46266e]/20 bg-[#140d24] p-4 font-mono text-xs leading-relaxed text-[#f7f3fa] focus:outline-none focus:ring-2 focus:ring-[#d8b875]"
          />
        </div>

        {previewOpen && (
          <div className="rounded-xl border border-[#46266e]/20 bg-[#eee8f3]/60 p-4">
            <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#7145a0]">
              Draft Preview Snapshot
            </p>
            <pre className="mt-2 max-h-64 overflow-auto text-xs text-[#1d1230]">
              {draftJson}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
