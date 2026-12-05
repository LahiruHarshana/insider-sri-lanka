import mongoose, { Schema, model, models, type Model } from "mongoose";
import {
  ENQUIRY_KINDS,
  ENQUIRY_STATUSES,
  type EnquiryKind,
  type EnquiryStatus,
} from "@/lib/admissions/constants";

export {
  ENQUIRY_KINDS,
  ENQUIRY_STATUSES,
  type EnquiryKind,
  type EnquiryStatus,
};

export type FollowUpContactMethod =
  | "WHATSAPP"
  | "PHONE_CALL"
  | "EMAIL"
  | "IN_PERSON"
  | "INTERNAL_NOTE";

export interface IEnquiryFollowUp {
  _id: mongoose.Types.ObjectId;
  note: string;
  contactMethod: FollowUpContactMethod;
  outcome: string;
  scheduledFor: Date | null;
  completedAt: Date | null;
  createdBy: mongoose.Types.ObjectId | null;
  createdByEmail: string;
  createdAt: Date;
}

export interface IEnquiryHistoryEntry {
  fromStatus: EnquiryStatus | null;
  toStatus: EnquiryStatus;
  changedBy: mongoose.Types.ObjectId | null;
  changedByEmail: string;
  note: string;
  changedAt: Date;
}

export interface IEnquiry {
  _id: mongoose.Types.ObjectId;
  enquiryReference: string;
  inquiryType: EnquiryKind;
  inquiryLabel: string;
  courseId: mongoose.Types.ObjectId | null;
  fullName: string;
  whatsappNumber: string;
  cityDistrict: string;
  message: string;
  status: EnquiryStatus;
  internalNotes: string;
  idempotencyKey: string | null;
  nextFollowUpAt: Date | null;
  lastContactedAt: Date | null;
  assignedAdminId: mongoose.Types.ObjectId | null;
  followUps: IEnquiryFollowUp[];
  statusHistory: IEnquiryHistoryEntry[];
  revision: number;
  createdAt: Date;
  updatedAt: Date;
}

const followUpSchema = new Schema<IEnquiryFollowUp>(
  {
    note: { type: String, required: true, trim: true, maxlength: 1500 },
    contactMethod: {
      type: String,
      enum: ["WHATSAPP", "PHONE_CALL", "EMAIL", "IN_PERSON", "INTERNAL_NOTE"],
      default: "WHATSAPP",
      required: true,
    },
    outcome: { type: String, default: "", trim: true, maxlength: 300 },
    scheduledFor: { type: Date, default: null },
    completedAt: { type: Date, default: null },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "AdminUser",
      default: null,
    },
    createdByEmail: { type: String, default: "", trim: true },
    createdAt: { type: Date, default: Date.now, required: true },
  },
  { _id: true }
);

const enquiryHistorySchema = new Schema<IEnquiryHistoryEntry>(
  {
    fromStatus: {
      type: String,
      enum: [...ENQUIRY_STATUSES, null],
      default: null,
    },
    toStatus: {
      type: String,
      enum: ENQUIRY_STATUSES,
      required: true,
    },
    changedBy: {
      type: Schema.Types.ObjectId,
      ref: "AdminUser",
      default: null,
    },
    changedByEmail: { type: String, default: "public_enquirer", trim: true },
    note: { type: String, default: "", trim: true, maxlength: 1000 },
    changedAt: { type: Date, default: Date.now, required: true },
  },
  { _id: false }
);

const enquirySchema = new Schema<IEnquiry>(
  {
    enquiryReference: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    inquiryType: {
      type: String,
      enum: ENQUIRY_KINDS,
      required: true,
    },
    inquiryLabel: {
      type: String,
      default: "General Enquiry",
      trim: true,
      maxlength: 120,
    },
    courseId: {
      type: Schema.Types.ObjectId,
      ref: "Course",
      default: null,
    },
    fullName: { type: String, required: true, trim: true, maxlength: 140 },
    whatsappNumber: { type: String, required: true, trim: true, maxlength: 28 },
    cityDistrict: { type: String, required: true, trim: true, maxlength: 100 },
    message: { type: String, default: "", trim: true, maxlength: 1500 },
    status: {
      type: String,
      enum: ENQUIRY_STATUSES,
      default: "NEW",
      required: true,
    },
    internalNotes: { type: String, default: "", trim: true, maxlength: 4000 },
    idempotencyKey: {
      type: String,
      trim: true,
      maxlength: 120,
    },
    nextFollowUpAt: { type: Date, default: null },
    lastContactedAt: { type: Date, default: null },
    assignedAdminId: {
      type: Schema.Types.ObjectId,
      ref: "AdminUser",
      default: null,
    },
    followUps: {
      type: [followUpSchema],
      default: [],
    },
    statusHistory: {
      type: [enquiryHistorySchema],
      default: [],
    },
    revision: { type: Number, default: 1, min: 1, required: true },
  },
  {
    collection: "enquiries",
    timestamps: true,
  }
);

enquirySchema.index(
  { idempotencyKey: 1 },
  {
    unique: true,
    partialFilterExpression: { idempotencyKey: { $type: "string" } },
  }
);
enquirySchema.index({ status: 1, createdAt: -1 });
enquirySchema.index({ inquiryType: 1 });
enquirySchema.index({ nextFollowUpAt: 1 });

export const EnquiryModel: Model<IEnquiry> =
  (models.Enquiry as Model<IEnquiry> | undefined) ??
  model<IEnquiry>("Enquiry", enquirySchema);
