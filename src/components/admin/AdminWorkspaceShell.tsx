"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  LayoutDashboard,
  FileEdit,
  Image as ImageIcon,
  Settings,
  ShieldAlert,
  BookOpen,
  Building2,
  CalendarClock,
  ClipboardList,
  MessageSquare,
  Receipt,
  Users,
  LogOut,
  Menu,
  X,
  ExternalLink,
} from "lucide-react";
import type { AdminSession } from "@/lib/auth/session";
import { cn } from "@/lib/cn";

interface AdminWorkspaceShellProps {
  admin: AdminSession;
  title: string;
  subtitle?: string;
  children: ReactNode;
}

const activeNavItems = [
  { name: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
  { name: "Applications", href: "/admin/applications", icon: ClipboardList },
  { name: "Enquiries", href: "/admin/enquiries", icon: MessageSquare },
  {
    name: "Enrollment",
    href: "/admin/enrollment-inquiries",
    icon: Receipt,
  },
  { name: "Courses", href: "/admin/courses", icon: BookOpen },
  { name: "Hotels", href: "/admin/hotels", icon: Building2 },
  { name: "Batches", href: "/admin/batches", icon: CalendarClock },
  { name: "Faculty", href: "/admin/faculty", icon: Users },
  { name: "Website CMS", href: "/admin/cms", icon: FileEdit },
  { name: "Media Library", href: "/admin/media", icon: ImageIcon },
  { name: "Settings & SEO", href: "/admin/settings", icon: Settings },
  { name: "Audit Logs", href: "/admin/audit", icon: ShieldAlert },
];

const upcomingNavItems: { name: string; icon: typeof ClipboardList }[] = [];

export function AdminWorkspaceShell({
  admin,
  title,
  subtitle = "Insider Sri Lanka Hotel Management Institute",
  children,
}: AdminWorkspaceShellProps) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  async function handleSignOut() {
    await signOut({ callbackUrl: "/admin/login" });
  }

  return (
    <div className="flex min-h-screen bg-[#f7f3fa] text-[#1d1230]">
      {sidebarOpen && (
        <div
          aria-hidden="true"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-[#140d24]/65 lg:hidden"
        />
      )}

      {/* Midnight Plum Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col justify-between bg-[#140d24] text-[#f7f3fa] transition-transform duration-300 lg:static lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div>
          <div className="flex items-center justify-between border-b border-[#c6b4e3]/15 px-6 py-5">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#d8b875]/45 bg-[#f7f3fa] p-1">
                <Image
                  src="/images1/logo crop isl.webp"
                  alt="Insider Sri Lanka"
                  width={36}
                  height={36}
                  className="h-full w-full object-contain"
                />
              </span>
              <div>
                <p className="font-geist text-base font-medium leading-tight text-[#f7f3fa]">
                  Insider Sri Lanka
                </p>
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#d8b875]">
                  Royal Admin CMS
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close sidebar"
              className="flex h-11 w-11 items-center justify-center text-[#c6b4e3] hover:text-[#f7f3fa] lg:hidden"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <nav aria-label="Admin Navigation" className="p-4 space-y-1">
            {activeNavItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === "/admin/dashboard"
                  ? pathname === item.href
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "font-geist flex min-h-11 items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-[#46266e] text-[#d8b875] border border-[#d8b875]/35"
                      : "text-[#c6b4e3] hover:bg-[#211330] hover:text-[#f7f3fa]"
                  )}
                >
                  <Icon className="h-4 w-4 text-[#d8b875]" />
                  <span>{item.name}</span>
                </Link>
              );
            })}

            <div className="pt-4 pb-1 px-3.5">
              <p className="text-[10px] uppercase tracking-[0.2em] text-[#a998c7]/65">
                Upcoming Modules
              </p>
            </div>

            {upcomingNavItems.map((mod) => {
              const Icon = mod.icon;
              return (
                <div
                  key={mod.name}
                  className="flex items-center justify-between rounded-xl px-3.5 py-2 text-xs text-[#a998c7]/65"
                >
                  <span className="flex items-center gap-3">
                    <Icon className="h-4 w-4" />
                    <span>{mod.name}</span>
                  </span>
                  <span className="rounded-full border border-[#c6b4e3]/15 px-2 py-0.5 text-[9px] uppercase tracking-wider">
                    Soon
                  </span>
                </div>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-[#c6b4e3]/15 p-4 space-y-2">
          <Link
            href="/"
            className="flex min-h-11 items-center justify-between rounded-xl border border-[#c6b4e3]/20 px-3.5 py-3 text-sm text-[#c6b4e3] transition-colors hover:border-[#d8b875]/50 hover:text-[#d8b875]"
          >
            <span>Public Website</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
          <button
            type="button"
            onClick={handleSignOut}
            className="flex min-h-11 w-full items-center gap-2.5 rounded-xl px-3.5 py-3 text-sm font-medium text-red-200/90 transition-colors hover:bg-red-950/50"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex flex-1 flex-col">
        <header className="flex items-center justify-between gap-3 border-b border-[#46266e]/12 bg-white px-4 py-3 sm:px-8 sm:py-4">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#46266e]/20 text-[#1d1230] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="font-geist text-lg font-medium tracking-tight text-[#1d1230] sm:text-2xl">
                {title}
              </h1>
              <p className="text-xs text-[#5a4875]">{subtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-xs font-medium text-[#1d1230]">
                {admin.email}
              </p>
              <p className="text-[10px] uppercase tracking-[0.16em] text-[#7145a0]">
                {admin.role}
              </p>
            </div>
            <button
              type="button"
              onClick={handleSignOut}
              className="font-geist inline-flex items-center gap-2 rounded-full border border-[#46266e]/25 px-4 py-2 text-xs font-medium text-[#1d1230] transition-colors hover:bg-[#46266e] hover:text-[#f7f3fa]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-5 sm:p-8">{children}</main>
      </div>
    </div>
  );
}
