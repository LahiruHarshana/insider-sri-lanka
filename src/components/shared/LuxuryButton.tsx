import Link from "next/link";
import { ArrowUpRight, ArrowRight } from "lucide-react";
import { cn } from "@/lib/cn";

interface LuxuryButtonProps {
  href: string;
  label: string;
  variant?: "primary-gold" | "primary-forest" | "outline-light" | "outline-dark";
  external?: boolean;
  className?: string;
}

export function LuxuryButton({
  href,
  label,
  variant = "primary-gold",
  external = false,
  className,
}: LuxuryButtonProps) {
  const baseStyles =
    "group inline-flex items-center justify-between gap-4 px-6 py-3.5 text-xs font-medium uppercase tracking-[0.16em] transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold";

  const variants: Record<NonNullable<LuxuryButtonProps["variant"]>, string> = {
    "primary-gold":
      "bg-gold text-forest-night hover:bg-gold-champagne border border-gold",
    "primary-forest":
      "bg-forest text-ivory hover:bg-forest-deep border border-forest",
    "outline-light":
      "border border-ivory/35 text-ivory hover:border-gold hover:text-gold-champagne bg-forest-night/20 backdrop-blur-sm",
    "outline-dark":
      "border border-forest/25 text-forest-deep hover:border-forest hover:bg-forest hover:text-ivory",
  };

  const Icon = external ? ArrowUpRight : ArrowRight;

  if (external) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(baseStyles, variants[variant], className)}
      >
        <span>{label}</span>
        <Icon className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </a>
    );
  }

  return (
    <Link href={href} className={cn(baseStyles, variants[variant], className)}>
      <span>{label}</span>
      <Icon className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
    </Link>
  );
}
