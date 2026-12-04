/**
 * Production HTTP security headers, applied once per response in
 * next.config.ts (production only — dev keeps its own tooling).
 *
 * Everything the site loads is self-hosted (fonts via next/font, logos
 * in public/), so the CSP can be strict: no external origins at all.
 * The only relaxations are the two Next.js requirements — inline
 * bootstrap scripts and inline (Tailwind) styles.
 */

export interface SecurityHeader {
  key: string;
  value: string;
}

/**
 * Content-Security-Policy for the production app.
 * - `frame-ancestors 'none'` + `object-src 'none'` kill framing and
 *   plugin embeds entirely.
 * - `base-uri 'self'` / `form-action 'self'` block injection-based
 *   redirection of document base and form targets.
 * - `upgrade-insecure-requests` covers any accidental http:// asset URL.
 */
export const contentSecurityPolicy =
  [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self' data:",
    "connect-src 'self'",
    "media-src 'self'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "upgrade-insecure-requests",
  ].join("; ");

/** Headers every production response carries. */
export function securityHeaders(): SecurityHeader[] {
  return [
    { key: "Content-Security-Policy", value: contentSecurityPolicy },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "X-Frame-Options", value: "DENY" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    {
      key: "Permissions-Policy",
      value: "camera=(), microphone=(), geolocation=(), interest-cohort=()",
    },
    // Two years — the site is HTTPS-only behind Vercel, and subdomains
    // (none currently) inherit the same guarantee.
    { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
    { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  ];
}
