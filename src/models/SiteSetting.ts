import mongoose, { Schema, model, models, type Model } from "mongoose";

export interface ISiteSetting {
  _id: mongoose.Types.ObjectId;
  key: string;
  brandName: string;
  instituteName: string;
  academicCenterName: string;
  phones: string[];
  whatsappPrimary: string;
  whatsappSecondary: string;
  address: string;
  socialLinks: {
    platform: string;
    url: string;
  }[];
  branding: {
    forestColor: string;
    goldColor: string;
    ivoryColor: string;
  };
  seoDefaults: {
    title: string;
    description: string;
  };
  regulatoryFooter: string;
  createdAt: Date;
  updatedAt: Date;
}

const siteSettingSchema = new Schema<ISiteSetting>(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      default: "primary",
    },
    brandName: { type: String, required: true, trim: true },
    instituteName: { type: String, required: true, trim: true },
    academicCenterName: { type: String, required: true, trim: true },
    phones: { type: [String], required: true, default: [] },
    whatsappPrimary: { type: String, required: true, trim: true },
    whatsappSecondary: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    socialLinks: {
      type: [
        {
          platform: { type: String, required: true, trim: true },
          url: { type: String, required: true, trim: true },
        },
      ],
      default: [],
    },
    branding: {
      forestColor: { type: String, default: "#1B3B2B", required: true },
      goldColor: { type: String, default: "#C8A24B", required: true },
      ivoryColor: { type: String, default: "#F8F7F4", required: true },
    },
    seoDefaults: {
      title: { type: String, required: true, trim: true },
      description: { type: String, required: true, trim: true },
    },
    regulatoryFooter: { type: String, required: true, trim: true },
  },
  {
    collection: "site_settings",
    timestamps: true,
  }
);

siteSettingSchema.index({ key: 1 }, { unique: true });

export const SiteSettingModel: Model<ISiteSetting> =
  (models.SiteSetting as Model<ISiteSetting> | undefined) ??
  model<ISiteSetting>("SiteSetting", siteSettingSchema);
