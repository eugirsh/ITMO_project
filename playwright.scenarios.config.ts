import { defineConfig } from "@playwright/test";
import baseConfig from "./playwright.config";

const baseURL = "http://127.0.0.1:3101";

export default defineConfig({
  ...baseConfig,
  testDir: "tests/scenarios",
  use: { ...baseConfig.use, baseURL },
  webServer: {
    command: "npm run dev -- --hostname 127.0.0.1 --port 3101",
    url: baseURL,
    reuseExistingServer: false,
    timeout: 120000,
    env: {
      PLAYWRIGHT_SCENARIOS: "1",
      NEXT_PUBLIC_SUPABASE_URL: "https://horizon-test.invalid",
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "playwright-fixture",
    },
  },
});
