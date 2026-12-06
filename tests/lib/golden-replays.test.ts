import { describe, expect, it } from "vitest";
import { mulberry32 } from "@/lib/rng";
import { simulateKnockout, simulateMatch } from "@/lib/simulate-match";
import { simulateSeason, teamsInLeague } from "@/lib/league";
import { buildBracket, champion, nextRoundIndex, playNextRound, type FieldSize, type SeedingMode } from "@/lib/tournament";
import { getTeamById, teams } from "@/data/teams";

/**
 * Backward-compatibility lock for shared links. Every `?seed=` URL that
 * has ever been handed out must keep replaying the same match, season,
 * and cup — so the exact outputs of a handful of seeds are pinned here.
 * The values were captured from the v1.1.0 engine. If one of these
 * fails, the change broke previously shared links: fix the change, do
 * not update the numbers (unless a breaking, MAJOR-version engine change
 * is intended and documented).
 */

const real = getTeamById("real-madrid")!;
const barca = getTeamById("barcelona")!;

function matchSignature(seed: number) {
  const r = simulateMatch(real, barca, mulberry32(seed));
  return {
    score: `${r.teamAGoals}-${r.teamBGoals}`,
    minutes: r.events.map((e) => `${e.minute}${e.teamId === real.id ? "A" : "B"}`).join(","),
  };
}

function cupChampion(seed: number, size: FieldSize, mode: SeedingMode) {
  let bracket = buildBracket(teams, size, mode, mulberry32(seed));
  const rng = mulberry32(seed);
  while (nextRoundIndex(bracket) !== -1) bracket = playNextRound(bracket, rng);
  return champion(bracket)?.id;
}

describe("golden replays (v1.1.0 shared links)", () => {
  it.each([
    [1, "1-3", "39B,56A,65B,90B"],
    [7, "0-0", ""],
    [42, "3-0", "25A,48A,57A"],
    [12345, "2-2", "7A,69A,75B,90B"],
    [4294967295, "1-4", "13B,18B,43A,79B,89B"],
  ])("El Clásico seed %i still ends %s", (seed, score, minutes) => {
    expect(matchSignature(seed)).toEqual({ score, minutes });
  });

  it.each([
    [3, "real-madrid", "penalties", "1-1"],
    [77, "barcelona", "regular", "1-2"],
    [2024, "real-madrid", "regular", "4-2"],
  ])("knockout seed %i is still won by %s (%s)", (seed, winnerId, decidedBy, score) => {
    const r = simulateKnockout(real, barca, mulberry32(seed));
    expect({ winnerId: r.winnerId, decidedBy: r.decidedBy, score: `${r.teamAGoals}-${r.teamBGoals}` }).toEqual({
      winnerId,
      decidedBy,
      score,
    });
  });

  it("La Liga season #7 still produces the same table", () => {
    const table = simulateSeason(teamsInLeague("La Liga"), mulberry32(7)).map(
      (row) => `${row.team.id}:${row.points}:${row.gf}:${row.ga}`
    );
    expect(table).toEqual([
      "atletico-madrid:12:8:8",
      "barcelona:8:7:6",
      "athletic-club:7:13:13",
      "real-madrid:7:6:7",
    ]);
  });

  it("cup draws still crown the same champions", () => {
    expect(cupChampion(424242, 8, "rating")).toBe("real-madrid");
    expect(cupChampion(99, 16, "random")).toBe("marseille");
  });
});
