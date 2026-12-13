import { defineConfig, devices } from '@playwright/test'

/**
 * End-to-end browser tests (roadmap C3). They run against the production build served by
 * `vite preview`, so they see the same bundles, code splitting and CSP as the deployed site.
 *
 *   npm run build && npm run test:e2e
 *
 * Vitest keeps owning `*.test.ts`; Playwright only picks up `e2e/**\/*.spec.ts`.
 */
const PORT = Number(process.env.E2E_PORT || 4173)
const CI = !!process.env.CI

export default defineConfig({
  testDir: './e2e',
  testMatch: '**/*.spec.ts',
  outputDir: './test-results',
  fullyParallel: true,
  forbidOnly: CI,
  // One retry in CI only, and a retried pass is still reported as "flaky" in the HTML report.
  retries: CI ? 1 : 0,
  // Every test browser draws its 3D scene in software (SwiftShader), which is CPU-heavy. Playwright's
  // default (half the CPU threads) overloads ordinary PCs and pages miss their load timeouts, so use 2
  // everywhere. Faster machines can pass --workers=N.
  workers: 2,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: CI
    ? [['github'], ['list'], ['html', { open: 'never', outputFolder: 'playwright-report' }], ['json', { outputFile: 'e2e-results/results.json' }]]
    : [['list'], ['html', { open: 'never', outputFolder: 'playwright-report' }], ['json', { outputFile: 'e2e-results/results.json' }]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    locale: 'en-US',
    timezoneId: 'UTC',
    colorScheme: 'light',
    // The service worker precaches the whole site; keep every test on the network so a cached
    // bundle from one test can never hide a broken one in the next.
    serviceWorkers: 'block',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
    video: 'off',
  },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1366, height: 900 },
        launchOptions: {
          // CI runners have no GPU. Use Chromium's software WebGL (SwiftShader) everywhere, so
          // local runs and CI render the 3D scenes with the same, deterministic backend.
          args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
        },
      },
    },
  ],
  webServer: {
    // Serves the existing `dist/` (run `npm run build` first; CI does).
    command: `npx vite preview --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !CI,
    timeout: 60_000,
    stdout: 'ignore',
    stderr: 'pipe',
  },
})
