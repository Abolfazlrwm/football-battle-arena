# Football Battle Arena

[![CI](https://github.com/Abolfazlrwm/football-battle-arena/actions/workflows/ci.yml/badge.svg)](https://github.com/Abolfazlrwm/football-battle-arena/actions/workflows/ci.yml)
[![CodeQL](https://github.com/Abolfazlrwm/football-battle-arena/actions/workflows/codeql.yml/badge.svg)](https://github.com/Abolfazlrwm/football-battle-arena/actions/workflows/codeql.yml)
[![Lighthouse CI](https://github.com/Abolfazlrwm/football-battle-arena/actions/workflows/lighthouse.yml/badge.svg)](https://github.com/Abolfazlrwm/football-battle-arena/actions/workflows/lighthouse.yml)
[![tests](https://img.shields.io/badge/tests-Vitest%20·%20Playwright-brightgreen)](#testing)
[![security headers](https://img.shields.io/badge/security-CSP%20·%20HSTS%20·%20nosniff-blue)](src/lib/security-headers.ts)
[![Lighthouse](https://img.shields.io/badge/Lighthouse-100%20a11y%20·%20100%20BP%20·%20100%20SEO%20·%2083%20perf-brightgreen)](docs/ARCHITECTURE.md)
[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=nextdotjs)](https://nextjs.org)
[![Node](https://img.shields.io/badge/node-24%20%28.nvmrc%29-339933?logo=nodedotjs&logoColor=white)](.nvmrc)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

> [!NOTE]
> **Scope: interactive frontend showcase.** Every scoreline, league table,
> and cup run on the site comes from a seeded Poisson match engine built
> for this project — reproducible down to the goal minute and shareable
> by link. The deeper systems work lives in the flagship repos pinned on
> [my profile](https://github.com/Abolfazlrwm).

**🔴 Live demo: [football-battle-arena-chi.vercel.app](https://football-battle-arena-chi.vercel.app)**

A cinematic, premium football website where every club is presented as a
"Battle Team" led by its captain. Choose your team, meet its captain, and
enter the arena — then simulate the match, run the season, or play the
cup, and share any result as a permanent link that replays identically
for everyone.

![Arena tour](docs/screenshots/arena-tour.gif)

| Arena home — 24 clubs, real crests | Battles — verdict, odds, radar | Rankings — sortable, filterable |
|---|---|---|
| ![Arena home](docs/screenshots/home-hero.png) | ![Battles](docs/screenshots/battles.png) | ![Rankings](docs/screenshots/rankings.png) |

Inspired by the interaction model of [battle-arena-gules.vercel.app](https://battle-arena-gules.vercel.app/)
(a monochrome anime 1v1 judging arena) — reimagined for football, with
teams and captains instead of characters, and a visual comparison system
instead of an AI judge.

<p align="center"><img src="assets/demo.gif" alt="demo" width="100%"></p>

**Try a reproducible match:** [Real Madrid vs Barcelona, seed 42](https://football-battle-arena-chi.vercel.app/battles/real-madrid-vs-barcelona?seed=42).
The recorded simulation ends 3–0 with goals in minutes 25, 48 and 57.
This is a generated match, not a real score or a sports prediction.
[Golden replay tests](tests/lib/golden-replays.test.ts) pin the old links so that
an engine change cannot silently rewrite a shared match.

### Built to be shared

| Every page unfurls with its own preview card | Every finished match has a full stat sheet |
|---|---|
| ![Generated battle preview card](docs/screenshots/share-card-battle.png) | ![Match stats panel](docs/screenshots/match-stats.png) |
| 69 club, captain, league and battle pages each ship a prerendered 1200×630 Open Graph image in the club's colours (`opengraph-image.tsx` + `next/og`). | Possession, shots, shots on target and expected goals, drawn from a separate seeded stream, so the stats replay with the link and can never change the score. |


## Stack

- Next.js (App Router) + TypeScript
- Tailwind CSS
- Motion (animation)
- Lucide React (icons)

## Project structure

```
src/
  app/            Routes (App Router)
  components/
    layout/       Footer
    navigation/   Navbar, mobile menu
    hero/         Captain hero engine
    teams/        Team cards, directory, detail
    captains/     Captain gallery, detail
    battles/      Battle comparison system
    rankings/     Rankings table
    ui/           Reusable primitives (buttons, badges, cards)
  data/           Centralized team/captain/ranking/battle data
  lib/            Utilities
  types/          Shared TypeScript types
```

## Running locally

Use **Node.js 24** for development and tests, matching `.nvmrc` and CI.
Vitest 5 needs a supported Node release (22.12+, 24 or 26+); the app's
runtime requirement is separate. Keep `vitest` and `@vitest/coverage-v8`
on the same release so a clean `npm ci` can resolve both.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Build

```bash
npm run build
```

## Deployment

The site runs on Vercel from `main` with zero configuration — the whole
product is pre-rendered (84 routes) and the build needs no secrets.
Canonical URLs, `sitemap.xml`, and `robots.txt` resolve their origin
from `NEXT_PUBLIC_SITE_URL` when set (see [.env.example](.env.example));
on Vercel they pick up the injected production URL automatically, and
local dev falls back to localhost.

To self-host instead, any host that runs Next.js works:
`npm run build && npm start`. For the error boundaries and manifest to
serve, keep the standard App Router output — no static-export rewrite
is required. A full system write-up with diagrams lives in
[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

Production responses carry a strict security-header set — a
self-origin-only CSP (`frame-ancestors 'none'`), HSTS, `nosniff`,
framing / referrer / permissions policies — defined and unit-tested in
[src/lib/security-headers.ts](src/lib/security-headers.ts) and applied
by `next.config.ts` on production builds only, so dev tooling is
unaffected. Lighthouse CI re-asserts accessibility, SEO, and
best-practices ≥ 95 on every PR against the real production build.

## Roadmap

- Trim hydration blocking time further — main-thread work from the
  animation library is the one perf area Lighthouse still flags on
  throttled hardware (everything else measures 100/100/100).
- Grow the universe: the dataset is built to extend — a new club is one
  entry in `src/data/teams.ts` + `src/data/captains.ts` plus its WebP
  crest.
- Richer match narration on top of `src/lib/match-report.ts` — the
  goal-event feed and report engine already model openers, equalisers,
  and go-ahead strikes.
- An offline-ready PWA layer over the static pages (the web manifest
  shipped in v1.0.0 is the base).

## How it was built

The project evolved through a series of reviewable milestones (foundation →
design system → navigation → data model → hero → ... → final QA), each one
landing only after lint, tests and a production build passed. See
[CHANGELOG.md](CHANGELOG.md) for the release history.

The simulation engine deserves its own note: match odds come from a
Poisson draw over an attack-vs-defense expected-goals model, all four
engines (match, knockout, season, cup bracket) run on an injectable RNG,
and a seeded `mulberry32` stream makes every result reproducible — which
is what turns a simulation into a shareable artifact: `/battles/…?seed=`
replays the exact same match for anyone — for curated battles and for any
freeform pairing (`/battles?a=lyon&b=liverpool&seed=2468`). A golden-replay
test suite pins the exact output of representative seeds, so an engine
change can never silently alter a link that was already shared. See the About page on the site,
or `src/lib/simulate-match.ts` and `src/lib/rng.ts` for the implementation.

## Testing

Unit tests (Vitest) cover the pure core — the battle verdict math, the
Poisson match simulator and knockout odds, the tournament bracket, the
accent-color system, formation geometry, the search index, the season
table, matchup/share-URL resolution, site-origin parsing, golden seeded
replays, and the datasets themselves (unique slugs, two-way references,
on-disk logos, the generated manifest):

```bash
npm test               # unit and regression tests
npm run test:coverage  # same suite, gated by coverage thresholds (~97% stmts)
npm run lint           # ESLint
npm run typecheck      # tsc --noEmit
npm run build          # production build
npm run test:e2e       # browser tests (build first)
```

CI (`.github/workflows/ci.yml`) runs lint, typecheck, coverage-gated unit
tests, the production build, and the e2e suite as parallel jobs on every
push and pull request. CodeQL scans the codebase weekly, and new
dependencies on PRs go through dependency review.

The e2e suite includes a reproducibility block: seeded URLs are reloaded
in a real browser and must replay the identical scoreline, champion, and
league table — the same guarantee users get from share links. A second
block covers freeform matchups (seeded links, swap, stale-seed handling)
and keyboard use of the search palette (combobox keys, focus trap).

If `npx playwright install` cannot reach the browser CDN (corporate or
filtered networks), run the suite in an installed browser instead:
`PLAYWRIGHT_CHANNEL=msedge npm run test:e2e` (or `chrome`).

## Visual assets

### Team logos — `public/logos/{slug}.webp`
Every logo in the UI goes through `TeamLogo` (`src/components/teams/team-logo.tsx`).
It loads `/logos/{slug}.webp` and falls back to a generated vector crest
(`TeamCrest`) if the file is missing, so logos can be added one at a time.
Format: 256×256, transparent WebP, ~7–20 KB each. See `public/logos/README.md`
(including why images saved from a search page often carry a fake checkerboard).

### Captain portraits
Without a licensed photo, each captain gets a generated poster (`CaptainArt`):
team-colored light, a giant outlined shirt number, and the club crest as a
watermark. To use a real photo: put it at `public/captains/{slug}.webp`
(portrait ~4:5, ~800px wide) and add the slug to `CAPTAIN_PHOTO_SLUGS` in
`src/data/images.ts`. Nothing else changes.

### Formations — `src/lib/formations.ts`
Each team has a `formation` (`4-3-3`, `4-2-3-1`, `4-4-2`, `3-5-2`, `3-4-3`) drawn
on a tactical pitch by `FormationPitch`. The captain is placed on his real line
(optionally nudged by `roleHint: "deep" | "attacking" | "wide"` in
`src/data/captains.ts`); the other ten slots show roles only — we don't invent
players we have no data for. Formations are the arena's *signature shapes*, not
confirmed team sheets. To add a shape, add it to `FORMATION_LAYOUTS` and the
`Formation` type.

### Accent colors
`buildAccentVars()` (`src/lib/color.ts`) derives a usable accent per team:
`--accent` (brand), `--accent-readable` (lightened so text/lines/bars stay legible
on the near-black page — Tailwind: `text-accent-readable`, `bg-accent-readable`),
`--accent-strong`, `--accent-soft`, `--accent-contrast`.

## Leagues, clubs & features

**24 clubs across 6 leagues, four each** — Premier League, La Liga, Bundesliga, Serie A,
Ligue 1, Primeira Liga. Clubs live in `src/data/teams.ts`, captains in
`src/data/captains.ts` (verified against 2026/27 sources — re-check each season, armbands
change), leagues in `src/data/leagues.ts`. Adding a club is one entry in each of the first
two files; add its `{slug}.webp` to `public/logos/` when you have the logo.

| Route | What it does |
|---|---|
| `/leagues`, `/leagues/[slug]` | League hubs: average ratings, clubs ranked, and a **season simulator** (full home-and-away table) |
| `/tournament` | **Arena Cup**: play, rewind, and share any round of an 8/16-club knockout, including the final |
| `/battles` | Any two clubs: verdict, playable match, **Arena Odds** (2,000-run Monte-Carlo), radar chart, swap sides. The URL is shareable (`?a=napoli&b=juventus`), and a finished match adds its seed (`&seed=…`) so the link replays it exactly |
| `/rankings` | Sortable by rating / attack / midfield / defense / trophies, filterable by country |

All results are simulated from the arena's own illustrative ratings (`src/lib/simulate-match.ts`:
Poisson goals around an attack-vs-defense expected-goals estimate) — never real fixtures,
results, or predictions.

### Logo manifest
`npm run dev` / `npm run build` first run `scripts/gen-logo-manifest.mjs`, which writes
`src/data/logos.generated.ts` from the files in `public/logos/`. The app only requests logos
that exist; clubs without one show a generated crest. After adding a logo, restart `npm run dev`.
