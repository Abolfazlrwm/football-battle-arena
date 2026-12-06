import type { Battle, Team } from "@/types";

/**
 * Pure helpers for freeform Team A vs Team B matchups: resolving the
 * pair from untrusted query parameters, and building the shareable
 * URLs that carry a pairing (and, optionally, a match seed).
 */

export interface Matchup {
  aId: string;
  bId: string;
}

/**
 * Turns `?a=` / `?b=` query values into a valid, distinct pair of team
 * ids. Unknown ids are ignored; a missing side falls back to the first
 * team in `teams` that is not already on the other side, so the two
 * sides can never be the same club — whichever parameters arrive.
 *
 * Returns null only when fewer than two teams exist.
 */
export function resolveMatchup(
  teams: readonly Team[],
  aParam?: string | null,
  bParam?: string | null
): Matchup | null {
  if (teams.length < 2) return null;
  const known = (id?: string | null) =>
    id && teams.some((t) => t.id === id) ? id : undefined;

  let aId = known(aParam);
  let bId = known(bParam);
  if (aId && bId === aId) bId = undefined;

  if (!aId) aId = teams.find((t) => t.id !== bId)!.id;
  if (!bId) bId = teams.find((t) => t.id !== aId)!.id;
  return { aId, bId };
}

/** `/battles?a=…&b=…` — the shareable address of a freeform matchup. */
export function matchupPath({ aId, bId }: Matchup): string {
  const params = new URLSearchParams({ a: aId, b: bId });
  return `/battles?${params.toString()}`;
}

/**
 * Adds (or replaces) the `seed` query parameter on a site-relative path,
 * preserving any existing query string — `/battles/el-clasico` becomes
 * `/battles/el-clasico?seed=7`, and `/battles?a=x&b=y` becomes
 * `/battles?a=x&b=y&seed=7`.
 */
export function withSeed(path: string, seed: number): string {
  const [pathname, query = ""] = path.split("?", 2);
  const params = new URLSearchParams(query);
  params.set("seed", String(seed >>> 0));
  return `${pathname}?${params.toString()}`;
}

/** The curated battle for this pair, in either order, if one exists. */
export function findCuratedBattle(
  battles: readonly Battle[],
  { aId, bId }: Matchup
): Battle | undefined {
  return battles.find(
    (b) =>
      (b.teamAId === aId && b.teamBId === bId) ||
      (b.teamAId === bId && b.teamBId === aId)
  );
}
