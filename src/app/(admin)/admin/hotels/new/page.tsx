import type { Metadata } from "next";
import { requireSuperAdmin } from "@/lib/auth/session";
import { AdminWorkspaceShell } from "@/components/admin/AdminWorkspaceShell";
import { HotelFormClient } from "@/components/admin/hotels/HotelFormClient";

export const metadata: Metadata = {
  title: "Add Hotel | Insider Sri Lanka Admin",
  robots: { index: false, follow: false },
};

export default async function AdminNewHotelPage() {
  const admin = await requireSuperAdmin();
  return (
    <AdminWorkspaceShell
      admin={admin}
      title="Add Hotel"
      subtitle="Create a managed property profile"
    >
      <HotelFormClient mode="create" />
    </AdminWorkspaceShell>
  );
}