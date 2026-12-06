import { defineConfig, devices } from '@playwright/test';
import { ENV } from './src/config/env';

export default defineConfig({
  testDir: './tests',

  // Run tests in parallel across isolated BrowserContexts to guarantee zero order/cart dependency
  fullyParallel: true,

  // Fail the build on CI if test.only is accidentally left in source code
  forbidOnly: !!process.env.CI,

  // Retry policy:
  // - Local (0): fail fast so issues are immediately visible during development.
  // - CI (1): tolerate a single transient network hiccup against the public demo site
  //   while marking recovered tests as "flaky" with retained traces for investigation.
  retries: process.env.CI ? 1 : 0,

  // Use controlled concurrency on shared CI runners; use sensible local CPU defaults locally
  workers: process.env.CI ? 2 : undefined,

  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
    ['json', { outputFile: 'test-results/results.json' }],
  ],

  expect: {
    timeout: 10_000,
  },

  use: {
    baseURL: ENV.BASE_URL,

    // SauceDemo exposes stable `data-test="..."` hooks across its UI
    testIdAttribute: 'data-test',

    // Capture failure evidence automatically as required
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',

    actionTimeout: 10_000,
    navigationTimeout: 20_000,
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
