import { defineConfig } from '@playwright/test';
import config from './playwright.smoke.config';

if (process.env['SMOKE_BASE_URL'])
  throw new Error(
    'Site audits must use the local build; use test:smoke:remote for a deployed site',
  );
export default defineConfig({
  ...config,
  testMatch: ['smoke.spec.ts', 'accessibility.spec.ts', 'seo.spec.ts'],
  outputDir: 'quality-results/site',
});
