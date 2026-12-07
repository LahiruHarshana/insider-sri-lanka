"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Save, Send, Archive } from "lucide-react";
import type { PublicationStatus } from "@/models/Course";

export interface HotelFormInitialData {
  id: string;
  name: string;
  slug: string;
  propertyType: string;
  shortDescription: string;
  description: string;
  city: string;
  locationLine: string;
  address: string;
  phone: string;
  websiteUrl: string;
  mapsUrl: string;
  ratingLabel: string;
  reviewSummary: string;
  highlights: string[];
  heroImageUrl: string;
  cardImageUrl: string;
  gallery: { url: string; alt: string }[];
  featured: boolean;
  displayOrder: number;
  publicationStatus: PublicationStatus;
  revision: number;
}

function galleryToText(gallery: { url: string; alt: string }[]): string {
  return gallery.map((g) => (g.alt ? `${g.url} | ${g.alt}` : g.url)).join("\n");
}

function parseGallery(text: string, fallbackAlt: string) {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [url, ...altParts] = line.split("|");
      return {
        url: url.trim(),
        alt: (altParts.join("|").trim() || fallbackAlt).slice(0, 200),
      };
    })
    .filter((row) => row.url.startsWith("/") || row.url.startsWith("http"));
}

export function HotelFormClient({
  mode,
  initialData,
}: {
  mode: "create" | "edit";
  initialData?: HotelFormInitialData;
}) {
  const router = useRouter();
  const [name, setName] = useState(initialData?.name ?? "");
  const [slug, setSlug] = useState(initialData?.slug ?? "");
  const [propertyType, setPropertyType] = useState(
    initialData?.propertyType ?? "Hotel"
  );
  const [shortDescription, setShortDescription] = useState(
    initialData?.shortDescription ?? ""
  );
  const [description, setDescription] = useState(
    initialData?.description ?? ""
  );
  const [city, setCity] = useState(initialData?.city ?? "");
  const [locationLine, setLocationLine] = useState(
    initialData?.locationLine ?? ""
  );
  const [address, setAddress] = useState(initialData?.address ?? "");
  const [phone, setPhone] = useState(initialData?.phone ?? "");
  const [websiteUrl, setWebsiteUrl] = useState(initialData?.websiteUrl ?? "");
  const [mapsUrl, setMapsUrl] = useState(initialData?.mapsUrl ?? "");
  const [ratingLabel, setRatingLabel] = useState(
    initialData?.ratingLabel ?? ""
  );
  const [reviewSummary, setReviewSummary] = useState(
    initialData?.reviewSummary ?? ""
  );
  const [highlightsText, setHighlightsText] = useState(
    (initialData?.highlights ?? []).join("\n")
  );
  const [heroImageUrl, setHeroImageUrl] = useState(
    initialData?.heroImageUrl ?? ""
  );
  const [cardImageUrl, setCardImageUrl] = useState(
    initialData?.cardImageUrl ?? ""
  );
  const [galleryText, setGalleryText] = useState(
    galleryToText(initialData?.gallery ?? [])
  );
  const [featured, setFeatured] = useState(initialData?.featured ?? true);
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

  function buildPayload() {
    return {
      name: name.trim(),
      slug: slug.trim().toLowerCase(),
      propertyType: propertyType.trim(),
      shortDescription: shortDescription.trim(),
      description: description.trim(),
      city: city.trim(),
      locationLine: locationLine.trim(),
      address: address.trim(),
      phone: phone.trim(),
      websiteUrl: websiteUrl.trim(),
      mapsUrl: mapsUrl.trim(),
      ratingLabel: ratingLabel.trim(),
      reviewSummary: reviewSummary.trim(),
      highlights: highlightsText
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean),
      heroImageUrl: heroImageUrl.trim(),
      cardImageUrl: cardImageUrl.trim(),
      gallery: parseGallery(galleryText, name.trim() || "Hotel image"),
      featured,
      displayOrder: Number(displayOrder) || 0,
      ...(mode === "edit" ? { expectedRevision: revision } : {}),
    };
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch(
        mode === "create"
          ? "/api/admin/hotels"
          : `/api/admin/hotels/${initialData!.id}`,
        {
          method: mode === "create" ? "POST" : "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(buildPayload()),
        }
      );
      const json = (await res.json()) as {
        hotel?: { _id?: string; id?: string; revision: number };
        error?: { message?: string };
      };
      if (!res.ok || !json.hotel) {
        setError(json.error?.message ?? "Failed to save hotel.");
        return;
      }
      if (mode === "create") {
        const id = json.hotel._id ?? json.hotel.id;
        router.push(`/admin/hotels/${id}`);
        router.refresh();
        return;
      }
      setRevision(json.hotel.revision);
      setNotice("Hotel saved.");
      router.refresh();
    } catch {
      setError("Network error while saving hotel.");
    } finally {
      setSaving(false);
    }
  }

  async function handlePublishAction(action: "publish" | "archive") {
    if (!initialData?.id) return;
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/hotels/${initialData.id}/${action}`, {
        method: "POST",
      });
      const json = (await res.json()) as {
        hotel?: { publicationStatus: PublicationStatus; revision: number };
        error?: { message?: string };
      };
      if (!res.ok || !json.hotel) {
        setError(json.error?.message ?? `Failed to ${action} hotel.`);
        return;
      }
      setPublicationStatus(json.hotel.publicationStatus);
      setRevision(json.hotel.revision);
      setNotice(action === "publish" ? "Hotel published." : "Hotel archived.");
      router.refresh();
    } catch {
      setError(`Network error while attempting to ${action} hotel.`);
    } finally {
      setSaving(false);
    }
  }

  const fieldClass =
    "w-full rounded-xl border border-white/10 bg-[#140D24] px-3 py-2 text-sm text-white";

  return (
    <div className="space-y-5">
      <Link
        href="/admin/hotels"
        className="inline-flex items-center gap-2 text-sm text-[#B8AED0] hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to hotels
      </Link>
      {error ? (
        <div className="rounded-xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          {error}
        </div>
      ) : null}
      {notice ? (
        <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-100">
          {notice}
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border border-white/10 bg-[#1C1232]/85 p-5">
        <div className="grid gap-4 md:grid-cols-2">
          <label className="block text-sm">
            <span className="text-[#B8AED0]">Name *</span>
            <input className={fieldClass} value={name} onChange={(e) => setName(e.target.value)} required />
          </label>
          <label className="block text-sm">
            <span className="text-[#B8AED0]">Slug *</span>
            <input className={fieldClass} value={slug} onChange={(e) => setSlug(e.target.value)} required />
          </label>
          <label className="block text-sm">
            <span className="text-[#B8AED0]">Property type</span>
            <input className={fieldClass} value={propertyType} onChange={(e) => setPropertyType(e.target.value)} />
          </label>
          <label className="block text-sm">
            <span className="text-[#B8AED0]">City *</span>
            <input className={fieldClass} value={city} onChange={(e) => setCity(e.target.value)} required />
          </label>
        </div>
        <label className="block text-sm">
          <span className="text-[#B8AED0]">Short description</span>
          <input className={fieldClass} value={shortDescription} onChange={(e) => setShortDescription(e.target.value)} />
        </label>
        <label className="block text-sm">
          <span className="text-[#B8AED0]">Description *</span>
          <textarea className={fieldClass} rows={5} value={description} onChange={(e) => setDescription(e.target.value)} required />
        </label>
        <div className="grid gap-4 md:grid-cols-2">
          <label className="block text-sm">
            <span className="text-[#B8AED0]">Location line</span>
            <input className={fieldClass} value={locationLine} onChange={(e) => setLocationLine(e.target.value)} />
          </label>
          <label className="block text-sm">
            <span className="text-[#B8AED0]">Phone</span>
            <input className={fieldClass} value={phone} onChange={(e) => setPhone(e.target.value)} />
          </label>
        </div>
        <label className="block text-sm">
          <span className="text-[#B8AED0]">Address</span>
          <input className={fieldClass} value={address} onChange={(e) => setAddress(e.target.value)} />
        </label>
        <div className="grid gap-4 md:grid-cols-2">
          <label className="block text-sm">
            <span className="text-[#B8AED0]">Website URL</span>
            <input className={fieldClass} value={websiteUrl} onChange={(e) => setWebsiteUrl(e.target.value)} />
          </label>
          <label className="block text-sm">
            <span className="text-[#B8AED0]">Google Maps URL</span>
            <input className={fieldClass} value={mapsUrl} onChange={(e) => setMapsUrl(e.target.value)} />
          </label>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <label className="block text-sm">
            <span className="text-[#B8AED0]">Rating label</span>
            <input className={fieldClass} value={ratingLabel} onChange={(e) => setRatingLabel(e.target.value)} placeholder="4.8" />
          </label>
          <label className="block text-sm">
            <span className="text-[#B8AED0]">Review summary</span>
            <input className={fieldClass} value={reviewSummary} onChange={(e) => setReviewSummary(e.target.value)} placeholder="83 Google reviews" />
          </label>
        </div>
        <label className="block text-sm">
          <span className="text-[#B8AED0]">Highlights (one per line)</span>
          <textarea className={fieldClass} rows={4} value={highlightsText} onChange={(e) => setHighlightsText(e.target.value)} />
        </label>
        <div className="grid gap-4 md:grid-cols-2">
          <label className="block text-sm">
            <span className="text-[#B8AED0]">Hero image URL</span>
            <input className={fieldClass} value={heroImageUrl} onChange={(e) => setHeroImageUrl(e.target.value)} />
          </label>
          <label className="block text-sm">
            <span className="text-[#B8AED0]">Card image URL</span>
            <input className={fieldClass} value={cardImageUrl} onChange={(e) => setCardImageUrl(e.target.value)} />
          </label>
        </div>
        <label className="block text-sm">
          <span className="text-[#B8AED0]">Gallery (one URL per line, optional | alt text)</span>
          <textarea className={fieldClass} rows={4} value={galleryText} onChange={(e) => setGalleryText(e.target.value)} />
        </label>
        <div className="grid gap-4 md:grid-cols-2">
          <label className="block text-sm">
            <span className="text-[#B8AED0]">Display order</span>
            <input className={fieldClass} value={displayOrder} onChange={(e) => setDisplayOrder(e.target.value)} />
          </label>
          <label className="mt-6 flex items-center gap-2 text-sm text-[#E9E1FA]">
            <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} />
            Featured on public showcase
          </label>
        </div>
        <div className="flex flex-wrap gap-3">
          <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-[#D8C39E] px-4 py-2 text-sm font-medium text-[#140D24]">
            <Save className="h-4 w-4" />
            {saving ? "Saving…" : "Save hotel"}
          </button>
          {mode === "edit" && publicationStatus !== "PUBLISHED" ? (
            <button type="button" disabled={saving} onClick={() => handlePublishAction("publish")} className="inline-flex items-center gap-2 rounded-xl border border-emerald-400/40 px-4 py-2 text-sm text-emerald-200">
              <Send className="h-4 w-4" />
              Publish
            </button>
          ) : null}
          {mode === "edit" && publicationStatus === "PUBLISHED" ? (
            <button type="button" disabled={saving} onClick={() => handlePublishAction("archive")} className="inline-flex items-center gap-2 rounded-xl border border-amber-400/40 px-4 py-2 text-sm text-amber-200">
              <Archive className="h-4 w-4" />
              Archive
            </button>
          ) : null}
        </div>
        {mode === "edit" ? (
          <p className="text-xs text-[#9E92BA]">Status: {publicationStatus} · Revision {revision}</p>
        ) : null}
      </form>
    </div>
  );
}