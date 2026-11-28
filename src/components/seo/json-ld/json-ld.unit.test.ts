import { expect, test } from 'vitest';
import type { WebPage, WebSite } from 'schema-dts';
import { serializeJsonLd, type JsonLdData } from './json-ld';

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

test('adds the Schema.org context without changing the entity', () => {
  const data = structuredClone(website);
  expect(JSON.parse(serialize(data))).toEqual({
    ...website,
    '@context': 'https://schema.org',
  });
  expect(data).toEqual(website);
});

test('links multiple entities in one graph and omits an empty graph', () => {
  const page = {
    '@type': 'WebPage',
    '@id': 'https://example.test/about/#page',
    name: 'À propos',
    url: 'https://example.test/about/',
    isPartOf: { '@id': website['@id'] },
  } satisfies WebPage;
  const data = [website, page] as const;
  expect(JSON.parse(serialize(data))).toEqual({
    '@context': 'https://schema.org',
    '@graph': data,
  });
  expect(serializeJsonLd([])).toBeUndefined();
});

test('escapes hostile text without changing the JSON data', () => {
  const description =
    '</ScRiPt><script>document.documentElement.dataset.injected="yes"</script><img id="injected" src="x"> <!-- <script> & é " \u2028\u2029';
  const data = { ...website, description };
  const json = serialize(data);
  expect(JSON.parse(json)).toEqual({
    ...data,
    '@context': 'https://schema.org',
  });
  expect(json).not.toMatch(/[<>&\u2028\u2029]/u);
});
