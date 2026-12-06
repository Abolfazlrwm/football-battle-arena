import { ImageResponse } from "next/og";
import type { ReactElement } from "react";
import { OG_SIZE } from "@/lib/share-card";
import { ogFonts } from "./og-fonts";

/** Renders a preview card to a 1200×630 PNG with the brand fonts. */
export async function renderCard(card: ReactElement): Promise<ImageResponse> {
  return new ImageResponse(card, { ...OG_SIZE, fonts: await ogFonts() });
}
