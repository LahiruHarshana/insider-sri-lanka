import { Schema, model, models, type Model } from "mongoose";

export interface ILoginAttempt {
  key: string;
  count: number;
  windowStart: Date;
  blockedUntil: Date | null;
  expiresAt: Date;
}

const loginAttemptSchema = new Schema<ILoginAttempt>(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      maxlength: 256,
    },
    count: {
      type: Number,
      required: true,
      default: 1,
      min: 0,
    },
    windowStart: {
      type: Date,
      required: true,
      default: () => new Date(),
    },
    blockedUntil: {
      type: Date,
      default: null,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
  },
  {
    collection: "login_attempts",
  }
);

loginAttemptSchema.index({ key: 1 }, { unique: true });
loginAttemptSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const LoginAttemptModel: Model<ILoginAttempt> =
  (models.LoginAttempt as Model<ILoginAttempt> | undefined) ??
  model<ILoginAttempt>("LoginAttempt", loginAttemptSchema);
