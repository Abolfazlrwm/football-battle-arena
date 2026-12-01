import type { Metadata, Viewport } from "next";
import "@fontsource/big-shoulders-display/600";
import "@fontsource/big-shoulders-display/700";
import "@fontsource/big-shoulders-display/800";
import "@fontsource/big-shoulders-display/900";
import "@fontsource/ibm-plex-sans/400";
import "@fontsource/ibm-plex-sans/500";
import "@fontsource/ibm-plex-sans/600";
import "./globals.css";
import { Navbar } from "@/components/navigation/navbar";
import { Footer } from "@/components/layout/footer";
import { SearchProvider } from "@/components/search/search-provider";

// Set NEXT_PUBLIC_SITE_URL to override the origin (see .env.example);
// on Vercel the injected VERCEL_PROJECT_PRODUCTION_URL is picked up
// automatically. Falls back to localhost so local builds still work.
import { siteDescription, siteOrigin, siteTitle } from "@/lib/site";
const siteUrl = siteOrigin;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: siteTitle,
    template: "Football Battle Arena — %s",
  },
  description: siteDescription,
  // Relative canonical resolves per route — every page canonicalizes to
  // its own URL from this single root-level declaration.
  alternates: { canonical: "./" },
  openGraph: {
    type: "website",
    siteName: siteTitle,
    title: siteTitle,
    description: siteDescription,
    images: [{ url: "/og.png", width: 1200, height: 630, alt: siteTitle }],
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: siteDescription,
    images: ["/og.png"],
  },
};

export const viewport: Viewport = {
  themeColor: "#07070a",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-arena-black text-arena-fog">
        <SearchProvider>
          <Navbar />
          {children}
          <Footer />
        </SearchProvider>
      </body>
    </html>
  );
}
