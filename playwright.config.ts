import { defineConfig } from "@playwright/test";

const PORT = 3100;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  workers: 4,
  use: {
    baseURL: `http://localhost:${PORT}`,
    // Uses the installed Chrome, so no separate browser download is needed.
    channel: "chrome",
  },
  webServer: {
    // The styleguide only exists in development.
    command: `pnpm exec next dev --port ${PORT}`,
    url: `http://localhost:${PORT}/styleguide`,
    reuseExistingServer: true,
    timeout: 60_000,
  },
});
