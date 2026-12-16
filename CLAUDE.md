# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Purpose

BDD functional test suite for the Keylime Monitoring Dashboard, using **Playwright + cucumber-js** in TypeScript. Tests validate the SRS requirements (FR-001–FR-108, NFR-001–NFR-030, SR-001–SR-032) against three deployment modes: standalone React SPA, Cockpit plugin, and backend-less Direct Mode, plus an API-only profile.

## Architecture

```
cucumber-js (test runner)
  └── Step definitions (src/steps/)
        ├── Page Objects (src/pages/) → Playwright browser automation
        └── API assertions            → Playwright request context

Four profiles:
  standalone  → React SPA on :5173, OIDC/JWT auth via sessionStorage
  cockpit     → Cockpit plugin on :9090 (/keylime, hash routing), PAM auth
  api         → Direct HTTP against backend on :8080 (no browser)
  direct      → Backend-less browser talking to intercepted
                Keylime Verifier/Registrar /v2.0 APIs (FR-102–FR-108)
```

**cucumber-js runs the tests, not `@playwright/test`.** Playwright is used as a library within step definitions. The `@playwright/test` package exists only for `npx playwright install`.

The `CustomWorld` class (`src/support/world.ts`) holds the Playwright `Browser`, `BrowserContext`, `Page`, and `APIRequestContext`. `BasePage` (`src/pages/base.page.ts`) abstracts standalone vs cockpit iframe navigation and waits for `domcontentloaded` (never `networkidle` — the SPA polls continuously).

**The frontend ships no `data-testid` attributes.** Selectors are built from `aria-label`s, ARIA roles, headings and stable CSS classes (`.kpi-card`, `.data-table`, `.status-badge`, `.direct-banner`).

**Cucumber expression pitfall:** custom parameter types cannot consume surrounding quotes. `{role}` never matches `"operator"` — step patterns use `{string}` for roles and validate the value in code (`assertRole` in `src/steps/api/api.steps.ts`).

## Sibling Repositories

Canonical upstream: [github.com/keylime-webtool](https://github.com/keylime-webtool) (`backend`, `frontend`, `cockpit-plugin`, `spec`). **CI checks out the siblings via `${{ github.repository_owner }}`** (see `.github/workflows/e2e.yaml`), so with this repository in the `keylime-webtool` organization the suite runs against the canonical upstream code. Local development may use forks — verified in-sync forks are equivalent to upstream `main`.

| Upstream repository | Local clone (examples below) | Role | Port |
|---------------------|------------------------------|------|------|
| `keylime-webtool/backend` | `../keylime-webtool-backend` | Rust/Axum REST + WebSocket API | :8080 |
| `keylime-webtool/frontend` | `../keylime-webtool-frontend` | React 19 SPA (Vite) | :5173 |
| `keylime-webtool/cockpit-plugin` | `../keylime-webtool-cockpit-plugin` | Cockpit plugin (esbuild, PatternFly) | :9090 |
| `keylime-webtool/spec` | `../keylime-webtool-spec` | SRS/SDD specification | — |

Upstream Keylime APIs are mocked via Mockoon (verifier on :3000, registrar on :3001) using data from `backend/test-data/`. In the direct profile the same fleet is served via Playwright route interception (`src/fixtures/direct-mode.fixture.ts`); set `DIRECT_VERIFIER_URL`/`DIRECT_REGISTRAR_URL` to run against real Keylime services instead.

## Build & Test Commands

```bash
npm install                          # install dependencies
npx playwright install chrome        # download Chrome for Testing (or use system Chrome)
npm run typecheck                    # tsc --noEmit
npm run lint                         # eslint (zero warnings)
npm run test                         # all tests (default profile)
npm run test:standalone              # standalone SPA tests
npm run test:cockpit                 # cockpit plugin tests (needs live Cockpit)
npm run test:api                     # API-only tests (no browser)
npm run test:direct                  # Direct Mode tests (frontend only)
npm run test:dry                     # dry run — validate features/steps match
npm run report:html                  # generate traceability matrix from JSON report
```

Run a single feature or tag:
```bash
npm run test -- --tags @FR-001                    # single requirement
npm run test -- --tags "@smoke and not @wip"      # tag expression
npm run test -- features/dashboard/FR-001-*.feature  # single file
CUCUMBER_PROFILE=api npm run test                 # switch profile via env var
```

Environment variables:
```bash
HEADLESS=false           # show browser (default: true)
RECORD_VIDEO=true        # capture video on failure
BASE_URL=http://...      # override frontend URL
API_BASE_URL=http://...  # override backend URL
JWT_SECRET=...           # JWT signing key for test tokens (must match backend)
DIRECT_VERIFIER_URL=...  # real Keylime Verifier for direct profile (opt-in)
DIRECT_REGISTRAR_URL=... # real Keylime Registrar for direct profile (opt-in)
SLOW_MO=100              # slow down Playwright actions (ms)
BROWSER_CHANNEL=chrome   # browser channel: chrome (default), chromium, msedge
```

The test suite mints HS256 JWTs with `JWT_SECRET` carrying the backend's claim set (`sub`, `role`, `iat`, `exp`, `session_id`, `tenant_id`). The backend must run with the same secret; `ANONYMOUS_VIEWER=true` (default) enables anonymous-viewer scenarios, `NOTIFICATIONS_ALLOW_UNSIGNED=true` enables notification-ingestion scenarios.

## Key Patterns

- **Feature files** live in `features/<domain>/` and are tagged with SRS requirement IDs (`@FR-001`, `@NFR-001`, `@SR-001`); untagged scenarios run in both standalone and cockpit profiles
- **Step definitions** in `src/steps/<domain>/` — parameterized via custom Cucumber parameter types (`{page}`, `{httpMethod}`)
- **Page objects** in `src/pages/` — extend `BasePage` which handles cockpit iframe vs standalone DOM
- **Fixtures** in `src/fixtures/` — JWT auth, Cockpit PAM auth, Direct Mode simulation, Mockoon lifecycle, WebSocket client
- **API steps** support role-authenticated requests, JSON-body requests, `{stored}` URL placeholders, JSON-path assertions (`items[0].id`) and session-token rotation (SR-010/SR-011)
- **Sensitive data** (TPM quotes, IMA logs, certificates, tokens) is scrubbed from reports by `src/support/sensitive-data-scrubber.ts`

## Constraints

- Air-gapped deployment: no external CDN or runtime internet access
- TLS 1.3 minimum for browser connections
- Sensitive data must never appear in test reports or logs
- GPG-signed commits enforced via CI

## License

Apache-2.0
