import { Suspense, type ReactNode } from "react";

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
