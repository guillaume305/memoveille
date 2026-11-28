import { defineConfig, devices } from '@playwright/test';
import baseConfig from './playwright.config';

const baseURL = 'http://127.0.0.1:4323';

export default defineConfig({
  ...baseConfig,
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  workers: 1,
  retries: 0,
  use: { ...baseConfig.use, baseURL },
  webServer: {
    command: 'npm run dev -- --host 127.0.0.1 --port 4323 --ignore-lock',
    url: baseURL,
    env: { PLAYWRIGHT_DEV: '1', TEST_FIXTURES: '1' },
    // Own the dev server so a running preview cannot serve stale build output.
    reuseExistingServer: false,
  },
});
