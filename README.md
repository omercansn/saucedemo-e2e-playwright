# SauceDemo E2E UI Test Automation (Playwright + TypeScript)

End-to-end UI test automation project built from scratch with **Playwright** and **TypeScript** to verify the core authentication, catalog browsing, cart management, and checkout purchase flows of [SauceDemo](https://www.saucedemo.com/).

---

## 1. Test Target & Scope

- **Application Under Test:** `https://www.saucedemo.com/` (accessibility verified prior to implementation via HTTP health check and live headless Chromium inspection).
- **Suite Size:** **8 independent end-to-end tests** (`TC-01` – `TC-08`) covering all 6 required purchase flows without shared state or execution-order dependencies.

| ID | Spec File | Flow Covered | Key Verifications |
| :--- | :--- | :--- | :--- |
| `TC-01` | `tests/auth.spec.ts` | Successful login | Navigates to `/inventory.html`, displays `Products` header and non-empty product list |
| `TC-02` | `tests/auth.spec.ts` | Invalid login (wrong password) | Displays authentication error banner and keeps inventory list hidden |
| `TC-03` | `tests/auth.spec.ts` | Invalid login (locked-out account) | Displays locked-out account error state and prevents access to catalog |
| `TC-04` | `tests/inventory.spec.ts` | Ascending price sort (`lohi`) | Extracts all displayed item prices and verifies numerical non-decreasing order |
| `TC-05` | `tests/cart.spec.ts` | Add to cart, verify, and remove | Verifies cart badge, item title, and catalog-to-cart price parity, then verifies empty cart on removal |
| `TC-06` | `tests/checkout.spec.ts` | Valid end-to-end checkout | Verifies overview item details, `Subtotal + Tax == Total` math, order confirmation message, and cart reset |
| `TC-07` | `tests/checkout.spec.ts` | Empty required field (`First Name`) | Blocks progression past Step One and renders `"Error: First Name is required"` |
| `TC-08` | `tests/checkout.spec.ts` | Empty required field (`Postal Code`) | Blocks progression past Step One and renders `"Error: Postal Code is required"` |

---

## 2. Language Choice & Project Structure

### Why TypeScript + `@playwright/test`?
- **First-class Playwright ecosystem:** `@playwright/test` natively bundles the test runner, parallel worker isolation, auto-retrying web-first assertions, custom fixtures, HTML/JSON reporters, and failure trace recording without third-party runner glue.
- **Compile-time safety:** `strict: true` in `tsconfig.json` catches selector API misuse, mistyped test data fields, and missing environment configuration before browser execution begins.

### Directory Layout

```text
saucedemo-e2e-playwright/
├── .github/workflows/
│   └── playwright.yml          # GitHub Actions CI workflow with artifact retention
├── reports/
│   └── sample-run/             # Committed actual test execution report (HTML + JSON + summary)
├── src/
│   ├── config/
│   │   └── env.ts              # Fail-fast environment variable loader (dotenv)
│   ├── data/
│   │   └── testData.ts         # Non-sensitive domain test data and expected messages
│   ├── fixtures/
│   │   └── test.fixture.ts     # Custom Playwright fixtures & isolated authenticated session setup
│   └── pages/                  # Page Object Model (UI locators & user actions only)
│       ├── LoginPage.ts
│       ├── InventoryPage.ts
│       ├── CartPage.ts
│       └── CheckoutPage.ts
├── tests/                      # Independent E2E test specifications (assertions live here)
│   ├── auth.spec.ts
│   ├── inventory.spec.ts
│   ├── cart.spec.ts
│   └── checkout.spec.ts
├── .env.example                # Safe configuration template (no real credentials committed)
├── playwright.config.ts        # Runner, locator, evidence, parallelism, and retry settings
├── package.json
└── tsconfig.json
```

### Architectural Principles
1. **Strict Separation of Concerns:**
   - `src/config/env.ts` isolates environment URLs and account credentials from test logic.
   - `src/pages/*` encapsulates locators and page interactions without hiding `expect()` test assertions.
   - `tests/*.spec.ts` expresses business flows and owns all assertions clearly.
2. **Resilient Locators & State-Based Waiting:**
   - SauceDemo exposes semantic `data-test="..."` attributes across its DOM. Setting `testIdAttribute: 'data-test'` in `playwright.config.ts` allows clean `page.getByTestId(...)` queries resilient to CSS refactors or copy changes.
   - **Zero fixed sleeps (`waitForTimeout`):** Synchronization relies exclusively on Playwright's built-in actionability checks and auto-retrying web-first assertions (`toBeVisible()`, `toBeHidden()`, `toHaveURL()`, `toHaveText()`).
3. **Session & Test Data Isolation (No Order or Shared-Cart Dependency):**
   - SauceDemo persists authentication in a browser cookie (`session-username`) and cart items in `window.localStorage` (`cart-contents`).
   - With `fullyParallel: true`, every `test()` runs inside a brand-new Playwright `BrowserContext` with empty cookies and empty `localStorage`.
   - The custom `authenticatedInventoryPage` fixture (`src/fixtures/test.fixture.ts`) logs in within that isolated context and explicitly asserts `expect(inventoryPage.cartBadge).toBeHidden()` before yielding control to the test, guaranteeing zero shared-cart leakage regardless of execution order or worker concurrency.
4. **Retry Policy:**
   - **Local (`retries: 0`):** Fails immediately so defects or selector regressions are never masked during development.
   - **CI (`retries: 1`):** Tolerates a single transient network/CDN hiccup when running against the public `saucedemo.com` host. Playwright explicitly flags any test that fails once and passes on retry as **Flaky** (rather than silently hiding it) and retains its failure trace for root-cause analysis.

---

## 3. Getting Started

### Prerequisites
- **Node.js** `>= 20.x` (tested locally with Node `v26` and configured in CI with Node `v22` LTS)
- **npm** `>= 10.x`

### Installation

```bash
# 1. Install project dependencies
npm ci

# 2. Install the Playwright Chromium browser binary
npx playwright install chromium
```

### Configuration (`.env`)

No credentials are committed to Git. Create a local `.env` file from `.env.example` and populate the public demo accounts displayed on `https://www.saucedemo.com/`:

```bash
# macOS / Linux
cp .env.example .env

# Windows PowerShell
Copy-Item .env.example .env
```

Example `.env` structure (see `.env.example`):

```dotenv
BASE_URL=https://www.saucedemo.com
SAUCEDEMO_STANDARD_USER=<standard_demo_username>
SAUCEDEMO_LOCKED_USER=<locked_out_demo_username>
SAUCEDEMO_PASSWORD=<demo_password>
```

> If `.env` (or required CI environment variables) is omitted, `src/config/env.ts` fails fast at startup with a clear actionable error message.

### Running the Tests (Single Command)

```bash
npm test
```

Additional helper commands:

| Command | Description |
| :--- | :--- |
| `npm test` | Run all 8 E2E tests headlessly in parallel |
| `npm run test:headed` | Run tests in a visible browser window |
| `npm run test:ui` | Launch Playwright interactive UI mode |
| `npm run typecheck` | Run TypeScript strict compiler verification (`tsc --noEmit`) |
| `npm run report` | Open the latest locally generated HTML report |
| `npm run report:sample` | Open the committed actual test run report (`reports/sample-run/`) |

---

## 4. Test Reports, Failure Evidence & CI Workflow

### Accessing Reports & Failure Evidence
- **Fresh Local Report:** After running `npm test`, an interactive HTML report is generated in `playwright-report/index.html` (viewable via `npm run report`) and structured JSON results are written to `test-results/results.json`.
- **Included Actual Test Run Report:** An actual execution report is tracked in [`reports/sample-run/`](./reports/sample-run/RUN_SUMMARY.md) (`index.html` + `results.json`). All **8/8 tests passed** in **4.3s** across 4 parallel workers with **0 failures** and **0 retries**. You can inspect it immediately without running tests via `npm run report:sample`.
- **Failure Screenshots & Traces:** Configured in `playwright.config.ts` via `screenshot: 'only-on-failure'` and `trace: 'retain-on-failure'`. Whenever a test fails, Playwright automatically writes `test-failed-1.png` and `trace.zip` (full DOM snapshots, console logs, and network waterfall) under `test-results/`.

### GitHub Actions CI (`.github/workflows/playwright.yml`)
- Executes automatically on `push` and `pull_request` to `main` (and supports manual `workflow_dispatch`).
- Runs `npm ci`, `npm run typecheck`, installs Chromium with OS dependencies, and executes `npm test` with credentials injected from **GitHub Repository Secrets** (`SAUCEDEMO_STANDARD_USER`, `SAUCEDEMO_LOCKED_USER`, `SAUCEDEMO_PASSWORD`).
- Uses `if: ${{ !cancelled() }}` on `actions/upload-artifact@v4` to retain both `playwright-html-report` and `playwright-failure-evidence` for **14 days** even when the test job fails.

### Known Limitations & CI Execution Constraints
1. **External Public Test Target:** CI runs hit the live third-party `https://www.saucedemo.com` server rather than an ephemeral internal staging container; availability, CDN latency, or upstream changes on SauceDemo are outside repository control.
2. **Fork Pull Request Secrets:** By GitHub security design, repository `secrets.*` are not exposed to workflows triggered from external forks unless explicitly configured.
3. **Single-Browser Default Matrix:** Default CI runs target Desktop Chromium to keep pipeline feedback fast (~30–45s total job runtime); WebKit, Firefox, and mobile viewports are currently excluded from default pushes.

---

## 5. Risks Covered, Exclusions, Flakiness & Next Steps

### Risks Covered
- **Authentication & Access Control:** Ensures valid users reach the product catalog while invalid passwords and locked-out accounts are rejected without leaking catalog UI.
- **Catalog Price Sorting Integrity:** Prevents client-side string-vs-number sorting bugs by numerically verifying ascending price order across all rendered products.
- **Cart State & Price Consistency:** Confirms catalog prices match cart prices and item removal cleanly resets both cart rows and header badge state.
- **Checkout Revenue & Validation Path:** Protects the primary revenue funnel by validating customer form mandatory fields, `Subtotal + Tax == Total` arithmetic accuracy, and final order confirmation state.

### Exclusions (Intentional Scope Boundaries)
- Cross-browser/mobile device matrix (`firefox`, `webkit`, mobile viewports) in default runs.
- Non-functional testing (visual regression snapshots, accessibility WCAG audits via `@axe-core/playwright`, load/performance profiling).
- SauceDemo's intentional chaos/buggy persona accounts (`problem_user`, `performance_glitch_user`, `error_user`, `visual_user`).
- Coupon functionality (explicitly scoped to Question 1 as a separate exercise).

### Potential Sources of Flaky Tests & Mitigations Applied
- **Shared state across parallel tests:** Mitigated via Playwright's isolated `BrowserContext` per test and precondition assertions on an empty cart badge.
- **Hardcoded catalog price assumptions:** Mitigated by reading catalog prices dynamically at runtime and comparing relative order / math totals (`Subtotal + Tax == Total`).
- **Third-party network latency spikes:** Mitigated with state-based web-first assertions (`10s` expect timeout, `20s` navigation timeout) and `retries: 1` in CI with trace retention.
- **UI copy / CSS styling refactors:** Mitigated by anchoring interactions on stable `data-test` attributes rather than XPath or CSS class chains.

### Concrete Next Steps
1. **Programmatic Session Bootstrap (`storageState`) or Multi-Persona Matrix:** Add dedicated negative/chaos suites targeting `error_user` and `visual_user`.
2. **Cross-Browser & Mobile Viewport Projects:** Add Firefox, WebKit, and mobile emulation (`Pixel 7`, `iPhone 14`) projects on nightly CI schedules.
3. **Accessibility & Visual Regression Checks:** Integrate `@axe-core/playwright` on key checkout screens and Playwright visual snapshot checks.

---

## 6. AI Tool Usage, Verification & References

### How AI Tools Were Used & Verified
- **Usage:** An AI coding assistant was used as a pair-programming tool to accelerate TypeScript project scaffolding, Page Object boilerplate structure, and README documentation organization.
- **Verification Process:**
  1. **Live DOM Inspection:** Before finalizing Page Objects, every `data-test` attribute, sort `<option>` value, and price label format across all 6 SauceDemo screens was queried directly against live `https://www.saucedemo.com/` using headless Chromium rather than relying on assumed selectors.
  2. **Static Type Verification:** `npm run typecheck` (`tsc --noEmit`) was executed under TypeScript 7 (`strict: true`), catching and fixing a deprecated `moduleResolution: "node"` compiler option (`TS5108`).
  3. **Parallel Execution & Report Hygiene:** All 8 tests were executed repeatedly across 4 parallel workers (`npm test`) to confirm deterministic behavior, and generated HTML/JSON reports were scanned to confirm zero credential leakage.

### References
- [Playwright Test Official Documentation](https://playwright.dev/docs/intro) (Fixtures, Page Object Models, Web-First Assertions, Trace Viewer, GitHub Actions CI)
- [SauceDemo Sample Application](https://www.saucedemo.com/) by Sauce Labs
