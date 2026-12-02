import { defineConfig, devices } from '@playwright/test';

// Set BASE_URL to run the suite against a deployed copy instead of local servers.
const deployedUrl = process.env.BASE_URL;

export default defineConfig({
  testDir: './e2e',
  timeout: deployedUrl ? 120_000 : 30_000,
  // A sleeping container takes several seconds to start, so allow for it on a deployed copy.
  expect: { timeout: deployedUrl ? 30_000 : 5_000 },
  use: {
    baseURL: deployedUrl ?? 'http://localhost:5180',
    // Axe runs straight after a step changes. Reduced motion keeps fading text from reading as
    // low contrast. A separate test checks the motion itself.
    reducedMotion: 'reduce',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'], channel: process.env.PW_CHANNEL ?? 'chrome' } }],
  webServer: deployedUrl ? [] : [
    {
      command: 'cd .. && ./mvnw -q -pl schools-service spring-boot:run',
      port: 8092,
      timeout: 120_000,
      reuseExistingServer: !process.env.CI,
    },
    {
      command: 'cd .. && ./mvnw -q -pl applications-service spring-boot:run',
      port: 8091,
      timeout: 120_000,
      reuseExistingServer: !process.env.CI,
    },
    {
      command: process.env.CI ? 'pnpm exec webpack serve --mode production' : 'pnpm dev',
      port: 5180,
      reuseExistingServer: !process.env.CI,
    },
  ],
});
