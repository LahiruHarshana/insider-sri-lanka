import crypto from "node:crypto";
import { ConfigurationError } from "@/lib/errors/app-error";

export interface CloudinaryStatus {
  configured: boolean;
  cloudName: string | null;
}

export function getCloudinaryStatus(): CloudinaryStatus {
  const cloudName =
    process.env.CLOUDINARY_CLOUD_NAME ??
    process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ??
    null;
  const hasSecrets = Boolean(
    cloudName &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );
  return {
    configured: hasSecrets,
    cloudName,
  };
}

export interface SignedUploadParams {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  folder: string;
  signature: string;
}

/**
 * Generates a server-signed Cloudinary upload payload without exposing
 * CLOUDINARY_API_SECRET to the browser.
 */
export function createCloudinaryUploadSignature(
  folder: string = "insider-sri-lanka"
): SignedUploadParams {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();

  if (!cloudName || !apiKey || !apiSecret) {
    throw new ConfigurationError(
      "Cloudinary credentials (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET) are not configured."
    );
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const paramsToSign = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
  const signature = crypto
    .createHash("sha1")
    .update(paramsToSign)
    .digest("hex");

  return {
    cloudName,
    apiKey,
    timestamp,
    folder,
    signature,
  };
}
