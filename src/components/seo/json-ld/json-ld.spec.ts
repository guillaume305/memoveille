import { expect, test } from '@playwright/test';
import type { WebSite } from 'schema-dts';
import { serializeJsonLd, type JsonLdData } from './json-ld';
import { site } from '../../../config/site';

const website = {
  '@type': 'WebSite',
  '@id': 'https://example.test/#website',
  name: 'Un site de test',
  url: 'https://example.test/',
} satisfies WebSite;

function serialize(data: JsonLdData): string {
  const json = serializeJsonLd(data);
  if (!json) throw new Error('Expected structured data');
  return json;
}

test('CMS text cannot close the script element or inject executable HTML', async ({
  page,
}) => {
  const description =
    '</ScRiPt><script>document.documentElement.dataset.injected="yes"</script><img id="injected" src="x"> <!-- <script> & é " \u2028\u2029';
  const data = { ...website, description };
  const json = serialize(data);
  await page.setContent(
    `<!doctype html><html><head><script type="application/ld+json">${json}</script></head><body><h1>Contenu</h1></body></html>`,
  );
  await expect(page.locator('script')).toHaveCount(1);
  await expect(page.locator('#injected')).toHaveCount(0);
  await expect(page.locator('html')).not.toHaveAttribute('data-injected');
  const text = await page
    .locator('script[type="application/ld+json"]')
    .textContent();
  expect(JSON.parse(text ?? '')).toEqual({
    ...data,
    '@context': 'https://schema.org',
  });
});

test('the home page only publishes WebSite data with a configured site URL', async ({
  page,
}) => {
  await page.goto('/');
  const canonical = await page
    .locator('link[rel="canonical"]')
    .evaluateAll((elements) => elements[0]?.getAttribute('href') ?? null);
  const script = page.locator(
    'head script#website-schema[type="application/ld+json"]',
  );
  if (!canonical) {
    await expect(script).toHaveCount(0);
    return;
  }
  await expect(script).toHaveCount(1);
  const text = await script.textContent();
  expect(JSON.parse(text ?? '')).toEqual({
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': new URL('#website', canonical).href,
    url: canonical,
    name: site.name,
    description: site.description,
    inLanguage: site.language,
  });
});

test('the error page does not publish the home page schema', async ({
  page,
}) => {
  await page.goto('/404.html');
  await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(
    0,
  );
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('structured data remains readable in the HTML', async ({ page }) => {
    await page.setContent(
      `<script type="application/ld+json">${serialize(website)}</script>`,
    );
    const text = await page
      .locator('script[type="application/ld+json"]')
      .textContent();
    expect(JSON.parse(text ?? '')).toEqual({
      ...website,
      '@context': 'https://schema.org',
    });
  });
});
