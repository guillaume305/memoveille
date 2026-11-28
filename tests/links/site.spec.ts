import { expect, test } from '@playwright/test';
import { readdir } from 'node:fs/promises';
import { join, relative } from 'node:path';
import process from 'node:process';
import { attachReport } from '../helpers/report';
import { checkLinks } from './check-links';

test('built pages have valid internal links, anchors and resources', async ({
  page,
  request,
  baseURL,
}, testInfo) => {
  test.setTimeout(120_000);
  if (!baseURL)
    throw new Error('Une baseURL est nécessaire pour contrôler les liens.');
  const files = await readdir('dist', { recursive: true, withFileTypes: true });
  const routes = files
    .filter((file) => file.isFile() && file.name.endsWith('.html'))
    .map((file) => {
      const path = relative('dist', join(file.parentPath, file.name));
      return `/${path.split(/[\\/]/).map(encodeURIComponent).join('/')}`.replace(
        /(^|\/)index\.html$/,
        '$1',
      );
    })
    .sort();
  expect(
    routes,
    'Le build doit contenir au moins une page HTML.',
  ).not.toHaveLength(0);
  const report = await checkLinks({
    page,
    request,
    origin: baseURL,
    routes,
    siteURL: process.env['SITE_URL'],
  });
  await attachReport(
    testInfo,
    'links.json',
    JSON.stringify(report, null, 2),
    'application/json',
  );
  expect(report.problems, JSON.stringify(report.problems, null, 2)).toEqual([]);
});
