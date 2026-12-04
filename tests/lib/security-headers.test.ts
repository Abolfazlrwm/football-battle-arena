import { describe, expect, test } from "vitest";

import { contentSecurityPolicy, securityHeaders } from "@/lib/security-headers";

const headers = securityHeaders();
const byKey = new Map(headers.map((h) => [h.key, h.value]));

describe("security headers", () => {
  test("every standard production header is present and non-empty", () => {
    const required = [
      "Content-Security-Policy",
      "X-Content-Type-Options",
      "X-Frame-Options",
      "Referrer-Policy",
      "Permissions-Policy",
      "Strict-Transport-Security",
      "Cross-Origin-Opener-Policy",
    ];
    for (const key of required) {
      const value = byKey.get(key);
      expect(value, `${key} missing`).toBeTruthy();
      expect(value!.length).toBeGreaterThan(0);
    }
  });

  test("no header is registered twice", () => {
    const keys = headers.map((h) => h.key);
    expect(new Set(keys).size).toBe(keys.length);
  });

  test("CSP forbids framing, plugins, and injection vectors", () => {
    expect(contentSecurityPolicy).toContain("frame-ancestors 'none'");
    expect(contentSecurityPolicy).toContain("object-src 'none'");
    expect(contentSecurityPolicy).toContain("base-uri 'self'");
    expect(contentSecurityPolicy).toContain("form-action 'self'");
  });

  test("CSP loads everything from self — no external origins", () => {
    for (const directive of contentSecurityPolicy.split("; ")) {
      expect(directive).not.toMatch(/https?:\/\//);
      expect(directive).not.toMatch(/'unsafe-eval'/);
    }
  });

  test("CSP keeps the two Next.js runtime requirements", () => {
    // Next.js bootstraps hydration through inline scripts and Tailwind
    // ships inline styles; without these the app renders unstyled.
    expect(contentSecurityPolicy).toContain("script-src 'self' 'unsafe-inline'");
    expect(contentSecurityPolicy).toContain("style-src 'self' 'unsafe-inline'");
  });

  test("HSTS guarantees HTTPS for at least a year, subdomains included", () => {
    const hsts = byKey.get("Strict-Transport-Security")!;
    const maxAge = Number(hsts.match(/max-age=(\d+)/)![1]);
    expect(maxAge).toBeGreaterThanOrEqual(31_536_000);
    expect(hsts).toContain("includeSubDomains");
  });

  test("sniffing and framing are closed at the header level too", () => {
    expect(byKey.get("X-Content-Type-Options")).toBe("nosniff");
    expect(byKey.get("X-Frame-Options")).toBe("DENY");
  });
});
