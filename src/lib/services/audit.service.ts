import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/db/connection";
import { AdminAuditLogModel } from "@/models/AdminAuditLog";

export interface AuditLogInput {
  adminId?: string | null;
  adminEmail: string;
  action: string;
  resourceType: string;
  resourceId?: string | null;
  metadata?: Record<string, string | number | boolean | null>;
}

/**
 * Persists an administrative audit event to MongoDB.
 * Never logs passwords, hashes, tokens, or raw secrets.
 */
export async function recordAuditLog(input: AuditLogInput): Promise<void> {
  try {
    await connectToDatabase();
    await AdminAuditLogModel.create({
      adminId:
        input.adminId && mongoose.isValidObjectId(input.adminId)
          ? new mongoose.Types.ObjectId(input.adminId)
          : null,
      adminEmail: input.adminEmail.trim().toLowerCase(),
      action: input.action,
      resourceType: input.resourceType,
      resourceId: input.resourceId ?? null,
      metadata: input.metadata ?? {},
    });
  } catch {
    // Audit logging failures should never expose secrets or crash auth flows
  }
}
