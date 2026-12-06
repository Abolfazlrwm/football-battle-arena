import { captains, getCaptainBySlug } from "@/data/captains";
import { getTeamById } from "@/data/teams";
import { captainCardModel } from "@/lib/share-card";
import { CaptainCard, GenericCard } from "@/components/og/og-cards";
import { renderCard } from "@/components/og/render-card";
import { OG_SIZE } from "@/lib/share-card";

// Per-page social preview, prerendered at build time for every slug.
export const alt = "Captain preview: club, position, overall rating, and attribute bars";
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return captains.map((c) => ({ slug: c.slug }));
}

export default async function OpenGraphImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const captain = getCaptainBySlug(slug);
  const team = captain && getTeamById(captain.teamId);
  if (!captain || !team) return renderCard(<GenericCard />);
  return renderCard(<CaptainCard model={captainCardModel(captain, team)} />);
}
