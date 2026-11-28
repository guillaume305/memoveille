import { expect, test } from '@playwright/test';
import process from 'node:process';
import { builtRoutes } from './helpers/routes';

const remote = process.env['SMOKE_BASE_URL'];
const routes = remote
  ? (process.env['SMOKE_PATHS']?.split(',') ?? [new URL(remote).pathname])
  : builtRoutes();
if (!routes.length)
  throw new Error(
    'No HTML routes found: build the site before running smoke tests',
  );
for (const path of routes) {
  if (!path.startsWith('/') || path.startsWith('//') || path.includes('://')) {
    throw new Error(
      'SMOKE_PATHS must contain comma-separated paths on the tested origin',
    );
  }
  if (path.startsWith('/__tests__/'))
    throw new Error('Test fixtures leaked into the production build');
  test(`smoke: ${path}`, { tag: '@smoke' }, async ({ page, baseURL }) => {
    const errors: string[] = [];
    const origin = new URL(baseURL ?? '').origin;
    const critical = new Set(['script', 'stylesheet', 'image', 'font']);
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('response', (response) => {
      if (
        new URL(response.url()).origin === origin &&
        critical.has(response.request().resourceType()) &&
        response.status() >= 400
      ) {
        errors.push(`${response.status()} ${response.url()}`);
      }
    });
    page.on('requestfailed', (request) => {
      if (
        new URL(request.url()).origin === origin &&
        critical.has(request.resourceType())
      ) {
        errors.push(`${request.failure()?.errorText} ${request.url()}`);
      }
    });
    const response = await page.goto(path);
    // A static 404 document may itself be served with 200; unknown URLs must be 404.
    expect(path === '/404.html' ? [200, 404] : [200]).toContain(
      response?.status(),
    );
    await expect(page.getByRole('main')).toBeVisible();
    await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();
    expect((await page.title()).trim()).not.toBe('');
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    expect(
      errors,
      'JavaScript or critical same-origin resource failures',
    ).toEqual([]);
  });
}

if (remote) {
  test(
    'hosting returns a real HTTP 404 for an unknown URL',
    { tag: '@smoke' },
    async ({ request }) => {
      const response = await request.get('/__smoke_missing_route_7bf31e__/');
      expect(response.status()).toBe(404);
    },
  );
}
