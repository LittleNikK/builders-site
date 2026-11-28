import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  workers: 1,
  timeout: 120_000,
  use: {
    baseURL: "http://localhost:3001",
    viewport: { width: 1440, height: 900 },
    launchOptions: {
      args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
    },
  },
  webServer: {
    command: "npx next start -p 3001",
    port: 3001,
    reuseExistingServer: false,
    timeout: 30_000,
  },
});

