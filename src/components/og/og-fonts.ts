import { readFile } from "node:fs/promises";
import { join } from "node:path";

/**
 * Brand fonts for the social preview cards. next/og (satori) needs raw
 * TTF/OTF/WOFF data — not woff2 — so the cards read the WOFF builds that
 * ship inside the self-hosted @fontsource packages the site already uses.
 * The cards are prerendered at build time, where node_modules is present.
 *
 * If a file cannot be read, the card still renders in next/og's built-in
 * font: a missing font must never turn a share preview into a 500.
 */

type Weight = 400 | 500 | 600 | 700 | 800 | 900;

export interface OgFont {
  name: string;
  data: ArrayBuffer;
  weight: Weight;
  style: "normal";
}

const SOURCES: Array<{ name: string; file: string; weight: Weight }> = [
  {
    name: "Display",
    file: "@fontsource/big-shoulders-display/files/big-shoulders-display-latin-800-normal.woff",
    weight: 800,
  },
  {
    name: "Body",
    file: "@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-400-normal.woff",
    weight: 400,
  },
  {
    name: "Body",
    file: "@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-600-normal.woff",
    weight: 600,
  },
];

let cache: Promise<OgFont[]> | null = null;

async function load(): Promise<OgFont[]> {
  const fonts = await Promise.all(
    SOURCES.map(async ({ name, file, weight }) => {
      try {
        const buffer = await readFile(join(process.cwd(), "node_modules", file));
        const data = buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength) as ArrayBuffer;
        return { name, data, weight, style: "normal" as const };
      } catch {
        return null;
      }
    })
  );
  return fonts.filter((f): f is OgFont => f !== null);
}

/** Loaded once per build worker and shared by every card. */
export function ogFonts(): Promise<OgFont[]> {
  cache ??= load();
  return cache;
}
