"use client";

import { useState, type ChangeEvent } from "react";
import { Upload, Trash2, AlertCircle, CheckCircle2, Image as ImageIcon } from "lucide-react";

export interface MediaAssetItem {
  id: string;
  publicId: string;
  secureUrl: string;
  width: number;
  height: number;
  fileSize: number;
  altText: string;
  createdAt: string;
}

interface MediaLibraryClientProps {
  initialAssets: MediaAssetItem[];
  cloudinaryConfigured: boolean;
}

export function MediaLibraryClient({
  initialAssets,
  cloudinaryConfigured,
}: MediaLibraryClientProps) {
  const [assets, setAssets] = useState<MediaAssetItem[]>(initialAssets);
  const [altText, setAltText] = useState("");
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  async function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setFeedback(null);

    if (!cloudinaryConfigured) {
      setFeedback({
        type: "error",
        text: "Cloudinary credentials are not configured.",
      });
      return;
    }

    if (!altText.trim()) {
      setFeedback({
        type: "error",
        text: "Please enter descriptive alt text before uploading.",
      });
      return;
    }

    setUploading(true);
    try {
      const signRes = await fetch("/api/admin/media/sign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ folder: "insider-sri-lanka" }),
      });
      const signData = (await signRes.json()) as {
        cloudName?: string;
        apiKey?: string;
        timestamp?: number;
        folder?: string;
        signature?: string;
        error?: { message?: string };
      };

      if (!signRes.ok || !signData.signature || !signData.cloudName) {
        setFeedback({
          type: "error",
          text: signData.error?.message ?? "Unable to obtain upload signature.",
        });
        return;
      }

      const formData = new FormData();
      formData.append("file", file);
      formData.append("api_key", signData.apiKey!);
      formData.append("timestamp", String(signData.timestamp!));
      formData.append("signature", signData.signature);
      formData.append("folder", signData.folder!);

      const cloudRes = await fetch(
        `https://api.cloudinary.com/v1_1/${signData.cloudName}/image/upload`,
        { method: "POST", body: formData }
      );
      const cloudJson = (await cloudRes.json()) as {
        public_id?: string;
        secure_url?: string;
        width?: number;
        height?: number;
        bytes?: number;
      };

      if (!cloudRes.ok || !cloudJson.public_id || !cloudJson.secure_url) {
        setFeedback({
          type: "error",
          text: "Cloudinary upload failed.",
        });
        return;
      }

      const regRes = await fetch("/api/admin/media", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          publicId: cloudJson.public_id,
          secureUrl: cloudJson.secure_url,
          resourceType: "image",
          width: cloudJson.width ?? 0,
          height: cloudJson.height ?? 0,
          fileSize: cloudJson.bytes ?? file.size,
          altText: altText.trim(),
        }),
      });
      const regJson = (await regRes.json()) as {
        asset?: {
          _id: string;
          publicId: string;
          secureUrl: string;
          width: number;
          height: number;
          fileSize: number;
          altText: string;
          createdAt: string;
        };
      };

      if (regRes.ok && regJson.asset) {
        setAssets((prev) => [
          {
            id: regJson.asset!._id,
            publicId: regJson.asset!.publicId,
            secureUrl: regJson.asset!.secureUrl,
            width: regJson.asset!.width,
            height: regJson.asset!.height,
            fileSize: regJson.asset!.fileSize,
            altText: regJson.asset!.altText,
            createdAt: regJson.asset!.createdAt,
          },
          ...prev,
        ]);
        setAltText("");
        setFeedback({ type: "success", text: "Image uploaded and registered." });
      }
    } catch {
      setFeedback({ type: "error", text: "Upload failed due to network error." });
    } finally {
      setUploading(false);
    }
  }

  async function handleDelete(id: string) {
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/media/${id}`, { method: "DELETE" });
      if (res.ok) {
        setAssets((prev) => prev.filter((a) => a.id !== id));
        setFeedback({ type: "success", text: "Media asset removed." });
      }
    } catch {
      setFeedback({ type: "error", text: "Failed to remove asset." });
    }
  }

  return (
    <div className="space-y-6">
      {!cloudinaryConfigured && (
        <div className="flex items-start gap-2.5 rounded-xl border border-[#d8b875]/60 bg-[#eee8f3] p-4 text-xs text-[#1d1230]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#46266e]" />
          <p>
            Cloudinary credentials (<code className="font-mono">CLOUDINARY_CLOUD_NAME</code>,{" "}
            <code className="font-mono">CLOUDINARY_API_KEY</code>,{" "}
            <code className="font-mono">CLOUDINARY_API_SECRET</code>) are not
            configured in this environment.
          </p>
        </div>
      )}

      {feedback && (
        <div className="flex items-center gap-2 rounded-xl border border-[#46266e]/20 bg-white p-3.5 text-xs text-[#1d1230]">
          <CheckCircle2 className="h-4 w-4 text-[#46266e]" />
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Upload Box */}
      <div className="rounded-2xl border border-[#46266e]/15 bg-white p-6 space-y-4">
        <h2 className="font-geist text-lg font-medium text-[#1d1230]">
          Signed Cloudinary Upload
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <input
            type="text"
            value={altText}
            onChange={(e) => setAltText(e.target.value)}
            placeholder="Descriptive alt text (required before upload)"
            className="rounded-xl border border-[#46266e]/20 bg-[#f7f3fa]/50 px-3.5 py-2.5 text-sm text-[#1d1230] focus:outline-none focus:ring-2 focus:ring-[#7145a0]"
          />
          <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-[#46266e] px-5 py-2.5 text-xs font-medium text-[#f7f3fa] transition-colors hover:bg-[#7145a0]">
            <Upload className="h-4 w-4" />
            <span>{uploading ? "Uploading..." : "Select Image to Upload"}</span>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              disabled={uploading}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {/* Asset Grid */}
      {assets.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#46266e]/25 bg-white p-10 text-center">
          <ImageIcon className="mx-auto h-8 w-8 text-[#7145a0]/60" />
          <p className="mt-3 font-geist text-base font-medium text-[#1d1230]">
            No Cloudinary assets registered yet
          </p>
          <p className="mt-1 text-xs text-[#5a4875]">
            Uploaded images will appear here with alt text and public IDs.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {assets.map((asset) => (
            <div
              key={asset.id}
              className="flex flex-col justify-between rounded-2xl border border-[#46266e]/15 bg-white p-4"
            >
              <div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={asset.secureUrl}
                  alt={asset.altText}
                  className="aspect-[16/10] w-full rounded-xl object-cover bg-[#eee8f3]"
                />
                <p className="mt-3 text-xs font-medium text-[#1d1230]">
                  {asset.altText}
                </p>
                <p className="mt-1 truncate text-[11px] text-[#5a4875]">
                  {asset.publicId}
                </p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-[#46266e]/10 pt-3">
                <span className="text-[11px] text-[#5a4875]">
                  {asset.width}×{asset.height}
                </span>
                <button
                  type="button"
                  onClick={() => handleDelete(asset.id)}
                  className="inline-flex items-center gap-1 text-xs text-red-700 hover:underline"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Remove</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
