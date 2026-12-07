import { createCloudinaryUploadSignature, getCloudinaryStatus } from "@/lib/cloudinary/config";
import { ConfigurationError, ValidationError } from "@/lib/errors/app-error";
import {
  PAYMENT_SLIP_ALLOWED_MIME_TYPES,
  PAYMENT_SLIP_MAX_BYTES,
} from "@/lib/validation/payment-slip";

const PAYMENT_SLIP_FOLDER = "insider-sri-lanka/payment-slips";

export interface CloudinaryUploadResult {
  secureUrl: string;
  publicId: string;
}

export function isTrustedPaymentSlipUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed.startsWith("https://res.cloudinary.com/")) {
    return false;
  }
  const status = getCloudinaryStatus();
  if (!status.cloudName) return true;
  return trimmed.includes(`/image/upload/`);
}

export async function uploadImageBufferToCloudinary(
  buffer: Buffer,
  filename: string,
  mimeType: string
): Promise<CloudinaryUploadResult> {
  if (!getCloudinaryStatus().configured) {
    throw new ConfigurationError(
      "Cloudinary is not configured. Payment slip upload is temporarily unavailable."
    );
  }

  if (
    !PAYMENT_SLIP_ALLOWED_MIME_TYPES.includes(
      mimeType as (typeof PAYMENT_SLIP_ALLOWED_MIME_TYPES)[number]
    )
  ) {
    throw new ValidationError(
      "Payment slip must be a JPEG, PNG, or WebP image."
    );
  }
  if (buffer.byteLength > PAYMENT_SLIP_MAX_BYTES) {
    throw new ValidationError("Payment slip image must be 5 MB or smaller.");
  }

  const signed = createCloudinaryUploadSignature(PAYMENT_SLIP_FOLDER);
  const form = new FormData();
  const bytes = new Uint8Array(buffer);
  form.append(
    "file",
    new Blob([bytes], { type: mimeType }),
    filename || "payment-slip"
  );
  form.append("api_key", signed.apiKey);
  form.append("timestamp", String(signed.timestamp));
  form.append("folder", signed.folder);
  form.append("signature", signed.signature);

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${signed.cloudName}/image/upload`,
    { method: "POST", body: form }
  );

  const json = (await res.json().catch(() => null)) as {
    secure_url?: string;
    public_id?: string;
    error?: { message?: string };
  } | null;

  if (!res.ok || !json?.secure_url) {
    throw new ValidationError(
      json?.error?.message ?? "Cloudinary upload failed. Please try again."
    );
  }

  return {
    secureUrl: json.secure_url,
    publicId: json.public_id ?? "",
  };
}