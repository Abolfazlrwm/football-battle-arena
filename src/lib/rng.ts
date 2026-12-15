/**
 * Seeded randomness for the arena's simulation engine.
 *
 * Every sim (match, knockout tie, season, cup draw) draws from an
 * injectable RNG that defaults to Math.random — so casual play feels
 * fresh every reload, but callers can pass a seeded generator (a
 * mulberry32 over a numeric seed) to make results *reproducible*: the
 * same seed produces the same match for anyone, which is what makes
 * shareable match links possible.
 */

export type Rng = () => number;

/**
 * mulberry32 — a tiny, fast, well-distributed 32-bit PRNG. The seed is
 * normalized to unsigned 32-bit so any integer works.
 */
export function mulberry32(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** FNV-1a: a text seed ("el-clasico/7") becomes a 32-bit integer seed. */
export function seedFromString(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** A fresh, uniformly random seed — safe to drop straight into a URL. */
export function randomSeed(): number {
  return Math.floor(Math.random() * 0x100000000) >>> 0;
}

/** True when the string is a non-negative integer that fits in 32 bits. */
export function isSeedValue(text: string | undefined | null): boolean {
  return text !== undefined && text !== null && /^\d{1,10}$/.test(text) && Number(text) <= 0xffffffff;
}
