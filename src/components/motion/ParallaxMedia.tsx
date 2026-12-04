"use client";

import { useRef, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { cn } from "@/lib/cn";

interface ParallaxMediaProps {
  children: ReactNode;
  className?: string;
  distance?: number;
}

export function ParallaxMedia({
  children,
  className,
  distance = 28,
}: ParallaxMediaProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });

  const y = useTransform(
    scrollYProgress,
    [0, 1],
    shouldReduceMotion ? [0, 0] : [-distance, distance]
  );

  return (
    <div ref={containerRef} className={cn("relative overflow-hidden", className)}>
      <motion.div
        style={{ y }}
        className="h-full w-full scale-[1.08] will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
}
