import type { Team } from "@/types";
import { mulberry32, seedFromString } from "@/lib/rng";
import { expectedGoals, samplePoisson, type MatchResult } from "@/lib/simulate-match";

/**
 * Full-time match stats (possession, shots, shots on target, expected
 * goals) layered on top of a simulated result.
 *
 * They are drawn from their *own* RNG stream, derived from the match seed
 * and the pairing, never from the stream that produced the score. So:
 *   - adding stats cannot change any scoreline, and every previously
 *     shared ?seed= link still replays exactly (see golden replays);
 *   - the same seed always shows the same stats, for anyone.
 *
 * The numbers are consistent with the result by construction: a side
 * never has fewer shots on target than goals, or fewer shots than shots
 * on target, and possession always sums to 100.
 */

export interface MatchStats {
  /** Percent of the ball, [A, B], summing to 100. */
  possession: [number, number];
  shots: [number, number];
  onTarget: [number, number];
  /** The model's pre-match expected goals, two decimals. */
  xg: [number, number];
}

const POSSESSION_MIN = 30;
const POSSESSION_MAX = 70;

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));
const round2 = (n: number) => Math.round(n * 100) / 100;

export function deriveMatchStats(teamA: Team, teamB: Team, result: MatchResult, seed: number): MatchStats {
  const rng = mulberry32(seedFromString(`stats/${seed >>> 0}/${teamA.id}/${teamB.id}`));
  const xgA = expectedGoals(teamA, teamB);
  const xgB = expectedGoals(teamB, teamA);

  // Midfield control drives the ball share, with a little match-day noise.
  const midfieldEdge = teamA.stats.midfield - teamB.stats.midfield;
  const possA = clamp(Math.round(50 + midfieldEdge * 1.2 + (rng() - 0.5) * 10), POSSESSION_MIN, POSSESSION_MAX);
  const possB = 100 - possA;

  // On target = the goals that went in + saved efforts; more chances
  // (higher xG) mean more saves. Off-target attempts scale with xG and
  // with territory (possession above or below an even share).
  const onTargetA = result.teamAGoals + samplePoisson(xgA * 1.4 + 0.6, rng);
  const onTargetB = result.teamBGoals + samplePoisson(xgB * 1.4 + 0.6, rng);
  const offTarget = (xg: number, poss: number) => Math.max(0.5, xg * 2.2 + 2.5 + (poss - 50) * 0.06);
  const shotsA = onTargetA + samplePoisson(offTarget(xgA, possA), rng);
  const shotsB = onTargetB + samplePoisson(offTarget(xgB, possB), rng);

  return {
    possession: [possA, possB],
    shots: [shotsA, shotsB],
    onTarget: [onTargetA, onTargetB],
    xg: [round2(xgA), round2(xgB)],
  };
}
