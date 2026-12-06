import { describe, expect, it } from "vitest";
import { deriveMatchStats } from "@/lib/match-stats";
import { expectedGoals, simulateMatch } from "@/lib/simulate-match";
import { mulberry32 } from "@/lib/rng";
import { getTeamById, teams } from "@/data/teams";
import type { Team } from "@/types";

const real = getTeamById("real-madrid")!;
const barca = getTeamById("barcelona")!;

function play(a: Team, b: Team, seed: number) {
  const result = simulateMatch(a, b, mulberry32(seed));
  return { result, stats: deriveMatchStats(a, b, result, seed) };
}

describe("deriveMatchStats", () => {
  it("is reproducible: the same seed always shows the same stats", () => {
    expect(play(real, barca, 12345).stats).toEqual(play(real, barca, 12345).stats);
  });

  it("differs across seeds", () => {
    const signatures = new Set(
      [1, 2, 3, 4, 5, 6, 7, 8].map((s) => JSON.stringify(play(real, barca, s).stats))
    );
    expect(signatures.size).toBeGreaterThan(1);
  });

  it("never touches the scoreline: deriving stats leaves the result identical", () => {
    const before = simulateMatch(real, barca, mulberry32(42));
    deriveMatchStats(real, barca, before, 42);
    expect(simulateMatch(real, barca, mulberry32(42))).toEqual(before);
  });

  it("stays consistent with the result for every pairing and many seeds", () => {
    for (let i = 0; i < teams.length; i++) {
      const a = teams[i];
      const b = teams[(i + 7) % teams.length];
      for (const seed of [0, 1, 99, 4242, 4294967295]) {
        const { result, stats } = play(a, b, seed);
        expect(stats.possession[0] + stats.possession[1]).toBe(100);
        for (const side of [0, 1] as const) {
          const goals = side === 0 ? result.teamAGoals : result.teamBGoals;
          expect(stats.possession[side]).toBeGreaterThanOrEqual(30);
          expect(stats.possession[side]).toBeLessThanOrEqual(70);
          expect(stats.onTarget[side]).toBeGreaterThanOrEqual(goals);
          expect(stats.shots[side]).toBeGreaterThanOrEqual(stats.onTarget[side]);
          expect(Number.isInteger(stats.shots[side])).toBe(true);
        }
      }
    }
  });

  it("reports the model's expected goals to two decimals", () => {
    const { stats } = play(real, barca, 7);
    expect(stats.xg[0]).toBeCloseTo(expectedGoals(real, barca), 2);
    expect(stats.xg[1]).toBeCloseTo(expectedGoals(barca, real), 2);
    expect(Math.round(stats.xg[0] * 100)).toBe(stats.xg[0] * 100);
  });

  it("gives the stronger midfield more of the ball on average", () => {
    const strongest = [...teams].sort((x, y) => y.stats.midfield - x.stats.midfield)[0];
    const weakest = [...teams].sort((x, y) => x.stats.midfield - y.stats.midfield)[0];
    let total = 0;
    const runs = 200;
    for (let seed = 0; seed < runs; seed++) total += play(strongest, weakest, seed).stats.possession[0];
    expect(total / runs).toBeGreaterThan(55);
  });

  it("depends on the pairing order (stats are per side, not symmetric copies)", () => {
    const ab = play(real, barca, 2024).stats;
    const ba = play(barca, real, 2024).stats;
    expect(ab).not.toEqual(ba);
  });
});
