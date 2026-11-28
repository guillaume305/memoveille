import { defineConfig } from '@playwright/test';
import process from 'node:process';
import config from './playwright.config';

process.env['PLAYWRIGHT_FULL'] = '1';
export default defineConfig(config);
