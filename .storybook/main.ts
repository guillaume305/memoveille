import type { StorybookConfig } from '@storybook-astro/framework';
import process from 'node:process';

const config = {
  stories: ['../src/components/**/*.stories.ts'],
  staticDirs: ['../public'],
  framework: {
    name: '@storybook-astro/framework',
    // Polices locales chargées par fonts.css : le framework ne résout pas fontProviders.local().
    options: { renderMode: 'static', fonts: [] },
  },
  addons: [
    '@storybook/addon-docs',
    '@storybook/addon-a11y',
    '@storybook/addon-vitest',
  ],
  core: { disableTelemetry: true },
  viteFinal: (config) => ({
    ...config,
    // Astro, Storybook and browser tests must not overwrite each other's optimizer cache.
    cacheDir: process.env['VITEST']
      ? 'node_modules/.cache/storybook-vitest'
      : 'node_modules/.cache/storybook-vite',
  }),
} satisfies StorybookConfig;

export default config;
