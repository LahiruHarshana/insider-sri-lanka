"use client";

import { motion } from "motion/react";
import { cn } from "@/lib/cn";
import type { ReactNode } from "react";

interface RevealImageProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

export function RevealImage({
  children,
  className,
  delay = 0.08,
}: RevealImageProps) {
  return (
    <motion.div
      className={cn("overflow-hidden", className)}
      initial={{ clipPath: "inset(8% 0% 8% 0%)", opacity: 0.7 }}
      whileInView={{ clipPath: "inset(0% 0% 0% 0%)", opacity: 1 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{
        duration: 1.0,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      <motion.div
        className="h-full w-full"
        initial={{ scale: 1.07 }}
        whileInView={{ scale: 1 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{
          duration: 1.2,
          delay,
          ease: [0.22, 1, 0.36, 1],
        }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}
