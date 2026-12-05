"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown } from "lucide-react";
import type { CurriculumModule } from "@/types/cms";
import { cn } from "@/lib/cn";

interface CurriculumAccordionProps {
  modules: CurriculumModule[];
  programId: string;
}

export function CurriculumAccordion({
  modules,
  programId,
}: CurriculumAccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  function toggle(index: number) {
    setOpenIndex((prev) => (prev === index ? null : index));
  }

  return (
    <div className="divide-y divide-white/10 rounded-2xl border border-white/14 bg-white/[0.04] backdrop-blur-md">
      {modules.map((mod, index) => {
        const isOpen = openIndex === index;
        const triggerId = `${programId}-mod-trigger-${index}`;
        const panelId = `${programId}-mod-panel-${index}`;

        return (
          <div key={mod.number} className="px-5 sm:px-6">
            <h3>
              <button
                id={triggerId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggle(index)}
                className="flex min-h-14 w-full items-start justify-between gap-4 py-4 text-left transition-colors hover:text-gold-champagne focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold sm:py-5"
              >
                <div className="flex min-w-0 items-baseline gap-3.5 sm:gap-4">
                  <span className="shrink-0 font-geist text-lg text-gold sm:text-xl">
                    {mod.number}
                  </span>
                  <span
                    className={cn(
                      "min-w-0 text-sm font-medium transition-colors sm:text-base",
                      isOpen ? "text-gold-champagne" : "text-ivory"
                    )}
                  >
                    {mod.title}
                  </span>
                </div>
                <ChevronDown
                  className={cn(
                    "h-4 w-4 shrink-0 text-gold transition-transform duration-300",
                    isOpen && "rotate-180"
                  )}
                />
              </button>
            </h3>

            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={panelId}
                  role="region"
                  aria-labelledby={triggerId}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <div className="pb-5 pl-8 sm:pl-9">
                    <p className="text-xs leading-relaxed text-ivory/72 sm:text-sm">
                      {mod.summary}
                    </p>
                    {mod.topics && mod.topics.length > 0 && (
                      <ul className="mt-2.5 flex flex-wrap gap-2">
                        {mod.topics.map((topic, tIdx) => (
                          <li
                            key={`${mod.number}-topic-${tIdx}`}
                            className="rounded-full border border-white/12 bg-white/[0.04] px-2.5 py-0.5 text-[11px] text-ivory/75"
                          >
                            {topic}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
