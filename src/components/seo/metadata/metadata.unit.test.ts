import { expect, test } from 'vitest';
import { getCanonicalUrl, resolveSeoUrl } from './metadata';
import { isNoindexPath } from '../../../config/seo';

const site = new URL('https://example.test');

test('canonical URLs use the public origin and ignore request tracking', () => {
  const request = new URL('http://localhost:4321/about/?utm_source=test#team');
  expect(getCanonicalUrl({ pathname: request.pathname, site })).toBe(
    'https://example.test/about/',
  );
  expect(getCanonicalUrl({ pathname: '/atelier/about/', site })).toBe(
    'https://example.test/atelier/about/',
  );
});

test('canonical overrides keep deliberate query parameters but strip fragments', () => {
  expect(
    getCanonicalUrl({
      pathname: '/duplicate/',
      site,
      canonical: '/original/?page=2#section',
    }),
  ).toBe('https://example.test/original/?page=2');
  const canonical = new URL('https://publisher.test/article/#section');
  expect(getCanonicalUrl({ pathname: '/', site: undefined, canonical })).toBe(
    'https://publisher.test/article/',
  );
  expect(canonical.hash).toBe('#section');
});

test('unconfigured and noindex pages do not invent a canonical URL', () => {
  expect(getCanonicalUrl({ pathname: '/', site: undefined })).toBeUndefined();
  expect(
    getCanonicalUrl({ pathname: '/404.html', site, noindex: true }),
  ).toBeUndefined();
  expect(
    getCanonicalUrl({ pathname: '/', site, canonical: '/', noindex: true }),
  ).toBeUndefined();
});

test('social URLs resolve local images only with a public site origin', () => {
  expect(resolveSeoUrl('/social.jpg', site)?.href).toBe(
    'https://example.test/social.jpg',
  );
  expect(resolveSeoUrl('/social.jpg', undefined)).toBeUndefined();
  expect(resolveSeoUrl('https://cdn.test/social.jpg', undefined)?.href).toBe(
    'https://cdn.test/social.jpg',
  );
  for (const input of [
    'javascript:alert(1)',
    'data:image/png;base64,abc',
    'https://user:password@example.test/',
    '//example.test/social.jpg',
    'social.jpg',
  ]) {
    expect(() => resolveSeoUrl(input, site)).toThrow();
  }
});

test('indexing exclusions match exact paths with optional base and trailing slash', () => {
  for (const path of ['/404', '/404/', '/404.html']) {
    expect(isNoindexPath(path)).toBe(true);
    expect(isNoindexPath(`/atelier${path}`, '/atelier/')).toBe(true);
  }
  expect(isNoindexPath('/')).toBe(false);
  expect(isNoindexPath('/404-guide/')).toBe(false);
  expect(isNoindexPath('/atelier/404', '/app/')).toBe(false);
});
