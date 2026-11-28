import { expect, test } from '@playwright/test';
import {
  accessibilityProfiles,
  expectAccessible,
} from '../../../../tests/helpers/accessibility';

test(
  'native accordion remains keyboard operable',
  { tag: '@a11y' },
  async ({ page }) => {
    await page.goto('/__tests__/components/');
    const trigger = page.locator('summary', {
      hasText: 'Et sans JavaScript ?',
    });
    await trigger.focus();
    await page.keyboard.press('Enter');
    await expect(trigger.locator('..')).toHaveAttribute('open');
  },
);

for (const { name, colorScheme, viewport } of accessibilityProfiles) {
  test(
    `WCAG 2.2 AA in each expanded accordion item / ${name}`,
    { tag: '@a11y' },
    async ({ page }) => {
      await page.emulateMedia({ colorScheme });
      await page.setViewportSize(viewport);
      await page.goto('/__tests__/components/');
      const triggers = await page.locator('summary').all();
      expect(triggers.length).toBeGreaterThan(0);
      for (const [index, trigger] of triggers.entries()) {
        const item = trigger.locator('..');
        if ((await item.getAttribute('open')) === null) await trigger.click();
        await expect(item).toHaveAttribute('open');
        await expectAccessible(page, `accordion-${index + 1}`);
      }
    },
  );
}
