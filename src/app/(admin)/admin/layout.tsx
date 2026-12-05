import { Suspense, type ReactNode } from "react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    template: "%s",
    default: "Admin | Insider Sri Lanka",
  },
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
    },
  },
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-forest-night text-xs uppercase tracking-[0.2em] text-gold-champagne">
          Loading Admin Portal...
        </div>
      }
    >
      {children}
    </Suspense>
  );
}
