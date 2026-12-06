import type { Battle, Captain, League, Team } from "@/types";
import { computeBattleVerdict } from "@/lib/battle";
import { buildAccentVars, contrastColor } from "@/lib/color";

/**
 * Pure view-models for the per-page social preview cards (Open Graph /
 * Twitter images). Rendering lives in src/components/og; everything that
 * decides *what* a card says — names, colors, numbers, the verdict line —
 * is computed here so it can be unit-tested without a renderer.
 */

export const OG_SIZE = { width: 1200, height: 630 } as const;

/** Up to three crest letters: "Man City" → "MC", "Barcelona" → "BAR". */
export function crestInitials(team: Pick<Team, "shortName">): string {
  const words = team.shortName.split(/\s+/).filter(Boolean);
  if (words.length === 0) return "";
  if (words.length === 1) return words[0].slice(0, 3).toUpperCase();
  return words
    .map((w) => w[0])
    .join("")
    .slice(0, 3)
    .toUpperCase();
}

export interface CardCrest {
  initials: string;
  /** Shield fill (club primary). */
  fill: string;
  /** Shield outline (club secondary). */
  stroke: string;
  /** Initials color with guaranteed contrast against `fill`. */
  ink: string;
  /** Accent that reads on the near-black card background. */
  accent: string;
}

export function crestFor(team: Team): CardCrest {
  return {
    initials: crestInitials(team),
    fill: team.colors.primary,
    stroke: team.colors.secondary,
    ink: contrastColor(team.colors.primary),
    accent: buildAccentVars(team.colors)["--accent-readable"],
  };
}

export interface BattleCardModel {
  kicker: string;
  sides: [BattleCardSide, BattleCardSide];
  /** e.g. "Barcelona has a slight edge · 50.1–49.9". */
  verdict: string;
}

export interface BattleCardSide {
  name: string;
  league: string;
  overall: number;
  crest: CardCrest;
}

export function battleCardModel(battle: Pick<Battle, "tagline">, teamA: Team, teamB: Team): BattleCardModel {
  const verdict = computeBattleVerdict(teamA, teamB);
  // One decimal: whole-number rounding printed "has a slight edge · 50–50"
  // for close matchups, which contradicts itself.
  const pctA = Math.round(verdict.pctA * 10) / 10;
  const pctB = Math.round((100 - pctA) * 10) / 10;
  const side = (team: Team): BattleCardSide => ({
    name: team.shortName,
    league: team.league,
    overall: team.stats.overall,
    crest: crestFor(team),
  });
  return {
    kicker: battle.tagline,
    sides: [side(teamA), side(teamB)],
    verdict: `${verdict.summary} · ${pctA.toFixed(1)}–${pctB.toFixed(1)}`,
  };
}

export interface StatLine {
  label: string;
  value: number;
}

export interface TeamCardModel {
  name: string;
  kicker: string;
  detail: string;
  crest: CardCrest;
  stats: StatLine[];
}

export function teamCardModel(team: Team): TeamCardModel {
  return {
    name: team.name,
    kicker: `${team.league} · ${team.country}`,
    detail: `${team.stadium} · Est. ${team.founded} · ${team.formation}`,
    crest: crestFor(team),
    stats: [
      { label: "Overall", value: team.stats.overall },
      { label: "Attack", value: team.stats.attack },
      { label: "Midfield", value: team.stats.midfield },
      { label: "Defense", value: team.stats.defense },
    ],
  };
}

export interface CaptainCardModel {
  name: string;
  kicker: string;
  detail: string;
  rating: number;
  crest: CardCrest;
  stats: StatLine[];
}

export function captainCardModel(captain: Captain, team: Team): CaptainCardModel {
  const s = captain.stats;
  return {
    name: captain.name,
    kicker: `Captain · ${team.name}`,
    detail: `${captain.position} · #${captain.number} · ${captain.nationality}`,
    rating: captain.rating,
    crest: crestFor(team),
    stats: [
      { label: "PAC", value: s.pace },
      { label: "SHO", value: s.shooting },
      { label: "PAS", value: s.passing },
      { label: "DRI", value: s.dribbling },
      { label: "DEF", value: s.defending },
      { label: "PHY", value: s.physical },
    ],
  };
}

export interface LeagueCardModel {
  name: string;
  kicker: string;
  tagline: string;
  crests: CardCrest[];
  averageOverall: number;
}

/** `clubs` should already be in display order (strongest first). */
export function leagueCardModel(league: League, clubs: Team[]): LeagueCardModel {
  const avg = clubs.length ? clubs.reduce((sum, t) => sum + t.stats.overall, 0) / clubs.length : 0;
  return {
    name: league.name,
    kicker: league.country,
    tagline: league.tagline,
    crests: clubs.map(crestFor),
    averageOverall: Math.round(avg),
  };
}
