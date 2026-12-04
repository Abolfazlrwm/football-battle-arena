import type { NextConfig } from "next";

import { securityHeaders } from "./src/lib/security-headers";

const nextConfig: NextConfig = {
  // Production-only security headers (CSP, HSTS, framing/referrer/
  // permissions policies). Dev is left untouched so its hot-reload
  // tooling keeps working. See src/lib/security-headers.ts — and its
  // unit tests, which guard the exact policy.
  async headers() {
    if (process.env.NODE_ENV !== "production") return [];
    return [{ source: "/:path*", headers: securityHeaders() }];
  },
};

export default nextConfig;
