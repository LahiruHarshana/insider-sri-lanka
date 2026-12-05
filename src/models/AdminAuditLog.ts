import mongoose, { Schema, model, models, type Model } from "mongoose";

export interface IAdminAuditLog {
  _id: mongoose.Types.ObjectId;
  adminId: mongoose.Types.ObjectId | null;
  adminEmail: string;
  action: string;
  resourceType: string;
  resourceId: string | null;
  metadata: Record<string, string | number | boolean | null>;
  createdAt: Date;
}

const adminAuditLogSchema = new Schema<IAdminAuditLog>(
  {
    adminId: {
      type: Schema.Types.ObjectId,
      ref: "AdminUser",
      default: null,
    },
    adminEmail: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    action: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    resourceType: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    resourceId: {
      type: String,
      default: null,
      maxlength: 120,
    },
    metadata: {
      type: Schema.Types.Mixed,
      default: () => ({}),
    },
  },
  {
    collection: "admin_audit_logs",
    timestamps: { createdAt: true, updatedAt: false },
  }
);

adminAuditLogSchema.index({ createdAt: -1 });
adminAuditLogSchema.index({ adminId: 1, createdAt: -1 });
adminAuditLogSchema.index({ resourceType: 1, action: 1 });

export const AdminAuditLogModel: Model<IAdminAuditLog> =
  (models.AdminAuditLog as Model<IAdminAuditLog> | undefined) ??
  model<IAdminAuditLog>("AdminAuditLog", adminAuditLogSchema);
