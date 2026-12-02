import { defineConfig, devices } from "@playwright/test";

const PORT = 4173;
/** Fake API origin; every request to it is answered by page.route mocks (tests/e2e/api.ts). */
export const E2E_API_URL = "http://api.e2e.test";

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  reporter: "list",
  use: {
    baseURL: `http://localhost:${String(PORT)}`,
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1400, height: 900 } },
    },
  ],
  webServer: {
    // A separate outDir keeps the e2e build (fake API URL) away from the real dist/.
    command: `vite build --outDir dist-e2e && vite preview --outDir dist-e2e --port ${String(PORT)} --strictPort`,
    url: `http://localhost:${String(PORT)}`,
    env: {
      VITE_API_BASE_URL: E2E_API_URL,
      VITE_FEATURE_HISTORY: "true",
      VITE_FEATURE_OPTIMIZE: "true",
    },
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
