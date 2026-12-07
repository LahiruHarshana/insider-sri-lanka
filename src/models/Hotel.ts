import mongoose, { Schema, model, models, type Model } from "mongoose";
import { PUBLICATION_STATUSES, type PublicationStatus } from "@/models/Course";

export interface IHotelGalleryImage {
  url: string;
  alt: string;
}

export interface IHotel {
  _id: mongoose.Types.ObjectId;
  name: string;
  slug: string;
  propertyType: string;
  shortDescription: string;
  description: string;
  city: string;
  locationLine: string;
  address: string;
  phone: string;
  websiteUrl: string;
  mapsUrl: string;
  ratingLabel: string;
  reviewSummary: string;
  highlights: string[];
  heroImageUrl: string;
  cardImageUrl: string;
  gallery: IHotelGalleryImage[];
  featured: boolean;
  displayOrder: number;
  publicationStatus: PublicationStatus;
  revision: number;
  publishedSnapshot: Record<string, unknown> | null;
  publishedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const gallerySchema = new Schema<IHotelGalleryImage>(
  {
    url: { type: String, required: true, trim: true, maxlength: 500 },
    alt: { type: String, default: "", trim: true, maxlength: 200 },
  },
  { _id: false }
);

const hotelSchema = new Schema<IHotel>(
  {
    name: { type: String, required: true, trim: true, maxlength: 180 },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 140,
    },
    propertyType: { type: String, default: "Hotel", trim: true, maxlength: 80 },
    shortDescription: { type: String, default: "", trim: true, maxlength: 400 },
    description: { type: String, required: true, trim: true, maxlength: 4000 },
    city: { type: String, required: true, trim: true, maxlength: 120 },
    locationLine: { type: String, default: "", trim: true, maxlength: 200 },
    address: { type: String, default: "", trim: true, maxlength: 300 },
    phone: { type: String, default: "", trim: true, maxlength: 40 },
    websiteUrl: { type: String, default: "", trim: true, maxlength: 300 },
    mapsUrl: { type: String, default: "", trim: true, maxlength: 500 },
    ratingLabel: { type: String, default: "", trim: true, maxlength: 20 },
    reviewSummary: { type: String, default: "", trim: true, maxlength: 120 },
    highlights: { type: [String], default: [] },
    heroImageUrl: { type: String, default: "", trim: true, maxlength: 500 },
    cardImageUrl: { type: String, default: "", trim: true, maxlength: 500 },
    gallery: { type: [gallerySchema], default: [] },
    featured: { type: Boolean, default: true },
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
  },
  {
    collection: "hotels",
    timestamps: true,
  }
);

hotelSchema.index({ displayOrder: 1, publicationStatus: 1 });
hotelSchema.index({ name: 1 });

export const HotelModel: Model<IHotel> =
  (models.Hotel as Model<IHotel> | undefined) ??
  model<IHotel>("Hotel", hotelSchema);