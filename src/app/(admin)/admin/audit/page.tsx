import type { Metadata } from "next";
import { requireSuperAdmin } from "@/lib/auth/session";
import { connectToDatabase, isDatabaseConfigured } from "@/lib/db/connection";
import { AdminAuditLogModel } from "@/models/AdminAuditLog";
import { AdminWorkspaceShell } from "@/components/admin/AdminWorkspaceShell";

export const metadata: Metadata = {
  title: "Audit Logs | Insider Sri Lanka Admin",
  robots: { index: false, follow: false },
};

export default async function AdminAuditPage() {
  const admin = await requireSuperAdmin();

  let logs: {
    id: string;
    adminEmail: string;
    action: string;
    resourceType: string;
    resourceId: string | null;
    createdAt: string;
  }[] = [];

  if (isDatabaseConfigured()) {
    try {
      await connectToDatabase();
      const rows = await AdminAuditLogModel.find()
        .sort({ createdAt: -1 })
        .limit(100)
        .lean();
      logs = rows.map((row) => ({
        id: row._id.toString(),
        adminEmail: row.adminEmail,
        action: row.action,
        resourceType: row.resourceType,
        resourceId: row.resourceId,
        createdAt: row.createdAt.toISOString(),
      }));
    } catch {
      logs = [];
    }
  }

  return (
    <AdminWorkspaceShell
      admin={admin}
      title="Admin Audit Logs"
      subtitle="Authentication & CMS Activity Trail"
    >
      <div className="overflow-hidden rounded-2xl border border-[#46266e]/15 bg-white">
        {logs.length === 0 ? (
          <div className="p-10 text-center">
            <p className="font-geist text-base font-medium text-[#1d1230]">
              No audit events recorded yet
            </p>
            <p className="mt-1 text-xs text-[#5a4875]">
              Sign-in attempts, CMS draft/publish revisions, and media actions
              will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#46266e]/12 bg-[#eee8f3]/70 text-[10px] uppercase tracking-[0.18em] text-[#46266e]">
                <tr>
                  <th className="px-5 py-3.5">Timestamp</th>
                  <th className="px-5 py-3.5">Admin</th>
                  <th className="px-5 py-3.5">Action</th>
                  <th className="px-5 py-3.5">Resource</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#46266e]/10">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-[#f7f3fa]/60">
                    <td className="px-5 py-3.5 text-[#5a4875]">
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
                    <td className="px-5 py-3.5 font-medium text-[#1d1230]">
                      {log.adminEmail}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="rounded-full bg-[#eee8f3] px-2.5 py-1 text-[10px] font-medium text-[#46266e]">
                        {log.action}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-[#5a4875]">
                      {log.resourceType}
                      {log.resourceId ? ` (${log.resourceId})` : ""}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminWorkspaceShell>
  );
}
