import type { Metadata } from "next";
import { requireSuperAdmin } from "@/lib/auth/session";
import { connectToDatabase, isDatabaseConfigured } from "@/lib/db/connection";
import { getCloudinaryStatus } from "@/lib/cloudinary/config";
import { MediaAssetModel } from "@/models/MediaAsset";
import { AdminWorkspaceShell } from "@/components/admin/AdminWorkspaceShell";
import {
  MediaLibraryClient,
  type MediaAssetItem,
} from "@/components/admin/MediaLibraryClient";

export const metadata: Metadata = {
  title: "Media Library | Insider Sri Lanka Admin",
  robots: { index: false, follow: false },
};

export default async function AdminMediaPage() {
  const admin = await requireSuperAdmin();
  const cloudinaryStatus = getCloudinaryStatus();
  let assets: MediaAssetItem[] = [];

  if (isDatabaseConfigured()) {
    try {
      await connectToDatabase();
      const rows = await MediaAssetModel.find()
        .sort({ createdAt: -1 })
        .limit(100)
        .lean();
      assets = rows.map((row) => ({
        id: row._id.toString(),
        publicId: row.publicId,
        secureUrl: row.secureUrl,
        width: row.width,
        height: row.height,
        fileSize: row.fileSize,
        altText: row.altText,
        createdAt: row.createdAt.toISOString(),
      }));
    } catch {
      assets = [];
    }
  }

  return (
    <AdminWorkspaceShell
      admin={admin}
      title="Cloudinary Media Library"
      subtitle="Signed Uploads & Asset Registry"
    >
      <MediaLibraryClient
        initialAssets={assets}
        cloudinaryConfigured={cloudinaryStatus.configured}
      />
    </AdminWorkspaceShell>
  );
}
