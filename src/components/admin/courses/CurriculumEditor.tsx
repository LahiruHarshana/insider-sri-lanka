"use client";

import { useState } from "react";
import { ArrowUp, ArrowDown, Plus, Trash2, Eye } from "lucide-react";
import type {
  CurriculumType,
  FeeDisplayMode,
  ICourseLevel,
  ICourseModule,
} from "@/models/Course";
import { computeFeeLabel } from "@/lib/validation/academic";

interface CurriculumEditorProps {
  curriculumType: CurriculumType;
  onChangeType: (next: CurriculumType) => void;
  modules: ICourseModule[];
  onChangeModules: (next: ICourseModule[]) => void;
  levels: ICourseLevel[];
  onChangeLevels: (next: ICourseLevel[]) => void;
}

export function CurriculumEditor({
  curriculumType,
  onChangeType,
  modules,
  onChangeModules,
  levels,
  onChangeLevels,
}: CurriculumEditorProps) {
  const [showPreview, setShowPreview] = useState(false);

  function addModule() {
    const nextNum = String(modules.length + 1).padStart(2, "0");
    onChangeModules([
      ...modules,
      { number: nextNum, title: "", summary: "", topics: [] },
    ]);
  }

  function updateModule(index: number, patch: Partial<ICourseModule>) {
    onChangeModules(
      modules.map((m, i) => (i === index ? { ...m, ...patch } : m))
    );
  }

  function moveModule(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= modules.length) return;
    const copy = [...modules];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    onChangeModules(
      copy.map((m, i) => ({
        ...m,
        number: String(i + 1).padStart(2, "0"),
      }))
    );
  }

  function removeModule(index: number) {
    const filtered = modules.filter((_, i) => i !== index);
    onChangeModules(
      filtered.map((m, i) => ({
        ...m,
        number: String(i + 1).padStart(2, "0"),
      }))
    );
  }

  function addLevel() {
    const nextIdx = levels.length + 1;
    onChangeLevels([
      ...levels,
      {
        levelCode: `Level ${nextIdx}`,
        title: "",
        duration: "4 weeks",
        liveHours: "",
        practicalCamp: "1-day practical camp",
        feeDisplayMode: "NOT_CONFIRMED",
        feeAmount: null,
        feeLabel: "Fee not confirmed — enquire",
        summary: "",
      },
    ]);
  }

  function updateLevel(index: number, patch: Partial<ICourseLevel>) {
    onChangeLevels(
      levels.map((lvl, i) => {
        if (i !== index) return lvl;
        const merged = { ...lvl, ...patch };
        merged.feeLabel = computeFeeLabel(
          merged.feeDisplayMode,
          merged.feeAmount
        );
        return merged;
      })
    );
  }

  function removeLevel(index: number) {
    onChangeLevels(levels.filter((_, i) => i !== index));
  }

  const inputClass =
    "w-full rounded-xl border border-[#46266e]/20 bg-[#f7f3fa]/50 px-3 py-2 text-xs text-[#1d1230] focus:outline-none focus:ring-2 focus:ring-[#7145a0]";

  return (
    <div className="space-y-4 rounded-2xl border border-[#46266e]/15 bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#46266e]/10 pb-3">
        <div>
          <h3 className="font-geist text-base font-medium text-[#1d1230]">
            Dynamic Curriculum Builder
          </h3>
          <p className="text-xs text-[#5a4875]">
            Choose standard numbered modules or tiered academic levels (e.g.
            A1–B2).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Curriculum structure type"
            value={curriculumType}
            onChange={(e) => onChangeType(e.target.value as CurriculumType)}
            className="rounded-full border border-[#46266e]/25 bg-white px-3.5 py-1.5 text-xs font-medium text-[#1d1230]"
          >
            <option value="MODULES">Standard Modules</option>
            <option value="TIERED_LEVELS">Tiered Levels (A1–B2)</option>
          </select>

          <button
            type="button"
            onClick={() => setShowPreview((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#46266e]/25 px-3.5 py-1.5 text-xs font-medium text-[#1d1230] hover:bg-[#eee8f3]"
          >
            <Eye className="h-3.5 w-3.5" />
            <span>{showPreview ? "Hide Preview" : "Preview"}</span>
          </button>
        </div>
      </div>

      {curriculumType === "MODULES" ? (
        <div className="space-y-3">
          {modules.map((mod, idx) => (
            <div
              key={`${mod.number}-${idx}`}
              className="rounded-xl border border-[#46266e]/15 bg-[#f7f3fa]/40 p-4 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-geist text-xs font-medium uppercase tracking-wider text-[#46266e]">
                  Module {mod.number}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => moveModule(idx, -1)}
                    disabled={idx === 0}
                    aria-label={`Move Module ${mod.number} up`}
                    className="rounded-lg border border-[#46266e]/20 p-1.5 text-[#1d1230] hover:bg-[#eee8f3] disabled:opacity-35"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveModule(idx, 1)}
                    disabled={idx === modules.length - 1}
                    aria-label={`Move Module ${mod.number} down`}
                    className="rounded-lg border border-[#46266e]/20 p-1.5 text-[#1d1230] hover:bg-[#eee8f3] disabled:opacity-35"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeModule(idx)}
                    aria-label={`Remove Module ${mod.number}`}
                    className="rounded-lg border border-red-200 p-1.5 text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <input
                type="text"
                placeholder="Module Title"
                value={mod.title}
                onChange={(e) => updateModule(idx, { title: e.target.value })}
                className={inputClass}
              />
              <textarea
                rows={2}
                placeholder="Module Description"
                value={mod.summary}
                onChange={(e) => updateModule(idx, { summary: e.target.value })}
                className={inputClass}
              />
              <input
                type="text"
                placeholder="Topics (comma-separated, optional)"
                value={(mod.topics ?? []).join(", ")}
                onChange={(e) =>
                  updateModule(idx, {
                    topics: e.target.value
                      .split(",")
                      .map((t) => t.trim())
                      .filter(Boolean),
                  })
                }
                className={inputClass}
              />
            </div>
          ))}

          <button
            type="button"
            onClick={addModule}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#46266e] px-4 py-2 text-xs font-medium text-[#f7f3fa] hover:bg-[#7145a0]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Module</span>
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {levels.map((lvl, idx) => (
            <div
              key={`${lvl.levelCode}-${idx}`}
              className="rounded-xl border border-[#46266e]/15 bg-[#f7f3fa]/40 p-4 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="font-geist text-xs font-medium text-[#46266e]">
                  {lvl.levelCode}
                </span>
                <button
                  type="button"
                  onClick={() => removeLevel(idx)}
                  className="text-xs text-red-700 hover:underline"
                >
                  Remove Level
                </button>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  placeholder="Level Code (e.g. Level 1 · A1)"
                  value={lvl.levelCode}
                  onChange={(e) =>
                    updateLevel(idx, { levelCode: e.target.value })
                  }
                  className={inputClass}
                />
                <input
                  type="text"
                  placeholder="Level Title"
                  value={lvl.title}
                  onChange={(e) => updateLevel(idx, { title: e.target.value })}
                  className={inputClass}
                />
                <input
                  type="text"
                  placeholder="Duration (e.g. 4 weeks)"
                  value={lvl.duration}
                  onChange={(e) =>
                    updateLevel(idx, { duration: e.target.value })
                  }
                  className={inputClass}
                />
                <input
                  type="text"
                  placeholder="Practical Camp (e.g. 1-day practical camp)"
                  value={lvl.practicalCamp}
                  onChange={(e) =>
                    updateLevel(idx, { practicalCamp: e.target.value })
                  }
                  className={inputClass}
                />
                <select
                  value={lvl.feeDisplayMode}
                  onChange={(e) =>
                    updateLevel(idx, {
                      feeDisplayMode: e.target.value as FeeDisplayMode,
                    })
                  }
                  className={inputClass}
                >
                  <option value="FIXED_PRICE">Fixed Price (LKR)</option>
                  <option value="ENQUIRE_FOR_FEE">Enquire for Fee</option>
                  <option value="NOT_CONFIRMED">Not Confirmed</option>
                </select>
                {lvl.feeDisplayMode === "FIXED_PRICE" && (
                  <input
                    type="number"
                    placeholder="Fee (LKR)"
                    value={lvl.feeAmount ?? ""}
                    onChange={(e) =>
                      updateLevel(idx, {
                        feeAmount: e.target.value
                          ? Number(e.target.value)
                          : null,
                      })
                    }
                    className={inputClass}
                  />
                )}
              </div>
              <textarea
                rows={2}
                placeholder="Level Summary"
                value={lvl.summary}
                onChange={(e) => updateLevel(idx, { summary: e.target.value })}
                className={inputClass}
              />
            </div>
          ))}

          <button
            type="button"
            onClick={addLevel}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#46266e] px-4 py-2 text-xs font-medium text-[#f7f3fa] hover:bg-[#7145a0]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Level</span>
          </button>
        </div>
      )}

      {showPreview && (
        <div className="rounded-xl border border-[#46266e]/20 bg-[#140d24] p-4 text-[#f7f3fa]">
          <p className="text-[10px] uppercase tracking-[0.18em] text-[#d8b875]">
            Public Curriculum Preview
          </p>
          {curriculumType === "MODULES" ? (
            <ul className="mt-3 space-y-2 text-xs">
              {modules.map((m) => (
                <li key={m.number} className="border-b border-white/10 pb-2">
                  <strong className="text-[#d8b875]">{m.number}</strong>{" "}
                  {m.title || "(Untitled)"} — {m.summary}
                </li>
              ))}
            </ul>
          ) : (
            <ul className="mt-3 space-y-2 text-xs">
              {levels.map((l) => (
                <li key={l.levelCode} className="border-b border-white/10 pb-2">
                  <strong className="text-[#d8b875]">{l.levelCode}</strong>{" "}
                  {l.title} ({l.duration} · {l.feeLabel})
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
