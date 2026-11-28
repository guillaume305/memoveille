import { defineConfig, devices } from '@playwright/test';
import { existsSync } from 'node:fs';
import process from 'node:process';

// Match Astro's SITE_URL resolution for absolute internal links.
if (existsSync('.env')) process.loadEnvFile('.env');

export default defineConfig({
  testDir: './tests/links',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  forbidOnly: !!process.env['CI'],
  reporter: 'list',
  outputDir: 'quality-results/links',
  use: {
    ...devices['Desktop Chrome'],
    baseURL: 'http://127.0.0.1:4324',
    javaScriptEnabled: false,
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 4324 --ignore-lock',
    url: 'http://127.0.0.1:4324',
    reuseExistingServer: false,
  },
});
