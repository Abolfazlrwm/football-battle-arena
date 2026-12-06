import type { Team } from "@/types";
import type { MatchResult } from "@/lib/simulate-match";

/**
 * Turns a simulated result into a short press-style match report — the
 * narrative layer on top of the raw scoreline. Every goal is placed in
 * its match context (opener, equaliser, go-ahead strike), so two results
 * with the same score can still read differently. The report is fiction
 * built from the sim and says so; callers render it with a "Simulated"
 * label nearby.
 */

function ordinal(n: number): string {
  const rem10 = n % 10;
  const rem100 = n % 100;
  if (rem10 === 1 && rem100 !== 11) return `${n}st`;
  if (rem10 === 2 && rem100 !== 12) return `${n}nd`;
  if (rem10 === 3 && rem100 !== 13) return `${n}rd`;
  return `${n}th`;
}

/**
 * One clause per goal, phrased by what the goal actually did to the
 * scoreline: an opener, an equaliser, a go-ahead strike, a goal that
 * stretches an existing lead, or a consolation that only pulls one back.
 */
function goalPhrases(teamA: Team, teamB: Team, result: MatchResult): string[] {
  let a = 0;
  let b = 0;
  return result.events.map((event) => {
    const isA = event.teamId === teamA.id;
    if (isA) a += 1;
    else b += 1;
    const scorer = isA ? teamA.shortName : teamB.shortName;
    const score = `${a}–${b}`;
    const when = `in the ${ordinal(event.minute)} minute`;
    const scorerGoals = isA ? a : b;
    const lead = isA ? a - b : b - a;

    if (lead === 0) return `${scorer} levelled at ${score} ${when}`;
    if (lead < 0) return `${scorer} pulled one back to make it ${score} ${when}`;
    if (lead === 1 && scorerGoals === 1) return `${scorer} drew first blood ${when}`;
    if (lead === 1) return `${scorer} nudged ahead ${score} ${when}`;
    return `${scorer} stretched the lead to ${score} ${when}`;
  });
}

export function buildMatchReport(
  teamA: Team,
  teamB: Team,
  result: MatchResult,
  seed?: number
): string {
  const winner = result.outcome === "A" ? teamA : result.outcome === "B" ? teamB : null;
  const scoreline = `${result.teamAGoals}–${result.teamBGoals}`;

  let opener: string;
  if (!winner) {
    opener = result.teamAGoals === 0
      ? `${teamA.shortName} and ${teamB.shortName} played out a goalless stalemate, 0–0.`
      : `${teamA.shortName} and ${teamB.shortName} traded blows and settled for a ${scoreline} draw.`;
  } else {
    const margin = Math.abs(result.teamAGoals - result.teamBGoals);
    opener = margin >= 3
      ? `${winner.shortName} ran away with it, ${scoreline}.`
      : margin === 2
        ? `${winner.shortName} controlled the tempo and closed it out ${scoreline}.`
        : `${winner.shortName} edged ${(result.outcome === "A" ? teamB : teamA).shortName} ${scoreline}.`;
  }

  const middle = goalPhrases(teamA, teamB, result);
  const closer = winner
    ? `The win goes to ${winner.shortName} on the night.`
    : `Honours even at the whistle.`;

  const sentences = [opener, ...(middle.length ? [`${middle.join("; ")}.`] : []), closer];
  const body = sentences.join(" ");
  return seed === undefined ? body : `${body} Arena match #${seed}.`;
}
