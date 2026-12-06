# Security Policy

## Supported versions

| Version | Supported |
| --- | :---: |
| `1.2.x` | Yes — current release line |
| `< 1.2.0` | No — upgrade to the current release |

## Application scope

Football Battle Arena is a client-side Next.js showcase with a deterministic,
seeded match simulator. It has no user accounts, authentication system,
application API, or server-side user-content storage. The only browser
preference persisted locally is the visitor's last selected club; simulation
state is shareable in URL parameters.

Production responses receive the security headers defined in
[`src/lib/security-headers.ts`](src/lib/security-headers.ts): a same-origin
Content Security Policy, HSTS, `nosniff`, framing restrictions, and
referrer/permissions policies. Fonts and images are self-hosted. The Vercel
deployment token and project identifiers are supplied through GitHub Actions
secrets and must never be moved into `NEXT_PUBLIC_*` variables.

## Reporting a vulnerability

Please do **not** open a public issue for a security vulnerability.

Use GitHub's **private vulnerability reporting**: open this repository's
**Security** tab and choose **Report a vulnerability**. Reports stay
private until you decide to disclose, and no email setup is required on
either side.

## What to include

- A short description of the issue and its impact
- Steps to reproduce (or a minimal proof of concept)
- The version or commit you tested against
- Browser and deployment details, if relevant

## Response expectations

This is a small, single-maintainer project: triage usually happens within
a few days, fixes for confirmed vulnerabilities ship as soon as they are
ready, and coordinated disclosure is welcome.
