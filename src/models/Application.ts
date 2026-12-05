import mongoose, { Schema, model, models, type Model } from "mongoose";
import {
  APPLICATION_STATUSES,
  type ApplicationStatus,
} from "@/lib/admissions/constants";

export { APPLICATION_STATUSES, type ApplicationStatus };

export interface IApplicationHistoryEntry {
  fromStatus: ApplicationStatus | null;
  toStatus: ApplicationStatus;
  changedBy: mongoose.Types.ObjectId | null;
  changedByEmail: string;
  note: string;
  changedAt: Date;
}

export interface IApplication {
  _id: mongoose.Types.ObjectId;
  referenceCode: string;
  fullName: string;
  whatsappNumber: string;
  email: string;
  cityDistrict: string;
  courseId: mongoose.Types.ObjectId;
  batchId: mongoose.Types.ObjectId | null;
  message: string;
  status: ApplicationStatus;
  internalNotes: string;
  idempotencyKey: string | null;
  privacyAcknowledged: boolean;
  accuracyConfirmed: boolean;
  submittedAt: Date;
  reviewedAt: Date | null;
  approvedAt: Date | null;
  rejectedAt: Date | null;
  reviewedBy: mongoose.Types.ObjectId | null;
  decisionMeta: {
    decidedBy: mongoose.Types.ObjectId | null;
    decidedAt: Date | null;
    reason: string;
  };
  statusHistory: IApplicationHistoryEntry[];
  revision: number;
  createdAt: Date;
  updatedAt: Date;
}

const applicationHistorySchema = new Schema<IApplicationHistoryEntry>(
  {
    fromStatus: {
      type: String,
      enum: [...APPLICATION_STATUSES, null],
      default: null,
    },
    toStatus: {
      type: String,
      enum: APPLICATION_STATUSES,
      required: true,
    },
    changedBy: {
      type: Schema.Types.ObjectId,
      ref: "AdminUser",
      default: null,
    },
    changedByEmail: { type: String, default: "public_applicant", trim: true },
    note: { type: String, default: "", trim: true, maxlength: 1000 },
    changedAt: { type: Date, default: Date.now, required: true },
  },
  { _id: false }
);

const applicationSchema = new Schema<IApplication>(
  {
    referenceCode: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    fullName: { type: String, required: true, trim: true, maxlength: 140 },
    whatsappNumber: { type: String, required: true, trim: true, maxlength: 28 },
    email: { type: String, default: "", lowercase: true, trim: true, maxlength: 160 },
    cityDistrict: { type: String, required: true, trim: true, maxlength: 100 },
    courseId: {
      type: Schema.Types.ObjectId,
      ref: "Course",
      required: true,
    },
    batchId: {
      type: Schema.Types.ObjectId,
      ref: "CourseBatch",
      default: null,
    },
    message: { type: String, default: "", trim: true, maxlength: 1500 },
    status: {
      type: String,
      enum: APPLICATION_STATUSES,
      default: "NEW",
      required: true,
    },
    internalNotes: { type: String, default: "", trim: true, maxlength: 4000 },
    idempotencyKey: {
      type: String,
      trim: true,
      maxlength: 120,
    },
    privacyAcknowledged: { type: Boolean, default: true, required: true },
    accuracyConfirmed: { type: Boolean, default: true, required: true },
    submittedAt: { type: Date, default: Date.now, required: true },
    reviewedAt: { type: Date, default: null },
    approvedAt: { type: Date, default: null },
    rejectedAt: { type: Date, default: null },
    reviewedBy: {
      type: Schema.Types.ObjectId,
      ref: "AdminUser",
      default: null,
    },
    decisionMeta: {
      decidedBy: {
        type: Schema.Types.ObjectId,
        ref: "AdminUser",
        default: null,
      },
      decidedAt: { type: Date, default: null },
      reason: { type: String, default: "", trim: true, maxlength: 1000 },
    },
    statusHistory: {
      type: [applicationHistorySchema],
      default: [],
    },
    revision: { type: Number, default: 1, min: 1, required: true },
  },
  {
    collection: "applications",
    timestamps: true,
  }
);

applicationSchema.index(
  { idempotencyKey: 1 },
  {
    unique: true,
    partialFilterExpression: { idempotencyKey: { $type: "string" } },
  }
);
applicationSchema.index({ status: 1, submittedAt: -1 });
applicationSchema.index({ courseId: 1, batchId: 1, status: 1 });
applicationSchema.index({ batchId: 1, status: 1 });

export const ApplicationModel: Model<IApplication> =
  (models.Application as Model<IApplication> | undefined) ??
  model<IApplication>("Application", applicationSchema);
