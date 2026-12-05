"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { MessageCircle } from "lucide-react";

interface WhatsAppButtonProps {
  href: string;
}

export function WhatsAppButton({ href }: WhatsAppButtonProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const pastHero = window.scrollY > 420;
      const nearBottom =
        window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - 900;
      setVisible(pastHero && !nearBottom);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="WhatsApp Enrolment Desk"
          initial={{ opacity: 0, y: 16, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.94 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="fixed right-4 bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-30 flex h-12 min-w-12 items-center justify-center gap-2.5 rounded-full border border-gold/50 bg-[#140d24]/95 px-3.5 text-ivory shadow-[0_12px_32px_rgba(20,13,36,0.45)] backdrop-blur-md transition-colors hover:border-gold hover:bg-[#46266e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold sm:right-7 sm:bottom-7 sm:h-auto sm:px-4 sm:py-3"
        >
          <MessageCircle className="h-4 w-4 text-gold" />
          <span className="hidden text-[11px] font-medium uppercase tracking-[0.16em] sm:inline">
            Enrolment Desk
          </span>
        </motion.a>
      )}
    </AnimatePresence>
  );
}
