import { leagues, getLeagueBySlug } from "@/data/leagues";
import { teamsInLeague } from "@/lib/league";
import { leagueCardModel } from "@/lib/share-card";
import { GenericCard, LeagueCard } from "@/components/og/og-cards";
import { renderCard } from "@/components/og/render-card";
import { OG_SIZE } from "@/lib/share-card";

// Per-page social preview, prerendered at build time for every slug.
export const alt = "League preview: its clubs and average arena rating";
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return leagues.map((l) => ({ slug: l.slug }));
}

export default async function OpenGraphImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const league = getLeagueBySlug(slug);
  if (!league) return renderCard(<GenericCard />);
  return renderCard(<LeagueCard model={leagueCardModel(league, teamsInLeague(league.name))} />);
}
