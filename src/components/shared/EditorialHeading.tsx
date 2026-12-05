import { cn } from "@/lib/cn";
import type { ReactNode } from "react";

interface EditorialHeadingProps {
  as?: "h1" | "h2" | "h3";
  children: ReactNode;
  className?: string;
  tone?: "dark" | "light";
}

export function EditorialHeading({
  as: Tag = "h2",
  children,
  className,
  tone = "dark",
}: EditorialHeadingProps) {
  return (
    <Tag
      className={cn(
        "font-geist font-normal tracking-[-0.02em] leading-[1.06]",
        tone === "light" ? "text-ivory" : "text-forest-deep",
        className
      )}
    >
      {children}
    </Tag>
  );
}
