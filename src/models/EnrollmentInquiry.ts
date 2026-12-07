import mongoose, { Schema, model, models, type Model } from "mongoose";

export interface IEnrollmentInquiry {
  _id: mongoose.Types.ObjectId;
  referenceCode: string;
  fullName: string;
  age: number;
  employment: string;
  courseId: mongoose.Types.ObjectId;
  courseTitle: string;
  paymentSlipUrl: string;
  paymentSlipPublicId: string;
  notes: string;
  idempotencyKey: string | null;
  createdAt: Date;
  updatedAt: Date;
}

const enrollmentInquirySchema = new Schema<IEnrollmentInquiry>(
  {
    referenceCode: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    fullName: { type: String, required: true, trim: true, maxlength: 140 },
    age: { type: Number, required: true, min: 15, max: 80 },
    employment: { type: String, required: true, trim: true, maxlength: 160 },
    courseId: {
      type: Schema.Types.ObjectId,
      ref: "Course",
      required: true,
    },
    courseTitle: { type: String, required: true, trim: true, maxlength: 200 },
    paymentSlipUrl: { type: String, required: true, trim: true, maxlength: 500 },
    paymentSlipPublicId: {
      type: String,
      default: "",
      trim: true,
      maxlength: 200,
    },
    notes: { type: String, default: "", trim: true, maxlength: 1500 },
    idempotencyKey: {
      type: String,
      trim: true,
      maxlength: 120,
    },
  },
  {
    collection: "enrollment_inquiries",
    timestamps: true,
  }
);

enrollmentInquirySchema.index(
  { idempotencyKey: 1 },
  {
    unique: true,
    partialFilterExpression: { idempotencyKey: { $type: "string" } },
  }
);
enrollmentInquirySchema.index({ courseId: 1, createdAt: -1 });
enrollmentInquirySchema.index({ createdAt: -1 });

export const EnrollmentInquiryModel: Model<IEnrollmentInquiry> =
  (models.EnrollmentInquiry as Model<IEnrollmentInquiry> | undefined) ??
  model<IEnrollmentInquiry>("EnrollmentInquiry", enrollmentInquirySchema);