/**
 * Cloudinary Media Contract
 *
 * Prepared for Milestone 02+ (Admin Media Library & Faculty Portrait Uploads).
 * Public editorial assets currently resolve from `/public/images/editorial/`.
 */
export interface CloudinaryStatus {
  configured: boolean;
  cloudName: string | null;
}

export function getCloudinaryStatus(): CloudinaryStatus {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ?? null;
  return {
    configured: Boolean(cloudName),
    cloudName,
  };
}
