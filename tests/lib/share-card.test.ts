import { describe, expect, it } from "vitest";
import {
  OG_SIZE,
  battleCardModel,
  captainCardModel,
  crestFor,
  crestInitials,
  leagueCardModel,
  teamCardModel,
} from "@/lib/share-card";
import { getTeamById, teams } from "@/data/teams";
import { captains } from "@/data/captains";
import { battles } from "@/data/battles";
import { leagues } from "@/data/leagues";
import { teamsInLeague } from "@/lib/league";
import { computeBattleVerdict } from "@/lib/battle";

const real = getTeamById("real-madrid")!;
const barca = getTeamById("barcelona")!;
const HEX = /^#[0-9a-f]{6}$/i;

describe("crestInitials", () => {
  it("uses up to three letters of a one-word name", () => {
    expect(crestInitials({ shortName: "Barcelona" })).toBe("BAR");
    expect(crestInitials({ shortName: "PSG" })).toBe("PSG");
  });

  it("uses word initials for multi-word names, capped at three", () => {
    expect(crestInitials({ shortName: "Man City" })).toBe("MC");
    expect(crestInitials({ shortName: "Real Madrid" })).toBe("RM");
    expect(crestInitials({ shortName: "One Two Three Four" })).toBe("OTT");
  });

  it("survives empty and padded names", () => {
    expect(crestInitials({ shortName: "" })).toBe("");
    expect(crestInitials({ shortName: "  Inter   Milan " })).toBe("IM");
  });
});

describe("crestFor", () => {
  it("gives every club a valid, contrasting crest palette", () => {
    for (const team of teams) {
      const crest = crestFor(team);
      expect(crest.initials.length, team.id).toBeGreaterThan(0);
      for (const color of [crest.fill, crest.stroke, crest.ink, crest.accent]) {
        expect(color, team.id).toMatch(HEX);
      }
      expect(crest.ink).not.toBe(crest.fill.toLowerCase());
    }
  });

  it("puts dark ink on a white shirt and white ink on a dark one", () => {
    expect(crestFor(real).ink).toBe("#04070f");
    const juve = getTeamById("juventus")!;
    expect(crestFor(juve).ink).toBe("#ffffff");
  });
});

describe("battleCardModel", () => {
  it("mirrors the arena verdict, with shares that sum to 100", () => {
    const model = battleCardModel({ tagline: "El Clásico" }, real, barca);
    const verdict = computeBattleVerdict(real, barca);
    expect(model.kicker).toBe("El Clásico");
    expect(model.verdict.startsWith(verdict.summary)).toBe(true);
    const [a, b] = model.verdict.split(" · ")[1].split("–").map(Number);
    expect(a + b).toBeCloseTo(100, 6);
    expect(model.sides.map((s) => s.name)).toEqual([real.shortName, barca.shortName]);
    expect(model.sides[0].overall).toBe(real.stats.overall);
  });

  // Regression: whole-number shares printed "slight edge · 50–50".
  it("never shows an edge next to an even split", () => {
    for (const battle of battles) {
      const model = battleCardModel(battle, getTeamById(battle.teamAId)!, getTeamById(battle.teamBId)!);
      const [a, b] = model.verdict.split(" · ")[1].split("–");
      if (model.verdict.includes("edge")) expect(a, battle.slug).not.toBe(b);
      expect(a, battle.slug).toMatch(/^\d{1,3}\.\d$/);
    }
  });

  it("builds a card for every curated battle", () => {
    for (const battle of battles) {
      const model = battleCardModel(battle, getTeamById(battle.teamAId)!, getTeamById(battle.teamBId)!);
      expect(model.sides[0].name).not.toBe(model.sides[1].name);
    }
  });
});

describe("teamCardModel / captainCardModel / leagueCardModel", () => {
  it("summarizes a club with its four ratings", () => {
    const model = teamCardModel(real);
    expect(model.name).toBe("Real Madrid");
    expect(model.kicker).toBe("La Liga · Spain");
    expect(model.detail).toContain("Santiago Bernabéu");
    expect(model.stats.map((s) => s.value)).toEqual([
      real.stats.overall,
      real.stats.attack,
      real.stats.midfield,
      real.stats.defense,
    ]);
  });

  it("summarizes every captain with six attributes inside 0–100", () => {
    for (const captain of captains) {
      const model = captainCardModel(captain, getTeamById(captain.teamId)!);
      expect(model.stats).toHaveLength(6);
      expect(model.kicker).toContain("Captain");
      for (const stat of model.stats) {
        expect(stat.value).toBeGreaterThanOrEqual(0);
        expect(stat.value).toBeLessThanOrEqual(100);
      }
    }
  });

  it("summarizes a league with its clubs and rounded average rating", () => {
    const laLiga = leagues.find((l) => l.name === "La Liga")!;
    const clubs = teamsInLeague(laLiga.name);
    const model = leagueCardModel(laLiga, clubs);
    expect(model.crests).toHaveLength(clubs.length);
    const avg = clubs.reduce((s, t) => s + t.stats.overall, 0) / clubs.length;
    expect(model.averageOverall).toBe(Math.round(avg));
  });

  it("handles a league with no clubs", () => {
    expect(leagueCardModel(leagues[0], []).averageOverall).toBe(0);
  });

  it("targets the standard Open Graph size", () => {
    expect(OG_SIZE).toEqual({ width: 1200, height: 630 });
  });
});
