import mongoose, { Schema, model, models, type Model } from "mongoose";

export interface IMediaAsset {
  _id: mongoose.Types.ObjectId;
  publicId: string;
  secureUrl: string;
  resourceType: "image" | "video" | "raw";
  width: number;
  height: number;
  fileSize: number;
  altText: string;
  uploadedBy: mongoose.Types.ObjectId | null;
  createdAt: Date;
}

const mediaAssetSchema = new Schema<IMediaAsset>(
  {
    publicId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    secureUrl: {
      type: String,
      required: true,
      trim: true,
    },
    resourceType: {
      type: String,
      enum: ["image", "video", "raw"],
      default: "image",
      required: true,
    },
    width: { type: Number, required: true, min: 0 },
    height: { type: Number, required: true, min: 0 },
    fileSize: { type: Number, required: true, min: 0 },
    altText: { type: String, required: true, trim: true, maxlength: 300 },
    uploadedBy: {
      type: Schema.Types.ObjectId,
      ref: "AdminUser",
      default: null,
    },
  },
  {
    collection: "media_assets",
    timestamps: { createdAt: true, updatedAt: false },
  }
);

mediaAssetSchema.index({ publicId: 1 }, { unique: true });
mediaAssetSchema.index({ createdAt: -1 });

export const MediaAssetModel: Model<IMediaAsset> =
  (models.MediaAsset as Model<IMediaAsset> | undefined) ??
  model<IMediaAsset>("MediaAsset", mediaAssetSchema);
