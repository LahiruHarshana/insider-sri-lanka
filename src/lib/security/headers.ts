export function buildContentSecurityPolicy(isDev: boolean = false): string {
  const scriptSrc = isDev
    ? "'self' 'unsafe-inline' 'unsafe-eval'"
    : "'self' 'unsafe-inline'";

  return [
    "default-src 'self'",
    `script-src ${scriptSrc}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https://res.cloudinary.com",
    "font-src 'self' data:",
    "connect-src 'self' https://api.cloudinary.com https://res.cloudinary.com",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "object-src 'none'",
  ].join("; ");
}

/**
 * Two-year HSTS with includeSubDomains.
 * `preload` is omitted unless the deployment explicitly sets HSTS_PRELOAD=true
 * after the owner confirms domain ownership and HTTPS on the subdomains that
 * would be locked in.
 */
export function buildStrictTransportSecurity(preload: boolean = false): string {
  const value = "max-age=63072000; includeSubDomains";
  return preload ? `${value}; preload` : value;
}

export function getGlobalSecurityHeaders(isDev: boolean = false) {
  const headers = [
    { key: "Content-Security-Policy", value: buildContentSecurityPolicy(isDev) },
    { key: "X-Frame-Options", value: "DENY" },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    {
      key: "Permissions-Policy",
      value: "camera=(), microphone=(), geolocation=()",
    },
  ];

  if (!isDev) {
    headers.push({
      key: "Strict-Transport-Security",
      value: buildStrictTransportSecurity(process.env.HSTS_PRELOAD === "true"),
    });
  }

  return headers;
}
