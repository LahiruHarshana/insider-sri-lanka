"use client";

import { useState } from "react";
import { Save, CheckCircle2, AlertCircle } from "lucide-react";

export interface SettingsInitialData {
  brandName: string;
  instituteName: string;
  academicCenterName: string;
  whatsappPrimary: string;
  whatsappSecondary: string;
  address: string;
  seoTitle: string;
  seoDescription: string;
  regulatoryFooter: string;
}

export function SettingsFormClient({
  initialData,
}: {
  initialData: SettingsInitialData;
}) {
  const [form, setForm] = useState<SettingsInitialData>(initialData);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = (await res.json()) as { error?: { message?: string } };
      if (!res.ok) {
        setFeedback({
          type: "error",
          text: json.error?.message ?? "Failed to update settings.",
        });
        return;
      }
      setFeedback({
        type: "success",
        text: "Website settings saved to MongoDB.",
      });
    } catch {
      setFeedback({ type: "error", text: "Network error while saving." });
    } finally {
      setSaving(false);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-[#46266e]/20 bg-[#f7f3fa]/50 px-3.5 py-2.5 text-sm text-[#1d1230] focus:outline-none focus:ring-2 focus:ring-[#7145a0]";

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-[#46266e]/15 bg-white p-6 space-y-5"
    >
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

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-medium text-[#1d1230]">
            Brand Name
          </label>
          <input
            type="text"
            value={form.brandName}
            onChange={(e) => setForm({ ...form, brandName: e.target.value })}
            className={inputClass}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-[#1d1230]">
            Official Institute Name
          </label>
          <input
            type="text"
            value={form.instituteName}
            onChange={(e) =>
              setForm({ ...form, instituteName: e.target.value })
            }
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium text-[#1d1230]">
          Associated Academic Center
        </label>
        <input
          type="text"
          value={form.academicCenterName}
          onChange={(e) =>
            setForm({ ...form, academicCenterName: e.target.value })
          }
          className={inputClass}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-medium text-[#1d1230]">
            Primary WhatsApp / Contact
          </label>
          <input
            type="text"
            value={form.whatsappPrimary}
            onChange={(e) =>
              setForm({ ...form, whatsappPrimary: e.target.value })
            }
            className={inputClass}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-[#1d1230]">
            Secondary Contact
          </label>
          <input
            type="text"
            value={form.whatsappSecondary}
            onChange={(e) =>
              setForm({ ...form, whatsappSecondary: e.target.value })
            }
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium text-[#1d1230]">
          Campus Address
        </label>
        <input
          type="text"
          value={form.address}
          onChange={(e) => setForm({ ...form, address: e.target.value })}
          className={inputClass}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-medium text-[#1d1230]">
            Default SEO Title
          </label>
          <input
            type="text"
            value={form.seoTitle}
            onChange={(e) => setForm({ ...form, seoTitle: e.target.value })}
            className={inputClass}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-[#1d1230]">
            Default SEO Description
          </label>
          <input
            type="text"
            value={form.seoDescription}
            onChange={(e) =>
              setForm({ ...form, seoDescription: e.target.value })
            }
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium text-[#1d1230]">
          Mandatory Regulatory Footer
        </label>
        <textarea
          rows={3}
          value={form.regulatoryFooter}
          onChange={(e) =>
            setForm({ ...form, regulatoryFooter: e.target.value })
          }
          className={inputClass}
        />
      </div>

      <button
        type="submit"
        disabled={saving}
        className="font-geist inline-flex items-center gap-2 rounded-full bg-[#46266e] px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#f7f3fa] transition-colors hover:bg-[#7145a0] disabled:opacity-60"
      >
        <Save className="h-4 w-4" />
        <span>{saving ? "Saving..." : "Save Website Settings"}</span>
      </button>
    </form>
  );
}
