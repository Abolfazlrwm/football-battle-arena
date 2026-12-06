import { describe, expect, it } from "vitest";
import { normalizeOrigin, resolveSiteOrigin } from "@/lib/site";

describe("normalizeOrigin", () => {
  it("keeps a full https origin and strips trailing slashes and paths", () => {
    expect(normalizeOrigin("https://arena.example.com")).toBe("https://arena.example.com");
    expect(normalizeOrigin("https://arena.example.com///")).toBe("https://arena.example.com");
    expect(normalizeOrigin("https://arena.example.com/some/path?q=1")).toBe("https://arena.example.com");
  });

  it("assumes https for a bare host (Vercel's injected format)", () => {
    expect(normalizeOrigin("football-battle-arena.vercel.app")).toBe("https://football-battle-arena.vercel.app");
  });

  it("keeps http for local origins and ports", () => {
    expect(normalizeOrigin("http://localhost:3000")).toBe("http://localhost:3000");
  });

  it("trims surrounding whitespace", () => {
    expect(normalizeOrigin("  https://arena.example.com \n")).toBe("https://arena.example.com");
  });

  // Regression: v1.1.0 turned these into "https://" or a scheme-less
  // string, and `new URL()` in the root layout then failed the build.
  it.each([undefined, null, "", "   ", "https://", "http://", "not a url at all"])(
    "rejects unusable value %j",
    (value) => {
      expect(normalizeOrigin(value)).toBeUndefined();
    }
  );

  it("does not mistake a host that merely starts with 'http' for a scheme", () => {
    expect(normalizeOrigin("httpbin.org")).toBe("https://httpbin.org");
  });

  it("rejects non-web schemes", () => {
    expect(normalizeOrigin("javascript://alert(1)")).toBeUndefined();
    expect(normalizeOrigin("ftp://files.example.com")).toBeUndefined();
  });
});

describe("resolveSiteOrigin", () => {
  it("prefers the first usable candidate", () => {
    expect(resolveSiteOrigin("https://a.example", "b.example")).toBe("https://a.example");
    expect(resolveSiteOrigin("   ", "b.example")).toBe("https://b.example");
  });

  it("falls back to local dev when nothing is configured", () => {
    expect(resolveSiteOrigin(undefined, "")).toBe("http://localhost:3000");
    expect(resolveSiteOrigin()).toBe("http://localhost:3000");
  });
});
