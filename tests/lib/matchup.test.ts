import { describe, expect, it } from "vitest";
import { findCuratedBattle, matchupPath, resolveMatchup, withSeed } from "@/lib/matchup";
import { teams } from "@/data/teams";
import { battles } from "@/data/battles";

const [first, second, third] = teams;

describe("resolveMatchup", () => {
  it("keeps a valid, distinct pair untouched", () => {
    expect(resolveMatchup(teams, third.id, first.id)).toEqual({ aId: third.id, bId: first.id });
  });

  it("defaults to the first two clubs with no parameters", () => {
    expect(resolveMatchup(teams)).toEqual({ aId: first.id, bId: second.id });
  });

  // Regression: v1.1.0 put the same club on both sides for these inputs.
  it("never pits a club against itself when only ?a= names the default B side", () => {
    const m = resolveMatchup(teams, second.id, undefined)!;
    expect(m.aId).toBe(second.id);
    expect(m.bId).not.toBe(second.id);
  });

  it("never pits a club against itself when only ?b= names the default A side", () => {
    const m = resolveMatchup(teams, undefined, first.id)!;
    expect(m.bId).toBe(first.id);
    expect(m.aId).not.toBe(first.id);
  });

  it("drops a duplicate B side and keeps A", () => {
    const m = resolveMatchup(teams, third.id, third.id)!;
    expect(m.aId).toBe(third.id);
    expect(m.bId).not.toBe(third.id);
  });

  it("ignores unknown or hostile ids", () => {
    const m = resolveMatchup(teams, "<script>alert(1)</script>", "../../etc/passwd")!;
    expect(m).toEqual({ aId: first.id, bId: second.id });
  });

  it("returns null when a matchup is impossible", () => {
    expect(resolveMatchup([first])).toBeNull();
    expect(resolveMatchup([])).toBeNull();
  });
});

describe("share URLs", () => {
  it("builds an encoded matchup path", () => {
    expect(matchupPath({ aId: "real-madrid", bId: "barcelona" })).toBe("/battles?a=real-madrid&b=barcelona");
    expect(matchupPath({ aId: "a&b", bId: "c d" })).toBe("/battles?a=a%26b&b=c+d");
  });

  it("adds a seed to a bare path", () => {
    expect(withSeed("/battles/real-madrid-vs-barcelona", 7)).toBe("/battles/real-madrid-vs-barcelona?seed=7");
  });

  it("appends the seed to an existing query and replaces a stale one", () => {
    expect(withSeed("/battles?a=x&b=y", 42)).toBe("/battles?a=x&b=y&seed=42");
    expect(withSeed("/battles?a=x&seed=1&b=y", 42)).toBe("/battles?a=x&seed=42&b=y");
  });

  it("normalizes the seed to an unsigned 32-bit integer", () => {
    expect(withSeed("/x", -1)).toBe("/x?seed=4294967295");
  });
});

describe("findCuratedBattle", () => {
  it("finds a curated battle in either order", () => {
    expect(findCuratedBattle(battles, { aId: "real-madrid", bId: "barcelona" })?.slug).toBe("real-madrid-vs-barcelona");
    expect(findCuratedBattle(battles, { aId: "barcelona", bId: "real-madrid" })?.slug).toBe("real-madrid-vs-barcelona");
  });

  it("returns undefined for an uncurated pair", () => {
    expect(findCuratedBattle(battles, { aId: "lyon", bId: "liverpool" })).toBeUndefined();
  });
});
