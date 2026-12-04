import { cn } from "@/lib/cn";

interface SectionEyebrowProps {
  children: string;
  className?: string;
  tone?: "dark" | "light";
}

export function SectionEyebrow({
  children,
  className,
  tone = "dark",
}: SectionEyebrowProps) {
  return (
    <div className={cn("inline-flex items-center gap-3", className)}>
      <span
        aria-hidden="true"
        className="h-[1px] w-7 bg-gold shrink-0"
      />
      <span
        className={cn(
          "text-[11px] font-medium uppercase tracking-[0.22em]",
          tone === "light" ? "text-gold-champagne" : "text-bronze"
        )}
      >
        {children}
      </span>
    </div>
  );
}
