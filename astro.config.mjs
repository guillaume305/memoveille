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
      provider: fontProviders.fontsource(),
      name: 'Inter',
      cssVariable: '--font-inter',
      weights: ['100 900'],
      styles: ['normal', 'italic'],
      subsets: ['latin'],
      fallbacks: ['Aptos', 'Segoe UI', 'sans-serif'],
      display: 'swap',
    },
  ],
});
