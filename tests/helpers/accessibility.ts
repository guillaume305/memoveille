import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { writeFile } from 'node:fs/promises';
import process from 'node:process';

// Include earlier A/AA levels: wcag22aa alone only selects additions in 2.2.
const wcagTags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

const allProfiles = [
  {
    name: 'desktop / light',
    colorScheme: 'light',
    viewport: { width: 1280, height: 800 },
  },
  {
    name: 'desktop / dark',
    colorScheme: 'dark',
    viewport: { width: 1280, height: 800 },
  },
  {
    name: 'mobile / light',
    colorScheme: 'light',
    viewport: { width: 320, height: 800 },
  },
  {
    name: 'mobile / dark',
    colorScheme: 'dark',
    viewport: { width: 320, height: 800 },
  },
] as const;

// Pairwise coverage in routine work; all combinations are release-only.
export const accessibilityProfiles =
  process.env['PLAYWRIGHT_FULL'] === '1'
    ? allProfiles
    : [allProfiles[0], allProfiles[3]];

export async function expectAccessible(page: Page, state: string) {
  // Native keyboard/focus contracts still run in all three engines.
  test.skip(
    test.info().project.name !== 'chromium',
    'axe audits run in Chromium only',
  );
  await test.step(`WCAG 2.2 AA: ${state}`, async () => {
    const result = await new AxeBuilder({ page }).withTags(wcagTags).analyze();

    // Preserve inconclusive checks for manual review as well as confirmed failures.
    if (result.violations.length || result.incomplete.length) {
      const reportPath = test.info().outputPath(`axe-${state}.json`);
      await writeFile(reportPath, JSON.stringify(result, null, 2));
      await test.info().attach(`axe-${state}`, {
        path: reportPath,
        contentType: 'application/json',
      });
    }

    expect(result.violations, `Violations WCAG 2.2 AA — ${state}`).toEqual([]);
  });
}
