import { defineConfig } from '@playwright/test';
import process from 'node:process';

export default defineConfig({
  testDir: './tests/performance',
  timeout: 180_000,
  fullyParallel: false,
  workers: 1,
  retries: 0,
  forbidOnly: !!process.env['CI'],
  reporter: 'list',
  outputDir: 'quality-results/performance',
  use: { baseURL: 'http://127.0.0.1:4325' },
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 4325 --ignore-lock',
    url: 'http://127.0.0.1:4325',
    reuseExistingServer: false,
  },
});
