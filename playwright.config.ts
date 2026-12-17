import { defineConfig, devices } from "@playwright/test";
import { env } from "./config/env";

// Pinned to an exact 1.64.0: 1.65 and 1.66 fail 16 of the 22 WebKit tests,
// reporting <html> as intercepting pointer events over clickable buttons. Move
// the CI image tag with any change here.
export default defineConfig({
  globalTimeout: 10 * 60 * 1000,
  timeout: 30 * 1000,
  testDir: "./tests/specs",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 0,
  workers: process.env.CI ? 2 : undefined,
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
