import { expect, test } from '@playwright/test';
import { createServer } from 'node:http';
import { checkLinks } from './check-links';

// Real HTTP fixtures ensure bad statuses, redirects and fragments fail the audit.
const server = createServer((request, response) => {
  const path = new URL(request.url ?? '/', 'http://localhost').pathname;
  response.setHeader('Content-Type', 'text/html; charset=utf-8');
  if (path === '/valid/') {
    response.end(`
      <base href="/docs/">
      <a href="guide/?a=1&amp;b=2#caf%C3%A9">Relative link</a>
      <a href="https://site.example/docs/guide/#legacy">Production origin</a>
      <a href="/redirect#café">Redirect</a>
      <a href="/valid-fragment-redirect#ignored">Redirect fragment</a>
      <a href="/docs/guide/#top">Top</a>
      <a href="/docs/guide/#:~:text=example">Text fragment</a>
      <a href="/download.pdf#page=2">Download</a>
      <img src="/image.svg" alt="">
      <a href="https://external.invalid/">External</a>
      <a href="/external-redirect">External redirect</a>
      <a href="mailto:hello@example.com">Email</a>
      <a href="tel:+15145550100">Telephone</a>
    `);
  } else if (path === '/docs/guide/') {
    response.end('<h1 id="café">Guide</h1><a name="legacy"></a>');
  } else if (path === '/broken/') {
    response.end(`
      <a href="/missing/">Missing page</a>
      <a href="/docs/guide/#absent">Missing anchor</a>
      <a href="/broken-redirect">Broken redirect</a>
      <a href="/fragment-redirect">Broken redirect fragment</a>
      <a href="/loop">Redirect loop</a>
      <a href="http://[invalid">Invalid URL</a>
      <a href="/docs/guide/#%ZZ">Invalid encoding</a>
      <script src="/missing.js"></script>
    `);
  } else if (path === '/404.html') {
    response.statusCode = 404;
    response.end(
      '<h1 id="main">Not found</h1><a href="#main">Content</a><a href="/docs/guide/">Guide</a>',
    );
  } else if (path === '/download.pdf' || path === '/image.svg') {
    response.setHeader(
      'Content-Type',
      path.endsWith('.pdf') ? 'application/pdf' : 'image/svg+xml',
    );
    response.end('fixture');
  } else {
    const redirects: Record<string, string> = {
      '/redirect': '/docs/guide/',
      '/broken-redirect': '/missing/',
      '/fragment-redirect': '/docs/guide/#absent',
      '/valid-fragment-redirect': '/docs/guide/#caf%C3%A9',
      '/external-redirect': 'https://external.invalid/redirected',
      '/loop': '/loop',
    };
    const location = redirects[path];
    if (location) {
      response.writeHead(302, { Location: location });
      response.end();
    } else {
      response.statusCode = 404;
      response.end('<h1>Missing</h1>');
    }
  }
});

let origin: string;
test.beforeAll(async () => {
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  if (!address || typeof address === 'string')
    throw new Error('Port HTTP de test indisponible.');
  origin = `http://127.0.0.1:${address.port}`;
});

test.afterAll(async () => {
  await new Promise<void>((resolve, reject) =>
    server.close((error) => (error ? reject(error) : resolve())),
  );
});

test('accepts valid local destinations and lists external URLs without requesting them', async ({
  page,
  request,
}) => {
  const report = await checkLinks({
    page,
    request,
    origin,
    routes: ['/valid/', '/404.html'],
    siteURL: 'https://site.example',
  });
  expect(report.problems).toEqual([]);
  expect(report.external).toEqual([
    'https://external.invalid/',
    'https://external.invalid/redirected',
  ]);
  expect(report.checked.every((url) => url.startsWith(origin))).toBe(true);
});

test('reports broken links with their source, including unlinked pages and resources', async ({
  page,
  request,
}) => {
  const report = await checkLinks({
    page,
    request,
    origin,
    routes: ['/docs/guide/', '/broken/'],
  });
  expect(report.problems).toHaveLength(8);
  expect(
    report.problems.every((problem) => problem.source === '/broken/'),
  ).toBe(true);
  expect(report.problems).toEqual(
    expect.arrayContaining([
      expect.objectContaining({
        href: '/missing/',
        reason: expect.stringContaining('HTTP 404'),
      }),
      expect.objectContaining({
        href: '/docs/guide/#absent',
        reason: expect.stringContaining('Ancre #absent absente'),
      }),
      expect.objectContaining({
        href: '/broken-redirect',
        reason: expect.stringContaining('HTTP 404'),
      }),
      expect.objectContaining({
        href: '/loop',
        reason: expect.stringContaining('Boucle'),
      }),
      expect.objectContaining({
        href: '/missing.js',
        reason: expect.stringContaining('HTTP 404'),
      }),
    ]),
  );
});
