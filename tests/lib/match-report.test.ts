import { describe, expect, it } from "vitest";
import { buildMatchReport } from "@/lib/match-report";
import { teams } from "@/data/teams";
import type { MatchResult } from "@/lib/simulate-match";

const real = teams.find((t) => t.id === "real-madrid")!;
const barca = teams.find((t) => t.id === "barcelona")!;

function resultOf(aGoals: number, bGoals: number, minutes: Array<[number, "A" | "B"]>): MatchResult {
  const events = minutes.map(([minute, side]) => ({
    minute,
    teamId: side === "A" ? real.id : barca.id,
  }));
  return {
    teamAGoals: aGoals,
    teamBGoals: bGoals,
    events: [...events].sort((x, y) => x.minute - y.minute),
    outcome: aGoals > bGoals ? "A" : bGoals > aGoals ? "B" : "DRAW",
  };
}

describe("buildMatchReport", () => {
  it("is deterministic for the same inputs", () => {
    const r = resultOf(2, 1, [
      [23, "A"],
      [61, "B"],
      [88, "A"],
    ]);
    expect(buildMatchReport(real, barca, r, 404)).toBe(buildMatchReport(real, barca, r, 404));
  });

  it("names both sides and the scoreline", () => {
    const r = resultOf(3, 1, [
      [12, "A"],
      [40, "A"],
      [58, "B"],
      [77, "A"],
    ]);
    const report = buildMatchReport(real, barca, r);
    expect(report).toContain("Real Madrid");
    expect(report).toContain("Barcelona");
    expect(report).toContain("3–1");
  });

  it("renders every goal minute with proper ordinals", () => {
    const r = resultOf(4, 3, [
      [1, "A"],
      [3, "A"],
      [11, "A"],
      [21, "A"],
      [22, "B"],
      [23, "B"],
      [45, "B"],
    ]);
    const report = buildMatchReport(real, barca, r);
    for (const phrase of ["1st minute", "3rd minute", "11th minute", "21st minute", "22nd minute", "23rd minute", "45th minute"]) {
      expect(report, phrase).toContain(phrase);
    }
  });

  it("tells a different story for a draw and a goalless night", () => {
    const draw = buildMatchReport(real, barca, resultOf(1, 1, [[30, "A"], [70, "B"]]));
    expect(draw).toContain("draw");

    const goalless = buildMatchReport(real, barca, resultOf(0, 0, []));
    expect(goalless).toContain("goalless stalemate, 0–0");
    expect(goalless).not.toContain("minute");
  });

  it("credits the winner and signs the seed at the end", () => {
    const r = resultOf(0, 2, [[34, "B"], [82, "B"]]);
    const report = buildMatchReport(real, barca, r, 777);
    expect(report).toContain("The win goes to Barcelona");
    expect(report.endsWith("Arena match #777.")).toBe(true);
  });

  it("stays clean without a seed", () => {
    const r = resultOf(1, 0, [[9, "A"]]);
    expect(buildMatchReport(real, barca, r)).not.toContain("match #");
  });
});
