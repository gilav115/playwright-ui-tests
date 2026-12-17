import { defineConfig, devices } from "@playwright/test";
import { env } from "./config/env";

// The @playwright/test version is pinned exactly in package.json, and the CI
// image tag in .github/workflows/playwright.yml must match it.
export default defineConfig({
  globalTimeout: 30 * 60 * 1000,
  timeout: 60 * 1000,
  // The default target answers in seconds, not milliseconds.
  expect: { timeout: 15 * 1000 },
  testDir: "./tests/specs",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 0,
  // The default target serves at most two workers reliably.
  workers: 2,
  reporter: process.env.CI
    ? [["dot"], ["github"], ["html"]]
    : [["list"], ["html"]],

  use: {
    baseURL: env.baseUrl,
    headless: true,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
  },

  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "firefox",
      use: { ...devices["Desktop Firefox"] },
    },
    {
      name: "webkit",
      use: { ...devices["Desktop Safari"] },
    },
  ],
});
