# Sample Test Execution Report

This directory contains an actual execution report captured from running the full suite against `https://www.saucedemo.com`.

## Execution Metadata

| Property | Value |
| :--- | :--- |
| **Target URL** | `https://www.saucedemo.com` |
| **Browser Project** | Desktop Chrome (Playwright Chromium) |
| **Execution Mode** | Headless, `fullyParallel: true` (4 parallel workers) |
| **Total Tests** | 8 (`TC-01` – `TC-08`) |
| **Passed / Failed / Flaky** | **8 Passed** / 0 Failed / 0 Flaky |
| **Total Wall-Clock Duration** | ~4.3 seconds |

## Included Report Artifacts

- `index.html` — Standalone interactive Playwright HTML report showing every test case, worker assignment, step-by-step locator action timings, and configuration metadata.
- `results.json` — Machine-readable Playwright JSON execution output containing per-spec durations and assertions.

## Viewing This Sample Report Locally

Run from the repository root:

```bash
npm run report:sample
```

Or open `reports/sample-run/index.html` directly in a browser.

## Note on Failure Evidence

All 8 tests passed deterministically during this run (`0` failures), so no failure screenshots or failure traces were emitted for this passing run. When any test fails (locally or in CI), Playwright is configured with:

- `screenshot: 'only-on-failure'` — saves a full PNG screenshot of the failed UI state under `test-results/<test-name>/test-failed-1.png`.
- `trace: 'retain-on-failure'` — saves a full DOM snapshot, network waterfall, and console timeline archive under `test-results/<test-name>/trace.zip` (inspectable via `npx playwright show-trace <path-to-trace.zip>`).
