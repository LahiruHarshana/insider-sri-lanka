import mongoose, { Schema, model, models, type Model } from "mongoose";

export const ADMIN_ROLES = ["SUPER_ADMIN"] as const;
export type AdminRole = (typeof ADMIN_ROLES)[number];

export interface IAdminUser {
  _id: mongoose.Types.ObjectId;
  email: string;
  passwordHash: string;
  role: AdminRole;
  isActive: boolean;
  lastLoginAt: Date | null;
  passwordChangedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface SafeAdminUser {
  id: string;
  email: string;
  role: AdminRole;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
}

const adminUserSchema = new Schema<IAdminUser>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 254,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    role: {
      type: String,
      enum: ADMIN_ROLES,
      default: "SUPER_ADMIN",
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
      required: true,
    },
    lastLoginAt: {
      type: Date,
      default: null,
    },
    passwordChangedAt: {
      type: Date,
      default: () => new Date(),
      required: true,
    },
  },
  {
    collection: "admin_users",
    timestamps: true,
  }
);

adminUserSchema.index({ email: 1 }, { unique: true });
adminUserSchema.index({ isActive: 1, role: 1 });

export function serializeAdminUser(user: IAdminUser): SafeAdminUser {
  return {
    id: user._id.toString(),
    email: user.email,
    role: user.role,
    isActive: user.isActive,
    lastLoginAt: user.lastLoginAt ? user.lastLoginAt.toISOString() : null,
    createdAt: user.createdAt.toISOString(),
  };
}

export const AdminUserModel: Model<IAdminUser> =
  (models.AdminUser as Model<IAdminUser> | undefined) ??
  model<IAdminUser>("AdminUser", adminUserSchema);
