import { describe, expect, it } from "vitest";
import { isSeedValue, mulberry32, randomSeed, seedFromString } from "@/lib/rng";
import { simulateKnockout, simulateMatch, simulateMany } from "@/lib/simulate-match";
import { simulateSeason } from "@/lib/league";
import { buildBracket, nextRoundIndex, playNextRound } from "@/lib/tournament";
import { teams } from "@/data/teams";

describe("mulberry32", () => {
  it("replays the exact same sequence for the same seed", () => {
    const a = mulberry32(42);
    const b = mulberry32(42);
    for (let i = 0; i < 100; i++) {
      expect(a()).toBe(b());
    }
  });

  it("produces different sequences for different seeds", () => {
    expect(mulberry32(1)()).not.toBe(mulberry32(2)());
  });

  it("stays within [0, 1)", () => {
    const rng = mulberry32(7);
    for (let i = 0; i < 1000; i++) {
      const v = rng();
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
  });

  it("accepts any integer seed, including negatives", () => {
    expect(mulberry32(-5)()).toBeTypeOf("number");
    expect(mulberry32(2 ** 40)()).toBeTypeOf("number");
  });
});

describe("seedFromString / isSeedValue / randomSeed", () => {
  it("hashes text deterministically", () => {
    expect(seedFromString("el-clasico/7")).toBe(seedFromString("el-clasico/7"));
    expect(seedFromString("a")).not.toBe(seedFromString("b"));
  });

  it("only accepts URL-safe numeric seeds", () => {
    expect(isSeedValue("42")).toBe(true);
    expect(isSeedValue("4294967295")).toBe(true);
    expect(isSeedValue("4294967296")).toBe(false);
    expect(isSeedValue("9999999999")).toBe(false);
    expect(isSeedValue("0000000042")).toBe(true);
    expect(isSeedValue("0")).toBe(true);
    expect(isSeedValue("-1")).toBe(false);
    expect(isSeedValue("12abc")).toBe(false);
    expect(isSeedValue("12345678901")).toBe(false);
    expect(isSeedValue("")).toBe(false);
    expect(isSeedValue(undefined)).toBe(false);
    expect(isSeedValue(null)).toBe(false);
  });

  it("hands out fresh 32-bit seeds", () => {
    for (let i = 0; i < 20; i++) {
      const s = randomSeed();
      expect(s).toBeGreaterThanOrEqual(0);
      expect(s).toBeLessThan(2 ** 32);
    }
  });
});

describe("reproducible simulations", () => {
  const real = teams[0];
  const barca = teams.find((t) => t.id !== real.id)!;

  it("replays the exact same match for the same seed", () => {
    const first = simulateMatch(real, barca, mulberry32(1234));
    const second = simulateMatch(real, barca, mulberry32(1234));
    expect(second).toEqual(first);
  });

  it("varies across seeds — upsets stay possible", () => {
    const results = new Set(
      [11, 22, 33, 44, 55, 66].map((s) => {
        const r = simulateMatch(real, barca, mulberry32(s));
        return `${r.teamAGoals}-${r.teamBGoals}-${r.events.map((e) => e.minute).join(",")}`;
      })
    );
    expect(results.size).toBeGreaterThan(1);
  });

  it("replays the exact same knockout tie for the same seed", () => {
    const first = simulateKnockout(real, barca, mulberry32(77));
    const second = simulateKnockout(real, barca, mulberry32(77));
    expect(second).toEqual(first);
  });

  it("replays the exact same odds summary for the same seed", () => {
    const first = simulateMany(real, barca, 300, mulberry32(9));
    const second = simulateMany(real, barca, 300, mulberry32(9));
    expect(second).toEqual(first);
  });

  it("replays the exact same season table for the same seed", () => {
    const league = teams.filter((t) => t.league === real.league);
    const summarize = (rows: ReturnType<typeof simulateSeason>) =>
      rows.map((r) => `${r.team.id}:${r.points}:${r.gf}:${r.ga}`).join("|");
    expect(summarize(simulateSeason(league, mulberry32(5)))).toBe(
      summarize(simulateSeason(league, mulberry32(5)))
    );
  });

  it("replays the exact same random cup run for the same seed", () => {
    const playThrough = (seed: number) => {
      let bracket = buildBracket(teams, 8, "random", mulberry32(seed));
      while (nextRoundIndex(bracket) !== -1) bracket = playNextRound(bracket, mulberry32(seed + 1));
      return bracket;
    };
    expect(playThrough(31)).toEqual(playThrough(31));
  });
});
