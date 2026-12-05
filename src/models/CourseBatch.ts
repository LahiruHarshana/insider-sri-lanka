import mongoose, { Schema, model, models, type Model } from "mongoose";

export const BATCH_STATUSES = [
  "DRAFT",
  "UPCOMING",
  "OPEN",
  "CLOSED",
  "IN_PROGRESS",
  "COMPLETED",
  "CANCELLED",
] as const;
export type BatchStatus = (typeof BATCH_STATUSES)[number];

export const BATCH_ALLOWED_TRANSITIONS: Record<
  BatchStatus,
  readonly BatchStatus[]
> = {
  DRAFT: ["UPCOMING", "OPEN", "CANCELLED"],
  UPCOMING: ["OPEN", "CLOSED", "CANCELLED"],
  OPEN: ["CLOSED", "IN_PROGRESS", "CANCELLED"],
  CLOSED: ["OPEN", "IN_PROGRESS", "CANCELLED"],
  IN_PROGRESS: ["COMPLETED", "CANCELLED"],
  COMPLETED: [],
  CANCELLED: [],
};

export interface ICourseBatch {
  _id: mongoose.Types.ObjectId;
  courseId: mongoose.Types.ObjectId;
  batchName: string;
  batchReference: string;
  startDate: Date | null;
  endDate: Date | null;
  applicationOpenDate: Date | null;
  applicationCloseDate: Date | null;
  schedule: string;
  deliveryMode: string;
  applicationsOpen: boolean;
  capacity: number | null;
  reservedSeats: number;
  status: BatchStatus;
  internalNotes: string;
  revision: number;
  createdAt: Date;
  updatedAt: Date;
}

const courseBatchSchema = new Schema<ICourseBatch>(
  {
    courseId: {
      type: Schema.Types.ObjectId,
      ref: "Course",
      required: true,
    },
    batchName: { type: String, required: true, trim: true, maxlength: 140 },
    batchReference: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      maxlength: 60,
    },
    startDate: { type: Date, default: null },
    endDate: { type: Date, default: null },
    applicationOpenDate: { type: Date, default: null },
    applicationCloseDate: { type: Date, default: null },
    schedule: { type: String, required: true, trim: true },
    deliveryMode: { type: String, default: "Online & Practical", trim: true },
    applicationsOpen: { type: Boolean, default: false, required: true },
    capacity: { type: Number, default: null, min: 1 },
    reservedSeats: { type: Number, default: 0, min: 0, required: true },
    status: {
      type: String,
      enum: BATCH_STATUSES,
      default: "DRAFT",
      required: true,
    },
    internalNotes: { type: String, default: "", trim: true, maxlength: 1000 },
    revision: { type: Number, default: 1, min: 1, required: true },
  },
  {
    collection: "course_batches",
    timestamps: true,
  }
);

courseBatchSchema.index({ batchReference: 1 }, { unique: true });
courseBatchSchema.index({ courseId: 1, status: 1 });
courseBatchSchema.index({ applicationsOpen: 1, status: 1 });

export const CourseBatchModel: Model<ICourseBatch> =
  (models.CourseBatch as Model<ICourseBatch> | undefined) ??
  model<ICourseBatch>("CourseBatch", courseBatchSchema);
