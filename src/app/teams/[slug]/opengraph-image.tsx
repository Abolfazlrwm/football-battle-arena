import { teams, getTeamBySlug } from "@/data/teams";
import { teamCardModel } from "@/lib/share-card";
import { GenericCard, TeamCard } from "@/components/og/og-cards";
import { renderCard } from "@/components/og/render-card";
import { OG_SIZE } from "@/lib/share-card";

// Per-page social preview, prerendered at build time for every slug.
export const alt = "Club preview: crest, league, stadium, and arena ratings";
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return teams.map((t) => ({ slug: t.slug }));
}

export default async function OpenGraphImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const team = getTeamBySlug(slug);
  if (!team) return renderCard(<GenericCard />);
  return renderCard(<TeamCard model={teamCardModel(team)} />);
}
