import { defineConfig, devices } from "@playwright/test";
import { env } from "./env";

export default defineConfig({
  testDir: "./tests",
  fullyParallel: false,
  forbidOnly: !!env.CI,
  retries: env.CI ? 2 : 0,
  workers: 5,
  reporter: [["html", { open: "never" }]],
  globalSetup: "./global-setup.ts",
  use: {
    baseURL: env.PLAYWRIGHT_BASE_URL,
    storageState: ".auth/user.json",
    screenshot: "only-on-failure",
    video: "off",
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
});
