import { defineConfig, devices } from "@playwright/test";

const url = "http://127.0.0.1:4313";

export default defineConfig({
  testDir: "../e2e",
  use: { baseURL: url },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "pnpm dev",
    cwd: "../..",
    url,
  },
});
