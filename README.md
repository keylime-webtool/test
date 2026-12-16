# Keylime Monitoring Dashboard — Functional Test Suite

BDD functional tests for the [Keylime Monitoring Dashboard](https://keylime.dev/) using **Playwright + cucumber-js** in TypeScript.

Tests validate the SRS requirements (FR-001–FR-108, NFR-001–NFR-030, SR-001–SR-032 with Gherkin acceptance criteria, from the [spec repository](https://github.com/keylime-webtool/spec)) against three deployment modes:

- **Standalone**: React SPA on `:5173` with OIDC/JWT authentication
- **Cockpit**: Cockpit plugin on `:9090` with PAM authentication
- **Direct**: backend-less browser talking straight to the Keylime Verifier/Registrar (FR-102–FR-108)

Plus an **API-only** profile that validates the Rust backend contract on `:8080` without a browser.

## Prerequisites

- Node.js >= 22
- Google Chrome or Chromium installed on the system
- Rust toolchain (for building the backend)
- Mockoon CLI (installed as dev dependency)
- Sibling repos cloned locally: `backend`, `frontend`, `cockpit-plugin` from the canonical [github.com/keylime-webtool](https://github.com/keylime-webtool) organization (or up-to-date forks of them — the suites are equivalent as long as the fork matches upstream `main`; the README examples assume clones named `keylime-webtool-backend`, `keylime-webtool-frontend`, `keylime-webtool-cockpit-plugin` as siblings of this repo)

**CI checks out the sibling repos via `${{ github.repository_owner }}`** (see `.github/workflows/e2e.yaml`), so when this repository lives in the `keylime-webtool` organization the suite always runs against the canonical upstream code.

## Setup

```bash
npm install
npx playwright install chrome        # downloads Chrome for Testing (Debian/Ubuntu)
```

On Fedora/RHEL where `playwright install-deps` is not supported, install Google Chrome or Chromium system-wide instead:
```bash
sudo dnf install google-chrome-stable   # or: sudo dnf install chromium
```

## Running Tests

### Start the test environment

1. Start Mockoon mocks (upstream Keylime API simulation):
```bash
mockoon-cli start --data ../keylime-webtool-backend/test-data/verifier.json --port 3000 &
mockoon-cli start --data ../keylime-webtool-backend/test-data/registrar.json --port 3001 &
```

2. Start the backend (the test suite mints HS256 JWTs signed with `JWT_SECRET`, so it MUST match; `seed_mock_data` MUST be enabled — the alert lifecycle, audit-chain and alert-metrics scenarios depend on the seeded mock alert fleet, and the backend defaults it to false without a settings file):
```bash
cd ../keylime-webtool-backend
printf 'seed_mock_data = true\n' > /tmp/keylime-webtool-e2e.toml
KEYLIME_WEBTOOL_CONFIG=/tmp/keylime-webtool-e2e.toml \
KEYLIME_VERIFIER_URL=http://localhost:3000 \
KEYLIME_REGISTRAR_URL=http://localhost:3001 \
DATABASE_URL=sqlite::memory: \
JWT_SECRET=test-secret-key \
ANONYMOUS_VIEWER=true \
SIEM_PROMETHEUS_ENABLED=true \
NOTIFICATIONS_ALLOW_UNSIGNED=true \
cargo run &
```

   If `~/.config/keylime-webtool/settings.toml` already exists on your machine, note that its `[keylime]` URLs take precedence over the `KEYLIME_*_URL` environment variables.

3. Start the frontend:
```bash
cd ../keylime-webtool-frontend
npm run dev &
```

### Run tests

```bash
npm run test                # standalone profile (default)
npm run test:standalone     # standalone SPA tests
npm run test:cockpit        # cockpit plugin tests (needs a live Cockpit on :9090)
npm run test:api            # API-only tests (no browser, no frontend)
npm run test:direct         # Direct Mode tests (frontend only — no backend needed)
npm run test:dry            # dry run (validate feature/step matching)
```

### Run specific tests

```bash
npm run test -- --tags @FR-001                       # single requirement
npm run test -- --tags "@smoke and not @wip"         # tag expression
npm run test -- features/dashboard/FR-001-*.feature  # single feature file
CUCUMBER_PROFILE=api npm run test                    # switch profile via env var
```

### Direct Mode

The `direct` profile activates the browser-side Direct Mode keys
(`directMode`, `directVerifierUrl`, `directRegistrarUrl`) before the SPA
boots and serves the Keylime `/v2.0` Verifier/Registrar APIs through
Playwright route interception — so it runs **without any backend and
without Mockoon**. The intercepted fleet mirrors the Mockoon fixtures,
is stateful (add/reactivate/delete mutations are reflected), and can be
taken down on demand to verify FR-108 stale-data marking.

Opt-in real services: set both `DIRECT_VERIFIER_URL` and
`DIRECT_REGISTRAR_URL` (e.g. `https://keylime-verifier:8881`) to skip
interception and run against a real Keylime deployment. Scenarios that
depend on the simulated fleet are then skipped automatically.

### Cockpit profile

Cockpit scenarios need a running Cockpit server on `https://localhost:9090`
with the plugin installed (`make devel-install` or the RPM from the
`cockpit-plugin` repo) and PAM test users:

| User | Password | Unix groups | Dashboard role |
|------|----------|-------------|----------------|
| `testviewer` | `testpass` | — | viewer |
| `testoperator` | `testpass` | `keylime-operator` | operator |
| `testadmin` | `testpass` | `keylime-admin` | admin |

```bash
sudo useradd testoperator && sudo passwd testoperator
sudo usermod -aG keylime-operator testoperator   # group must exist first
```

## Environment variables

| Variable | Default | Description |
|----------|---------|-------------|
| `HEADLESS` | `true` | Run browser headless |
| `RECORD_VIDEO` | `false` | Capture video on failure |
| `BASE_URL` | `http://localhost:5173` | Frontend URL |
| `API_BASE_URL` | `http://localhost:8080` | Backend URL |
| `JWT_SECRET` | `test-secret-key` | JWT signing key — MUST match the backend |
| `JWT_TTL_SECONDS` | `3600` | Test token TTL |
| `SLOW_MO` | `0` | Playwright slow motion (ms) |
| `BROWSER_CHANNEL` | `chrome` | Playwright browser channel (`chrome`, `chromium`, `msedge`) |
| `DIRECT_VERIFIER_URL` | — | Real Keylime Verifier for the direct profile (opt-in) |
| `DIRECT_REGISTRAR_URL` | — | Real Keylime Registrar for the direct profile (opt-in) |

Backend-side variables the suite depends on: `JWT_SECRET`,
`ANONYMOUS_VIEWER=true` (default), `SIEM_PROMETHEUS_ENABLED=true`
(default), `NOTIFICATIONS_ALLOW_UNSIGNED=true` (notification ingestion
scenarios; production deployments enforce SR-031 signature verification
instead), and `seed_mock_data=true` via `KEYLIME_WEBTOOL_CONFIG`
(the alert fixtures; CI writes the settings file for you).

## Writing New Scenarios

### 1. Create a feature file

Place it in `features/<domain>/` with SRS requirement tags:

```gherkin
@FR-042 @audit
Feature: Security audit event log
  As a compliance officer
  I want a tamper-evident audit log
  So that security events are traceable

  Background:
    Given the user is authenticated as "operator"
    And the backend is running with Mockoon mocks

  Scenario: Audit log displays entries
    Given the user is on the "Audit Log"
    Then the audit log MUST display entries
```

### 2. Implement step definitions

Create or extend files in `src/steps/<domain>/`:

```typescript
import { When, Then } from "@cucumber/cucumber";
import { expect } from "@playwright/test";
import { CustomWorld } from "../../support/world.js";
import { PoliciesPage } from "../../pages/policies.page.js";

Then(
  "the policy list MUST display at least {int} policies",
  async function (this: CustomWorld, minCount: number) {
    const policies = new PoliciesPage(this);
    const count = await policies.tableRows.count();
    expect(count).toBeGreaterThanOrEqual(minCount);
  },
);
```

### 3. Add page object methods if needed

Extend page objects in `src/pages/` following the `BasePage` pattern. Use
`this.getByLabel(...)`, `this.getByRole(...)` or `this.locator(...)` —
they automatically scope to the Cockpit plugin iframe in cockpit mode.
**The frontend ships no `data-testid` attributes**: build selectors from
`aria-label`s, ARIA roles, headings and stable CSS classes.

## Tagging Convention

| Tag | Meaning |
|-----|---------|
| `@FR-NNN` | Functional requirement from SRS |
| `@NFR-NNN` | Non-functional requirement |
| `@SR-NNN` | Security requirement |
| `@smoke` | Smoke test (fast subset) |
| `@standalone` | Runs only in standalone mode |
| `@cockpit` | Runs only in cockpit mode |
| `@api` | API-only test (no browser) |
| `@direct` | Direct Mode test |
| `@wip` | Work in progress (excluded from CI) |

Untagged scenarios run in both the standalone and cockpit profiles (the
steps resolve the deployment mode internally).

## Selectors note

The page objects deliberately avoid `data-testid` (the frontend has
none) and instead use, in order of preference:

1. `aria-label` (e.g. `getByLabel("Filter by state")`)
2. ARIA roles (`getByRole("tab", { name: "IMA Log" })`)
3. Headings (`h1.page-header__title`, `h2.section__title`)
4. Stable CSS classes (`.kpi-card`, `.data-table`, `.status-badge`, `.direct-banner`)

## Reports

Test reports are generated in `reports/`:

- `cucumber-report.json` — Raw cucumber JSON (sensitive data scrubbed)
- `cucumber-report.html` — HTML report
- `traceability-matrix.html` — Requirements coverage matrix
- `traceability-matrix.json` — Machine-readable coverage data

Generate the traceability matrix after a test run:
```bash
npm run report:html
```

## CI

GitHub Actions workflow (`.github/workflows/e2e.yaml`) runs four jobs:

1. **e2e-standalone** — Full browser tests against the standalone SPA
2. **e2e-api** — API-only contract tests
3. **e2e-direct** — Direct Mode tests (backend-less, frontend only)
4. **lint-typecheck** — TypeScript + ESLint checks

The workflow checks out `backend` and `frontend` via
`${{ github.repository_owner }}`, so with this repository in the
`keylime-webtool` organization it always tests the canonical upstream
code. Reports are uploaded as artifacts with 14-day retention.

## License

Apache-2.0
