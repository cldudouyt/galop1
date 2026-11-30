import { defineConfig, devices } from "@playwright/test";

const baseURL = process.env.GALOP_TEST_URL || "http://127.0.0.1:4175";

export default defineConfig({
  testMatch: "**/*.spec.ts",
  use: {
    ...devices["iPad Mini"],
    defaultBrowserType: "chromium",
    baseURL,
    colorScheme: "light",
    reducedMotion: "reduce",
    launchOptions: { executablePath: process.env.GALOP_TEST_CHROMIUM },
  },
  webServer: process.env.GALOP_TEST_URL ? undefined : {
    command: "npm run build && vite preview --host 127.0.0.1 --port 4175 --strictPort",
    url: baseURL,
  },
});
