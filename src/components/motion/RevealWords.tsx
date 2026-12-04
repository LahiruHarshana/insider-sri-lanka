"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { cn } from "@/lib/cn";

gsap.registerPlugin(ScrollTrigger);

interface RevealWordsProps {
  text: string;
  highlight?: string;
  highlightClassName?: string;
  className?: string;
  immediate?: boolean;
  delay?: number;
}

export function RevealWords({
  text,
  highlight,
  highlightClassName = "text-gold",
  className,
  immediate = false,
  delay = 0.05,
}: RevealWordsProps) {
  const containerRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const mm = gsap.matchMedia();
    mm.add(
      {
        motion: "(prefers-reduced-motion: no-preference)",
        reduced: "(prefers-reduced-motion: reduce)",
      },
      (context) => {
        const words = el.querySelectorAll<HTMLElement>("[data-word]");
        if (context.conditions?.reduced) {
          gsap.set(words, { yPercent: 0, opacity: 1, filter: "blur(0px)" });
          return;
        }

        const animVars: gsap.TweenVars = {
          yPercent: 0,
          opacity: 1,
          filter: "blur(0px)",
          duration: immediate ? 0.65 : 0.85,
          ease: "power4.out",
          stagger: immediate ? 0.025 : 0.04,
          delay: immediate ? delay : 0,
        };

        if (!immediate) {
          animVars.scrollTrigger = {
            trigger: el,
            start: "top 92%",
            once: true,
          };
        }

        gsap.fromTo(
          words,
          immediate
            ? { yPercent: 60, opacity: 1, filter: "blur(0px)" }
            : { yPercent: 100, opacity: 0, filter: "blur(6px)" },
          animVars
        );
      },
      el
    );

    return () => mm.revert();
  }, [delay, immediate]);

  const segments =
    highlight && text.includes(highlight)
      ? [
          { str: text.slice(0, text.indexOf(highlight)), isHighlight: false },
          { str: highlight, isHighlight: true },
          {
            str: text.slice(text.indexOf(highlight) + highlight.length),
            isHighlight: false,
          },
        ]
      : [{ str: text, isHighlight: false }];

  return (
    <span ref={containerRef} className={cn("inline", className)}>
      {segments.map((seg, segIdx) => {
        const words = seg.str.split(/(\s+)/);
        return words.map((part, wordIdx) => {
          if (/^\s+$/.test(part) || part === "") {
            return part === "" ? null : (
              <span key={`${segIdx}-${wordIdx}`}> </span>
            );
          }
          return (
            <span
              key={`${segIdx}-${wordIdx}`}
              className="inline-block overflow-hidden align-bottom"
            >
              <span
                data-word
                className={cn(
                  "inline-block will-change-transform",
                  seg.isHighlight ? highlightClassName : undefined
                )}
              >
                {part}
              </span>
            </span>
          );
        });
      })}
    </span>
  );
}
