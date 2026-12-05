import mongoose, { Schema, model, models, type Model } from "mongoose";

export const PUBLICATION_STATUSES = ["DRAFT", "PUBLISHED", "ARCHIVED"] as const;
export type PublicationStatus = (typeof PUBLICATION_STATUSES)[number];

export const FEE_DISPLAY_MODES = [
  "FIXED_PRICE",
  "ENQUIRE_FOR_FEE",
  "NOT_CONFIRMED",
] as const;
export type FeeDisplayMode = (typeof FEE_DISPLAY_MODES)[number];

export const CURRICULUM_TYPES = ["MODULES", "TIERED_LEVELS"] as const;
export type CurriculumType = (typeof CURRICULUM_TYPES)[number];

export interface ICourseModule {
  number: string;
  title: string;
  summary: string;
  topics: string[];
}

export interface ICourseLevel {
  levelCode: string;
  title: string;
  duration: string;
  liveHours?: string;
  practicalCamp: string;
  feeDisplayMode: FeeDisplayMode;
  feeAmount: number | null;
  feeLabel: string;
  summary: string;
}

export interface ICourse {
  _id: mongoose.Types.ObjectId;
  title: string;
  slug: string;
  shortDescription: string;
  description: string;
  academicDivision: string;
  durationValue: number | null;
  durationUnit: string;
  duration: string;
  lectureHours: string;
  deliveryMode: string;
  targetAudience: string;
  outcomes: string[];
  scheduleDays: string;
  sessionStartTime: string;
  sessionEndTime: string;
  timezone: string;
  schedule: string;
  feeCurrency: string;
  feeDisplayMode: FeeDisplayMode;
  feeAmount: number | null;
  feeDescription: string;
  feeLabel: string;
  curriculumType: CurriculumType;
  modules: ICourseModule[];
  levels: ICourseLevel[];
  facultyRefs: mongoose.Types.ObjectId[];
  imageAssetId: mongoose.Types.ObjectId | null;
  imageUrl: string;
  featured: boolean;
  displayOrder: number;
  publicationStatus: PublicationStatus;
  revision: number;
  publishedSnapshot: Record<string, unknown> | null;
  publishedAt: Date | null;
  seo: {
    title: string;
    description: string;
    ogImage: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

const courseSchema = new Schema<ICourse>(
  {
    title: { type: String, required: true, trim: true, maxlength: 180 },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 140,
    },
    shortDescription: { type: String, default: "", trim: true, maxlength: 400 },
    description: { type: String, required: true, trim: true },
    academicDivision: { type: String, required: true, trim: true },
    durationValue: { type: Number, default: null, min: 1 },
    durationUnit: { type: String, default: "Weeks", trim: true },
    duration: { type: String, required: true, trim: true },
    lectureHours: { type: String, default: "", trim: true },
    deliveryMode: { type: String, default: "", trim: true },
    targetAudience: { type: String, default: "", trim: true },
    outcomes: { type: [String], default: [] },
    scheduleDays: { type: String, default: "", trim: true },
    sessionStartTime: { type: String, default: "", trim: true },
    sessionEndTime: { type: String, default: "", trim: true },
    timezone: { type: String, default: "Asia/Colombo", trim: true },
    schedule: { type: String, required: true, trim: true },
    feeCurrency: { type: String, default: "LKR", trim: true },
    feeDisplayMode: {
      type: String,
      enum: FEE_DISPLAY_MODES,
      default: "NOT_CONFIRMED",
      required: true,
    },
    feeAmount: { type: Number, default: null, min: 0 },
    feeDescription: { type: String, default: "", trim: true },
    feeLabel: { type: String, required: true, trim: true },
    curriculumType: {
      type: String,
      enum: CURRICULUM_TYPES,
      default: "MODULES",
      required: true,
    },
    modules: {
      type: [
        {
          number: { type: String, required: true, trim: true },
          title: { type: String, required: true, trim: true },
          summary: { type: String, required: true, trim: true },
          topics: { type: [String], default: [] },
        },
      ],
      default: [],
    },
    levels: {
      type: [
        {
          levelCode: { type: String, required: true, trim: true },
          title: { type: String, required: true, trim: true },
          duration: { type: String, required: true, trim: true },
          liveHours: { type: String, default: "", trim: true },
          practicalCamp: { type: String, required: true, trim: true },
          feeDisplayMode: {
            type: String,
            enum: FEE_DISPLAY_MODES,
            default: "NOT_CONFIRMED",
          },
          feeAmount: { type: Number, default: null, min: 0 },
          feeLabel: { type: String, required: true, trim: true },
          summary: { type: String, required: true, trim: true },
        },
      ],
      default: [],
    },
    facultyRefs: {
      type: [{ type: Schema.Types.ObjectId, ref: "Faculty" }],
      default: [],
    },
    imageAssetId: {
      type: Schema.Types.ObjectId,
      ref: "MediaAsset",
      default: null,
    },
    imageUrl: { type: String, default: "", trim: true },
    featured: { type: Boolean, default: true, required: true },
    displayOrder: { type: Number, default: 0, required: true },
    publicationStatus: {
      type: String,
      enum: PUBLICATION_STATUSES,
      default: "DRAFT",
      required: true,
    },
    revision: { type: Number, default: 1, min: 1, required: true },
    publishedSnapshot: { type: Schema.Types.Mixed, default: null },
    publishedAt: { type: Date, default: null },
    seo: {
      title: { type: String, default: "", trim: true },
      description: { type: String, default: "", trim: true },
      ogImage: { type: String, default: "", trim: true },
    },
  },
  {
    collection: "courses",
    timestamps: true,
  }
);

courseSchema.index({ slug: 1 }, { unique: true });
courseSchema.index({ publicationStatus: 1, displayOrder: 1 });
courseSchema.index({ featured: 1, publicationStatus: 1 });

export const CourseModel: Model<ICourse> =
  (models.Course as Model<ICourse> | undefined) ??
  model<ICourse>("Course", courseSchema);
