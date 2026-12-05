import mongoose, { Schema, model, models, type Model } from "mongoose";

export const PAGE_STATUSES = ["DRAFT", "PUBLISHED", "ARCHIVED"] as const;
export type PageStatus = (typeof PAGE_STATUSES)[number];

export interface ISitePage {
  _id: mongoose.Types.ObjectId;
  slug: string;
  title: string;
  status: PageStatus;
  draft: Record<string, unknown>;
  published: Record<string, unknown> | null;
  revision: number;
  publishedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const sitePageSchema = new Schema<ISitePage>(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 120,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 160,
    },
    status: {
      type: String,
      enum: PAGE_STATUSES,
      default: "DRAFT",
      required: true,
    },
    draft: {
      type: Schema.Types.Mixed,
      required: true,
      default: () => ({}),
    },
    published: {
      type: Schema.Types.Mixed,
      default: null,
    },
    revision: {
      type: Number,
      default: 1,
      min: 1,
      required: true,
    },
    publishedAt: {
      type: Date,
      default: null,
    },
  },
  {
    collection: "site_pages",
    timestamps: true,
  }
);

sitePageSchema.index({ slug: 1 }, { unique: true });
sitePageSchema.index({ status: 1 });

export const SitePageModel: Model<ISitePage> =
  (models.SitePage as Model<ISitePage> | undefined) ??
  model<ISitePage>("SitePage", sitePageSchema);
