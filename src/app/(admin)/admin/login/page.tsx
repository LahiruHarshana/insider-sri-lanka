import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { getAdminSession } from "@/lib/auth/session";
import { isDatabaseConfigured } from "@/lib/db/connection";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";

export const metadata: Metadata = {
  title: "Super Admin Sign In | Insider Sri Lanka",
  robots: { index: false, follow: false },
};

interface AdminLoginPageProps {
  searchParams: Promise<{ callbackUrl?: string }>;
}

export default function AdminLoginPage({ searchParams }: AdminLoginPageProps) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#140D24]" />}>
      <AdminLoginContent searchParams={searchParams} />
    </Suspense>
  );
}

async function AdminLoginContent({ searchParams }: AdminLoginPageProps) {
  const existingSession = await getAdminSession();
  if (existingSession) {
    redirect("/admin/dashboard");
  }

  const params = await searchParams;
  const systemConfigured =
    isDatabaseConfigured() && Boolean(process.env.AUTH_SECRET);

  return (
    <div
      className="flex min-h-screen flex-col justify-between px-5 py-8 text-ivory sm:px-8"
      style={{
        background:
          "linear-gradient(145deg, #140D24 0%, #211330 50%, #46266E 100%)",
      }}
    >
      <div className="mx-auto flex w-full max-w-md items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs text-ivory/70 transition-colors hover:text-gold-champagne"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Return to Website</span>
        </Link>
        <span className="text-[10px] uppercase tracking-[0.2em] text-gold-champagne/80">
          Protected Access
        </span>
      </div>

      <main className="mx-auto my-12 w-full max-w-md">
        <div className="rounded-[24px] border border-white/14 bg-forest-night/75 p-7 shadow-[0_32px_64px_-16px_rgba(0,0,0,0.5)] backdrop-blur-md sm:p-9">
          <div className="mb-7">
            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-gold/35 bg-gold/10 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.2em] text-gold-champagne">
                  <ShieldCheck className="h-3.5 w-3.5 text-gold" />
                  <span>Super Admin Portal</span>
                </div>
                <h1 className="mt-4 font-geist text-3xl text-ivory">
                  Insider Sri Lanka
                </h1>
              </div>
              <span className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-gold/40 bg-ivory p-1.5">
                <Image
                  src="/images1/logo crop isl.webp"
                  alt="Insider Sri Lanka Hotel Management Institute"
                  width={56}
                  height={56}
                  className="h-full w-full object-contain"
                />
              </span>
            </div>
            <p className="mt-1 text-xs text-ivory/65">
              Insider Sri Lanka Hotel Management Institute — Administrative
              Sign In
            </p>
          </div>

          <AdminLoginForm
            callbackUrl={params.callbackUrl}
            systemConfigured={systemConfigured}
          />
        </div>
      </main>

      <footer className="mx-auto w-full max-w-md text-center text-[11px] text-ivory/45">
        Authorized Super Admin access only. Sessions are verified server-side.
      </footer>
    </div>
  );
}
