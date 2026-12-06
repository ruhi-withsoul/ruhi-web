import { defineConfig, devices } from "@playwright/test";

/**
 * Smoke tests against the production build (`next start`), with the CMS
 * served from the seed fixtures, so they need no Contentful access:
 *
 *   pnpm fixtures:images && CMS_SOURCE=fixtures pnpm build && pnpm test:e2e
 */
const PORT = Number(process.env.E2E_PORT ?? 3300);

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["list"]] : "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "mobile",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 375, height: 812 },
        isMobile: true,
        hasTouch: true,
      },
    },
    {
      name: "desktop",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1280, height: 800 },
      },
    },
  ],
  webServer: {
    command: `pnpm start --port ${PORT}`,
    url: `http://localhost:${PORT}`,
    env: { CMS_SOURCE: "fixtures", DB_SOURCE: "off" },
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
