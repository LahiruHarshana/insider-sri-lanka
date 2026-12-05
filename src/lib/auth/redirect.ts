/**
 * Validates post-login redirect targets to prevent open-redirect vulnerabilities.
 * Only permits relative paths under `/admin`.
 */
export function sanitizeAdminRedirect(
  target: string | null | undefined,
  fallback: string = "/admin/dashboard"
): string {
  if (!target || typeof target !== "string") {
    return fallback;
  }

  const trimmed = target.trim();
  if (!trimmed.startsWith("/admin") || trimmed.startsWith("//")) {
    return fallback;
  }

  if (trimmed === "/admin/login") {
    return fallback;
  }

  return trimmed;
}
