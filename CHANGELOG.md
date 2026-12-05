# Changelog

## [Unreleased]

### Security

- Expand the security policy with the actual client-side threat model, supported release line, browser storage boundary, and deployment-secret handling.

### CI

- Run `npm audit --audit-level=high` in the main CI workflow so known dependency advisories are checked on pushes as well as pull requests.

All notable changes to this project are documented in this file. The
format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/)
and versions follow [Semantic Versioning](https://semver.org/).

## [1.1.0] - 2026-12-04

Security and quality-pipeline hardening: the production site now
enforces a strict security-header set, Lighthouse is a continuous gate
instead of a one-time measurement, and dependencies are kept fresh by
a triaged Dependabot flow.

### Added

- **Strict security headers on every production response**
  (`src/lib/security-headers.ts`, applied by `next.config.ts`,
  production builds only): self-origin-only Content-Security-Policy
  with `frame-ancestors 'none'`, `object-src 'none'`, no external
  origins and no `unsafe-eval`, plus HSTS (2 years, subdomains),
  `nosniff`, `X-Frame-Options: DENY`, referrer and permissions
  policies, and COOP. Guarded by 7 new unit tests
  (`tests/lib/security-headers.test.ts`); dev tooling is unaffected.
- **Lighthouse CI workflow** (`lighthouse.yml`): builds the site,
  serves it with `next start`, and hard-gates accessibility, SEO, and
  best-practices at ≥ 95 on every push and PR; performance is recorded
  and archived, not gated. Full reports upload as artifacts.
- **Token-based production deploy workflow** (`deploy.yml`): every
  push to `main` deploys to Vercel production via the CLI with
  encrypted Actions secrets and smoke-checks the domain afterwards —
  independent of any GitHub App installation.
- **Dependabot grouping** for npm minor+patch updates (majors stay
  individually reviewable); `.nvmrc` pins Node 24 to match CI.

### Changed

- Unit suite 107 → 114 tests; README and docs counts and badges
  updated, new Lighthouse CI / security-headers / Node badges.
- Dependency refresh merged from triaged Dependabot PRs: grouped
  minor/patch bumps (lucide-react 1.85, react-dom 19.3,
  @tailwindcss/postcss 4.3.5, @types/react 19.3.3, eslint, and one
  more) and workflow-action majors (checkout 7, upload-artifact 7,
  setup-node 6, codeql-action 4, dependency-review-action 5).
  `@vitest/coverage-v8` 5.x and `@types/node` 26.x were declined with
  documented rationale (version-lock to vitest 4; types must track the
  pinned Node 24 runtime).

## [1.0.0] - 2026-11-29

First stable release: the arena is production-ready — three perfect
Lighthouse category scores, a fully gated quality pipeline, and
complete documentation.

### Added

- **Error boundaries** (`error.tsx`, `global-error.tsx`): themed route
  and root fallbacks with a retry path; error messages are never
  rendered, only the correlation digest.
- **Web app manifest** (`manifest.ts`): BATTLEXI identity, arena dark
  theme, standalone display.
- **docs/ARCHITECTURE.md**: the layer model, match engine, seed
  mechanism, design system, and CI/CD pipeline, each with Mermaid
  diagrams, plus the decision log.
- README Deployment guide, honest Roadmap, and Lighthouse badge.
- Root-level relative canonical URLs — every page now canonicalizes to
  its own URL (the live demo had none).

### Changed

- **Lighthouse (home, production build): performance 60 → 83,
  accessibility 92 → 100, best-practices 100, SEO 100. LCP 4.7s →
  0.9s, FCP 2.0s → 0.9s.**
  - Hero no longer animates on first paint (`initial={false}`) — the
    headline renders immediately; team switches still animate.
  - The search overlay code-splits and mounts only after first open.
  - `--arena-smoke` recalculated to `#7e8799` for WCAG AA on every
    surface token (was 2.8:1–3.3:1, now ≥4.8:1), keeping the dim
    hierarchy.
  - The closed mobile menu is `inert` (links were tabbable behind
    `aria-hidden`); the logo and search-button accessible names now
    contain their visible text; nav links got 24px-tall hit targets.
- **src/lib/site.ts** unifies the site origin (NEXT_PUBLIC_SITE_URL →
  Vercel's injected production URL → localhost) across layout, sitemap,
  robots, and manifest — production SEO no longer depends on a
  manually-set env var.

### Security

- Fixed the one critical npm advisory (cross-spawn command injection,
  GHSA-ghv9-86vm-4v8m) via lockfile bump; `npm audit` is clean.

### Known issues

- Total blocking time stays ~0.7s on throttled CI hardware from
  animation hydration — the remaining flagged Lighthouse audits are
  informational; LCP/FCP measure under 1s.
- **[Resolved in v1.1.0]** The public demo had lagged `main` since the
  Vercel–GitHub deploy integration stopped auto-deploying between
  v0.2.0 and v0.3.0; production now deploys on every push to `main`
  through the token-based `deploy.yml` workflow, and the demo serves
  the latest release.

## [0.4.0] - 2026-11-26

### Added

- **Reproducible, shareable simulations.** The match, knockout, season,
  and cup-bracket engines now run on an injectable RNG
  (`src/lib/rng.ts`, a seeded `mulberry32` stream) instead of raw
  `Math.random`. Every surface grew a seed: a battle link like
  `/battles/real-madrid-vs-barcelona?seed=12345` replays the exact
  match for anyone who opens it — goals, minutes, full time — and
  finished results offer a "Copy match link" button. The Arena Cup
  replays whole tournaments from `/tournament?seed=…&field=…&draw=…`,
  and league tables rebuild from `/leagues/<slug>?seed=…`.
- **Simulated match reports.** After full time, a battle shows a short
  press-style report generated from the actual result — openers,
  equalisers, and go-ahead strikes phased off the real scoreline
  (`src/lib/match-report.ts`), signed with the match seed.
- The hero remembers the visitor's last club via localStorage, restored
  after hydration.
- The About page explains the engine: the expected-goals model, Poisson
  draws, shootout odds, and seeded reproducibility.

### Changed

- Unit suite grew from 88 to 107 tests (13 of them pinning seed
  determinism across all four engines); the Playwright suite grew from
  8 to 12 tests, including a reproducibility block that reloads seeded
  URLs in a real browser and asserts identical outcomes.
- README repositioning: the project now leads with the seeded match
  engine instead of underselling itself as "a polished UI demo".
- React 19 rule compliance shaped the client work: the autoplay seed
  and result are part of the initial render, clock timers fire
  setState only from timer callbacks, and the cup's RNG stream is
  state rather than a ref.

## [0.3.0] - 2026-11-26

### Added

- A real quality gate around the codebase: the unit suite grew from 22 to
  88 tests and is now coverage-gated (~97% statements over the pure lib
  core, 100% over the datasets). New suites cover the accent-color
  system, formation geometry, the search index, the tournament bracket,
  the knockout/odds simulator, and dataset integrity (unique slugs,
  two-way captain/team links, on-disk logos, the generated manifest
  matching the data).
- A Playwright smoke suite — eight checks against the production build
  covering every route group, a team and captain detail page, and the
  themed 404.
- Release automation: pushing a `v*` tag re-runs the full verification,
  builds, and publishes a GitHub release with notes extracted from the
  matching CHANGELOG section.
- Security scanning: CodeQL on push, PR, and a weekly schedule;
  dependency review on pull requests.
- A 1200×630 social card (`public/og.png`) wired into the Open Graph and
  Twitter metadata — link shares previously rendered with no image.
- Community health files: `SUPPORT.md`, `CODEOWNERS`, an issue-template
  config that routes questions to Discussions, and `.editorconfig`.

### Changed

- CI's single verify job became parallel, independent gates — lint,
  typecheck, unit tests, build, e2e — so a lint slip no longer waits
  behind a full build, and the unit-test job publishes its coverage
  report as an artifact.
- `npm run verify` (lint + typecheck + coverage) is the single
  pre-push check; commits run `eslint --fix` on staged files via husky
  and lint-staged.
- tsconfig: `forceConsistentCasingInFileNames`, `noFallthroughCasesInSwitch`
  and `noImplicitOverride` are on. `noUncheckedIndexedAccess` was
  evaluated and deliberately deferred — it surfaces ~149 call sites
  that want guard refactoring, which deserves its own pass.

## [0.2.0] - 2026-11-25

### Changed

- Every club logo is now a true 256×256 transparent WebP. Twelve files had
  drifted from the documented spec — five were misnamed PNGs (the largest,
  Benfica's, weighed 642 KB), and several others carried a baked-in white
  or checkerboard background. All are rebuilt to the spec and now weigh
  6–17 KB.

### Removed

- The leftover placeholder-image pipeline: `Team.logo`, `Team.heroImage`
  and `Captain.image` carried placehold.co URLs that nothing in the UI
  read anymore (crests and captain posters are generated from team
  colors), and `next.config.ts` kept a `remotePatterns` entry only for
  them.
- Dead code: the unused `getRankingsByRegion` export, the public
  `normalize` export in the search index (used only in its own file), the
  empty `src/hooks/` directory, and stale `.gitkeep` files in directories
  that have long since been populated.
- The orphan `public/logos/juventus.jpeg` (the `.webp` is canonical).

### Fixed

- Internal comments still described an unbuilt roadmap — references to a
  "master spec" and to numbered phases that had already shipped were
  rewritten to describe the code as it is now.
- CI pins `actions/setup-node` to v5 to match `actions/checkout@v7`, and
  the project declares its Node.js engine requirement (>=20.9.0, the
  Next.js 16 floor) in `package.json`.
- `vitest.config` is now ESM (`.mts`), clearing the config-loading
  warning in test output.

## [0.1.0] - 2026-11-04

### Added

- Initial public release: 24 clubs across 6 leagues with captain profiles
  and formation pitches; the battle comparison system with a verdict
  calculator, a playable Poisson match simulator and 2,000-run Monte-Carlo
  Arena Odds; the Arena Cup knockout bracket with extra time and
  penalties; a full home-and-away season simulator; sortable, filterable
  rankings; global search (Cmd/Ctrl+K); sitemap, robots and OG metadata.
- 22 Vitest unit tests over the core logic (verdict math, match and
  knockout simulation, season table, classname utility) and a
  lint/test/build CI pipeline.

[unreleased]: https://github.com/Abolfazlrwm/football-battle-arena/compare/v1.1.0...HEAD
[1.1.0]: https://github.com/Abolfazlrwm/football-battle-arena/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/Abolfazlrwm/football-battle-arena/releases/tag/v1.0.0
