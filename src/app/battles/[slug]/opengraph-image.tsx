import { battles, getBattleBySlug } from "@/data/battles";
import { getTeamById } from "@/data/teams";
import { battleCardModel } from "@/lib/share-card";
import { BattleCard, GenericCard } from "@/components/og/og-cards";
import { renderCard } from "@/components/og/render-card";
import { OG_SIZE } from "@/lib/share-card";

// Per-page social preview, prerendered at build time for every slug.
export const alt = "Head-to-head battle preview: both clubs, their ratings, and the arena verdict";
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return battles.map((b) => ({ slug: b.slug }));
}

export default async function OpenGraphImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const battle = getBattleBySlug(slug);
  const teamA = battle && getTeamById(battle.teamAId);
  const teamB = battle && getTeamById(battle.teamBId);
  if (!battle || !teamA || !teamB) return renderCard(<GenericCard />);
  return renderCard(<BattleCard model={battleCardModel(battle, teamA, teamB)} />);
}
