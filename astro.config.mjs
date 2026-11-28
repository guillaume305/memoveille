import { defineConfig, fontProviders } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { isNoindexPath } from './src/config/seo.ts';

// Astro evaluates its config before loading .env; use Node's built-in loader.
const envFile = new URL('.env', import.meta.url);
if (existsSync(envFile)) process.loadEnvFile(fileURLToPath(envFile));

const siteUrl = process.env.SITE_URL?.trim() || undefined;
const base = '/';

export default defineConfig({
  output: 'static',
  base,
  // Keep Astro's toolbar from covering page controls during browser tests.
  devToolbar: { enabled: process.env.PLAYWRIGHT_DEV !== '1' },
  // Set SITE_URL in production to enable public URLs and the sitemap.
  site: siteUrl,
  integrations: [
    ...(siteUrl
      ? [
          sitemap({
            filter: (page) => {
              const url = URL.parse(page);
              if (!url) throw new Error('Sitemap supplied an invalid page URL');
              return (
                !isNoindexPath(url.pathname, base) &&
                !url.pathname.startsWith('/__tests__/')
              );
            },
          }),
        ]
      : []),
    ...(process.env.TEST_FIXTURES === '1'
      ? [
          {
            name: 'test-fixtures',
            hooks: {
              'astro:config:setup': ({ injectRoute }) => {
                injectRoute({
                  pattern: '/__tests__/[fixture]',
                  entrypoint: './tests/fixtures/Route.astro',
                });
              },
            },
          },
        ]
      : []),
  ],
  fonts: [
    {
      provider: fontProviders.local(),
      name: 'Xmind',
      cssVariable: '--font-xmind',
      fallbacks: ['Inter', 'Segoe UI', 'sans-serif'],
      display: 'swap',
      options: {
        variants: [
          {
            src: ['./src/assets/fonts/xmind-variable.woff2'],
            weight: '100 900',
            style: 'normal',
          },
        ],
      },
    },
    {
      provider: fontProviders.local(),
      name: 'Newsreader',
      cssVariable: '--font-newsreader',
      fallbacks: ['Georgia', 'serif'],
      display: 'swap',
      options: {
        variants: [
          {
            src: ['./src/assets/fonts/newsreader-latin.woff2'],
            weight: '400',
            style: 'normal',
          },
        ],
      },
    },
    {
      provider: fontProviders.local(),
      name: 'Caveat',
      cssVariable: '--font-caveat',
      fallbacks: ['cursive'],
      display: 'swap',
      options: {
        variants: [
          {
            src: ['./src/assets/fonts/caveat-latin.woff2'],
            weight: '400',
            style: 'normal',
          },
        ],
      },
    },
  ],
});
