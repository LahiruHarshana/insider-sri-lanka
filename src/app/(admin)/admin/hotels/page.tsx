import type { Metadata } from "next";
import { requireSuperAdmin } from "@/lib/auth/session";
import { connectToDatabase, isDatabaseConfigured } from "@/lib/db/connection";
import { HotelModel } from "@/models/Hotel";
import { AdminWorkspaceShell } from "@/components/admin/AdminWorkspaceShell";
import {
  HotelListClient,
  type AdminHotelListItem,
} from "@/components/admin/hotels/HotelListClient";

export const metadata: Metadata = {
  title: "Hotel Management | Insider Sri Lanka Admin",
  robots: { index: false, follow: false },
};

export default async function AdminHotelsPage() {
  const admin = await requireSuperAdmin();
  const dbConfigured = isDatabaseConfigured();
  let items: AdminHotelListItem[] = [];

  if (dbConfigured) {
    try {
      await connectToDatabase();
      const rows = await HotelModel.find()
        .sort({ displayOrder: 1, name: 1 })
        .limit(100)
        .lean();
      items = rows.map((row) => ({
        id: row._id.toString(),
        name: row.name,
        slug: row.slug,
        city: row.city,
        propertyType: row.propertyType,
        publicationStatus: row.publicationStatus,
        displayOrder: row.displayOrder,
        updatedAt: row.updatedAt.toISOString(),
      }));
    } catch {
      items = [];
    }
  }

  return (
    <AdminWorkspaceShell
      admin={admin}
      title="Hotel Management"
      subtitle="Managed properties displayed on the public website"
    >
      <HotelListClient initialItems={items} dbConfigured={dbConfigured} />
    </AdminWorkspaceShell>
  );
}