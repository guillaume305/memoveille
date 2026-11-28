import { describe, expect, test } from 'vitest';
import { qualityPlan } from './quality-plan.mjs';

describe('risk-based test selection', () => {
  test('documentation does not start builds or browsers', () => {
    expect(
      Object.values(qualityPlan(['README.md', 'docs/testing.md', 'AGENTS.md'])),
    ).not.toContain(true);
  });
  test('a landing-page section needs site checks, not the component matrix', () => {
    expect(
      qualityPlan(['src/components/sections/home/hero/Hero.astro']),
    ).toMatchObject({
      static: true,
      unit: true,
      site: true,
      links: true,
      browser: false,
      storybook: false,
    });
  });
  test('shared behavior and tokens keep component coverage', () => {
    for (const path of [
      'src/components/ui/tabs/tabs.ts',
      'src/styles/tokens/semantic.css',
      'src/components/seo/json-ld/json-ld.ts',
      'tests/fixtures/Components.astro',
    ]) {
      expect(qualityPlan([path]).browser).toBe(true);
    }
  });
  test('a pure unit test does not start a browser', () => {
    expect(
      qualityPlan(['src/components/seo/metadata/metadata.unit.test.ts']),
    ).toMatchObject({ unit: true, site: false, browser: false, seo: false });
  });
  test('catalog changes select stories without forcing a site build', () => {
    for (const path of [
      '.storybook/preview.ts',
      'src/components/ui/tabs/tabs.stories.ts',
    ]) {
      expect(qualityPlan([path])).toMatchObject({
        storybook: true,
        site: false,
        browser: false,
      });
    }
  });
  test('dependency changes run the integration and security gates', () => {
    expect(qualityPlan(['package-lock.json'])).toMatchObject({
      site: true,
      browser: true,
      storybook: true,
      seo: true,
      security: true,
    });
  });
  test('URL generation and generator changes retain their specific checks', () => {
    expect(qualityPlan(['src/config/seo.ts']).seo).toBe(true);
    expect(qualityPlan(['scripts/create-project.mjs']).generator).toBe(true);
  });
  test('auditor changes select their own site checks, not unrelated components', () => {
    expect(qualityPlan(['tests/links/check-links.spec.ts'])).toMatchObject({
      site: true,
      links: true,
      browser: false,
    });
    expect(qualityPlan(['playwright.performance.config.ts'])).toMatchObject({
      site: true,
      performance: true,
      browser: false,
    });
    expect(qualityPlan(['tests/smoke.spec.ts'])).toMatchObject({
      site: true,
      browser: false,
    });
  });
  test('deleted paths and Windows separators are classified like edited paths', () => {
    expect(qualityPlan(['src\\components\\ui\\tabs\\tabs.ts'])).toEqual(
      qualityPlan(['src/components/ui/tabs/tabs.ts']),
    );
  });
});
