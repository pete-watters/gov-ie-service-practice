import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  use: { baseURL: 'http://localhost:5180' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'], channel: process.env.PW_CHANNEL ?? 'chrome' } }],
  webServer: [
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
