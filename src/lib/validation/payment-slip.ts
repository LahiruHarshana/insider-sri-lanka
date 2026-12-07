export const PAYMENT_SLIP_MAX_BYTES = 5 * 1024 * 1024;

export const PAYMENT_SLIP_ALLOWED_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export function assertPaymentSlipFile(file: File): void {
  if (!PAYMENT_SLIP_ALLOWED_MIME_TYPES.includes(file.type as (typeof PAYMENT_SLIP_ALLOWED_MIME_TYPES)[number])) {
    throw new Error("Payment slip must be a JPEG, PNG, or WebP image.");
  }
  if (file.size <= 0) {
    throw new Error("Please select a payment slip image to upload.");
  }
  if (file.size > PAYMENT_SLIP_MAX_BYTES) {
    throw new Error("Payment slip image must be 5 MB or smaller.");
  }
}