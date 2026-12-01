import type { MetadataRoute } from "next";
import { siteOrigin } from "@/lib/site";

const siteUrl = siteOrigin;

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // The design-system reference page is a dev tool, not a product
        // surface — the page itself also carries noindex metadata.
        disallow: ["/design-system"],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
