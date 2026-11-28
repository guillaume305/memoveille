import { defineConfig, devices } from '@playwright/test';
import process from 'node:process';

const remote = process.env['SMOKE_BASE_URL'];
const baseURL = remote || 'http://127.0.0.1:4326';
const url = URL.parse(baseURL);
if (
  !url ||
  !['http:', 'https:'].includes(url.protocol) ||
  url.username ||
  url.password
) {
  throw new Error('SMOKE_BASE_URL must be an HTTP(S) URL without credentials');
}

export default defineConfig({
  testDir: './tests',
  testMatch: 'smoke.spec.ts',
  workers: 1,
  retries: 0,
  timeout: 30_000,
  forbidOnly: !!process.env['CI'],
  reporter: 'list',
  outputDir: 'quality-results/smoke',
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  use: { baseURL, trace: 'retain-on-failure' },
  ...(remote
    ? {}
    : {
        webServer: {
          command:
            'npm run preview -- --host 127.0.0.1 --port 4326 --ignore-lock',
          url: baseURL,
          reuseExistingServer: false,
        },
      }),
});
