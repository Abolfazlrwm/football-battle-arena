# Architecture

Football Battle Arena is a **static-first content product**: 84 pages are
pre-rendered at build time from TypeScript data modules, and all
interactivity — match simulation, seasons, the cup — runs client-side
from a pure, seeded engine. There is no server, no database, and no API
to operate, which is a deliberate scope decision (see
[Decisions](#decisions-and-trade-offs)).

```
src/
  app/            Route tree (App Router) — every page is static
  components/     UI layer, grouped by surface (battles/, hero/, tournament/…)
  lib/            Pure logic: engines, color system, rng, helpers
  data/           Typed content modules (teams, captains, leagues, battles)
```

## Layer diagram

```mermaid
flowchart TD
    subgraph data["Data (typed TS modules)"]
        teams["data/teams.ts<br/>24 clubs"]
        captains["data/captains.ts"]
        leagues["data/leagues.ts"]
        battles["data/battles.ts"]
    end

    subgraph lib["Pure logic (src/lib)"]
        sim["simulate-match.ts<br/>Poisson match engine"]
        tour["tournament.ts<br/>bracket engine"]
        league["league.ts<br/>season engine"]
        rng["rng.ts<br/>mulberry32 + seeds"]
        battle["battle.ts<br/>static edge scoring"]
        color["color.ts<br/>accent cascade"]
    end

    subgraph surfaces["Surfaces (server-rendered)"]
        pages["app/** pages<br/>84 static routes"]
        client["Client islands<br/>simulators, bracket, search"]
    end

    subgraph quality["Quality gates"]
        vitest["Vitest<br/>coverage-gated core"]
        pw["Playwright<br/>browser replay checks"]
        ci["CI: lint · typecheck ·<br/>coverage · build · e2e"]
    end

    data --> lib
    teams -- "radar / comparisons" --> battle
    sim --> tour
    sim --> league
    rng -- "injectable RNG" --> sim
    lib --> pages
    pages --> client
    lib --> vitest
    lib --> pw
    vitest --> ci
    pw --> ci
```

## The match engine

Every simulated result in the product comes from one Poisson model in
`src/lib/simulate-match.ts`. Expected goals derive from an
attack-vs-defense matchup; actual goals are sampled from a Poisson
distribution around that rate, so stronger teams are favored without
guaranteeing outcomes.

```mermaid
flowchart LR
    A["team stats<br/>attack · midfield · defense"] --> EGOAL
    B["opponent stats"] --> EGOAL
    EGOAL["expectedGoals()<br/>attackPower vs defensePower<br/>lambda 0.15–5.0"] --> POISSON
    POISSON["samplePoisson()<br/>Knuth sampler"] --> EV["goal events<br/>unique minutes 1–90"]
    EV --> OUT["outcome A / B / DRAW"]
    OUT -- "draw" --> ET["extra time<br/>lambda / 3"]
    ET -- "still level" --> PENS["shootout<br/>rating edge → 0.68–0.82 odds"]
```

On top of that single primitive:

| Engine | File | Uses |
| --- | --- | --- |
| Static battle verdict | `lib/battle.ts` | deterministic stat edges (no RNG) |
| Knockout tie | `simulateKnockout` | regular time + ET + penalties |
| Season table | `lib/league.ts` | full home-and-away round-robin |
| Arena Cup | `lib/tournament.ts` | bracket draw + knockout ties |
| Match stats | `lib/match-stats.ts` | possession, shots, xG — from an *independent* seeded stream |
| Share cards | `lib/share-card.ts` → `components/og` | pure card models rendered by `next/og` at build time |

## Cup round links

`/tournament?seed=99&field=8&draw=random&round=1` opens after the quarter-finals.
The URL records the draw and number of completed rounds, not scores or team names.
`replayCup` rebuilds those results with the original draw and match RNG streams.
Playing or rewinding a round replaces the current history entry. Old links without
`round` open before kick-off; an invalid round is treated as zero.

## Reproducibility (seeds)

All four engines draw from an injectable RNG (`src/lib/rng.ts`).
`Math.random` is the default, but any surface can pass
`mulberry32(seed)`, which is what makes share links possible:

```mermaid
flowchart LR
    U["?seed=12345 in URL"] --> M["mulberry32(12345)"]
    M --> S["simulateMatch / simulateSeason / playNextRound"]
    S --> R["identical result for every visitor"]
```

Share URLs are built in `lib/matchup.ts`: `withSeed()` adds the seed to
any canonical path (a curated battle, a league, or a freeform
`/battles?a=…&b=…` pairing), and `resolveMatchup()` turns untrusted
`?a=`/`?b=` values into two distinct, known clubs.

Two layers pin the guarantee:

- **Golden replays** (`tests/lib/golden-replays.test.ts`) assert the exact
  output of representative match, knockout, season, and cup seeds as
  captured from the v1.1.0 engine. Any change to the draw order fails CI,
  so previously shared links keep replaying identically.
- **Playwright** reloads seeded URLs in a real browser and must reproduce
  the same scoreline, champion, and league table.

The engine also stays total under degenerate injected RNGs (e.g. a
constant stub): goal sampling, goal-minute placement, and sudden death
are bounded with deterministic fallbacks that a real RNG never reaches.

## Design system

One accent token drives the whole theme per team: `lib/color.ts`
computes `--accent` (+ readable/contrast variants) from each club's
colors, and every component styles from that cascade — so switching the
selected club re-themes the page without a class swap. Typography is
Big Shoulders Display (display) + IBM Plex Sans (body), self-hosted via
Fontsource. Club crests load as WebP with a generated vector fallback
(`TeamLogo`), and captains get generated poster art (`CaptainArt`) in
place of licensed photography.

## CI/CD pipeline

```mermaid
flowchart LR
    P["push / PR to main"] --> C["ci.yml<br/>lint · typecheck · coverage<br/>build · e2e — parallel jobs"]
    P --> Q["codeql.yml (weekly + push)"]
    P --> D["dependency-review.yml (PRs)"]
    C -- "branch protection:<br/>6 required checks" --> M["merge / push to main"]
    T["push tag v*"] --> RW["release.yml<br/>verify → build → CHANGELOG notes<br/>→ GitHub Release (idempotent)"]
    M --> V["Vercel: production deploy"]
```

## Decisions and trade-offs

- **Static over a backend.** The product is content + simulation; there
  is no user input to persist, so a database and API would add
  operational cost with no user value. The trade-off: nothing is
  user-generated, and "my club" persistence is localStorage-only.
- **Ratings are the arena's own illustrative figures**, checked against
  public sources at the time of writing — they are explicitly labeled
  everywhere as comparisons, not an official index. Real captains,
  stadiums, and founding years are kept accurate; simulated results are
  always marked "Simulated".
- **Seeded RNG instead of server draws.** Reproducibility is a product
  feature (shareable results) and a testability feature (exact
  regression pins) — the same mechanism serves both.
- **Zero runtime deps in the engine.** The Poisson model, bracket
  math, and PRNG are ~200 lines of dependency-free TypeScript, fully
  unit-tested and type-safe by construction.
