import mongoose, { Schema, model, models, type Model } from "mongoose";
import { PUBLICATION_STATUSES, type PublicationStatus } from "@/models/Course";

export interface IFaculty {
  _id: mongoose.Types.ObjectId;
  name: string;
  professionalTitle: string;
  academicTitle: string;
  shortBio: string;
  biography: string;
  specialization: string;
  specializations: string[];
  qualifications: string[];
  imageAssetId: mongoose.Types.ObjectId | null;
  portraitUrl: string;
  assignedCourses: mongoose.Types.ObjectId[];
  displayOrder: number;
  publicationStatus: PublicationStatus;
  revision: number;
  publishedSnapshot: Record<string, unknown> | null;
  publishedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const facultySchema = new Schema<IFaculty>(
  {
    name: { type: String, required: true, trim: true, maxlength: 160 },
    professionalTitle: { type: String, default: "", trim: true, maxlength: 160 },
    academicTitle: { type: String, required: true, trim: true, maxlength: 160 },
    shortBio: { type: String, default: "", trim: true, maxlength: 400 },
    biography: { type: String, default: "", trim: true },
    specialization: { type: String, required: true, trim: true },
    specializations: { type: [String], default: [] },
    qualifications: { type: [String], default: [] },
    imageAssetId: {
      type: Schema.Types.ObjectId,
      ref: "MediaAsset",
      default: null,
    },
    portraitUrl: { type: String, default: "", trim: true },
    assignedCourses: {
      type: [{ type: Schema.Types.ObjectId, ref: "Course" }],
      default: [],
    },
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
    collection: "faculty",
    timestamps: true,
  }
);

facultySchema.index({ displayOrder: 1, publicationStatus: 1 });
facultySchema.index({ name: 1 });

export const FacultyModel: Model<IFaculty> =
  (models.Faculty as Model<IFaculty> | undefined) ??
  model<IFaculty>("Faculty", facultySchema);
