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

function normalizeOrigin(url: string | undefined): string | undefined {
  if (!url) return undefined;
  const trimmed = url.trim().replace(/\/+$/, "");
  return trimmed.startsWith("http") ? trimmed : `https://${trimmed}`;
}

export const siteOrigin =
  normalizeOrigin(process.env.NEXT_PUBLIC_SITE_URL) ??
  normalizeOrigin(process.env.VERCEL_PROJECT_PRODUCTION_URL) ??
  "http://localhost:3000";
