/**
 * Single source of truth for the site's identity strings and canonical
 * origin. NEXT_PUBLIC_SITE_URL wins when set; Vercel automatically
 * injects VERCEL_PROJECT_PRODUCTION_URL (the stable production domain),
 * so production SEO works with zero manual configuration; local dev
 * falls back to localhost.
 */
export const siteTitle = "Football Battle Arena";
export const siteDescription =
  "Choose your team, meet its captain, and enter the arena. A cinematic football team universe.";

/**
 * Reduces a configured URL to a bare origin ("https://example.com").
 * Accepts a full URL or a bare host (Vercel injects hosts without a
 * scheme). Anything empty, unparsable, or not http(s) yields undefined
 * so the next candidate is used — a typo in an env var must never
 * crash the build via `new URL()` in the root layout.
 */
export function normalizeOrigin(url: string | undefined | null): string | undefined {
  const trimmed = url?.trim();
  if (!trimmed) return undefined;
  const candidate = /^[a-z][a-z\d+.-]*:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return undefined;
    if (!parsed.hostname) return undefined;
    return parsed.origin;
  } catch {
    return undefined;
  }
}

/** First usable origin among the candidates, else local dev. */
export function resolveSiteOrigin(...candidates: Array<string | undefined | null>): string {
  for (const candidate of candidates) {
    const origin = normalizeOrigin(candidate);
    if (origin) return origin;
  }
  return "http://localhost:3000";
}

export const siteOrigin = resolveSiteOrigin(
  process.env.NEXT_PUBLIC_SITE_URL,
  process.env.VERCEL_PROJECT_PRODUCTION_URL
);
