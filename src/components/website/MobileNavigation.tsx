"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { X, ArrowUpRight, MapPin, Phone } from "lucide-react";
import { toTelHref } from "@/content/site";
import { cn } from "@/lib/cn";
import type { SiteConfig } from "@/types/cms";

interface MobileNavigationProps {
  isOpen: boolean;
  onClose: () => void;
  config: SiteConfig;
}

export function MobileNavigation({
  isOpen,
  onClose,
  config,
}: MobileNavigationProps) {
  const pathname = usePathname();
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    const previousBodyOverflow = document.body.style.overflow;
    const previousHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousHtmlOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
          initial={{ opacity: 1, x: "100%" }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 1, x: "100%" }}
          transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[100] flex flex-col justify-between bg-[#140d24] px-6 py-6 text-ivory lg:hidden"
        >
          {/* Top Bar */}
          <div className="flex items-center justify-between border-b border-ivory/10 pb-5">
            <div>
              <p className="font-geist text-lg tracking-[0.04em] text-ivory uppercase">
                {config.brandName}
              </p>
              <p className="text-[10px] uppercase tracking-[0.2em] text-gold-champagne">
                Hotel Management Institute
              </p>
            </div>
            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              aria-label="Close navigation menu"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-ivory/20 text-ivory transition-colors hover:border-gold hover:text-gold"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Primary Links */}
          <nav aria-label="Primary Mobile Navigation" className="my-auto py-8">
            <ul className="space-y-2">
              {config.navigation.map((item, idx) => {
                const isActive =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);

                return (
                  <motion.li
                    key={item.href}
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.06 + idx * 0.05, duration: 0.35 }}
                  >
                    <Link
                      href={item.href}
                      onClick={onClose}
                      aria-current={isActive ? "page" : undefined}
                      className={cn(
                        "group flex items-baseline justify-between gap-4 border-b border-ivory/10 py-4 font-geist text-2xl leading-tight transition-colors hover:text-gold-champagne",
                        isActive ? "text-gold-champagne" : "text-ivory"
                      )}
                    >
                      <span>{item.label}</span>
                      <span className="font-sans text-xs tracking-[0.2em] text-gold/70">
                        0{idx + 1}
                      </span>
                    </Link>
                  </motion.li>
                );
              })}
            </ul>
          </nav>

          {/* Bottom Contact & CTA */}
          <div className="space-y-5 border-t border-ivory/10 pt-6">
            <div className="space-y-2 text-xs text-ivory/75">
              <p className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold" />
                <span>{config.address}</span>
              </p>
              {[config.whatsappDisplayNumber, config.secondaryPhoneDisplay].map(
                (phone) => (
                  <a
                    key={phone}
                    href={toTelHref(phone)}
                    className="flex min-h-10 items-center gap-2"
                  >
                    <Phone className="h-3.5 w-3.5 shrink-0 text-gold" />
                    <span>{phone}</span>
                  </a>
                )
              )}
            </div>
            <a
              href={config.whatsappPrimaryHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={onClose}
              className="flex w-full items-center justify-between rounded-full bg-gold px-5 py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-forest-night"
            >
              <span>WhatsApp Enrolment Desk</span>
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
