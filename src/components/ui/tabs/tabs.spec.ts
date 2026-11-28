import { expect, test } from '@playwright/test';
import {
  accessibilityProfiles,
  expectAccessible,
} from '../../../../tests/helpers/accessibility';

test(
  'tabs support manual keyboard activation and linked panels',
  { tag: '@a11y' },
  async ({ page }) => {
    await page.goto('/__tests__/components/');
    const preview = page.getByRole('tab', { name: 'Aperçu' });
    const code = page.getByRole('tab', { name: 'Code Astro' });
    await expect(preview).toHaveAttribute('aria-selected', 'true');
    await preview.focus();
    await page.keyboard.press('ArrowRight');
    await expect(code).toBeFocused();
    await expect(preview).toHaveAttribute('aria-selected', 'true');
    await page.keyboard.press('Space');
    await expect(code).toHaveAttribute('aria-selected', 'true');
    await expect(page.locator('#code-panel')).toBeVisible();
    await expect(page.locator('#preview-panel')).toBeHidden();
    await page.keyboard.press('Home');
    await expect(preview).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('#preview-panel')).toBeVisible();
    await page.goto('/__tests__/components/#code-panel');
    await expect(code).toHaveAttribute('aria-selected', 'true');
  },
);

for (const { name, colorScheme, viewport } of accessibilityProfiles) {
  test(
    `WCAG 2.2 AA in each tab panel / ${name}`,
    { tag: '@a11y' },
    async ({ page }) => {
      await page.emulateMedia({ colorScheme });
      await page.setViewportSize(viewport);
      await page.goto('/__tests__/components/');
      await expect(page.locator('ui-tabs')).toHaveAttribute('data-enhanced');
      for (const tab of await page.getByRole('tab').all()) {
        await tab.click();
        await expect(tab).toHaveAttribute('aria-selected', 'true');
        await expect(page.getByRole('tabpanel')).toBeVisible();
        await expectAccessible(page, `tab-${await tab.getAttribute('id')}`);
      }
    },
  );
}

test('reconnecting custom elements does not duplicate event listeners', async ({
  page,
}) => {
  await page.goto('/__tests__/components/');
  await expect(page.locator('ui-tabs')).toHaveAttribute('data-enhanced');
  await page.evaluate(() => {
    const tabs = document.querySelector('ui-tabs')!;
    const parent = tabs.parentElement!;
    for (let i = 0; i < 3; i++) {
      tabs.remove();
      parent.append(tabs);
    }
    let changes = 0;
    tabs.addEventListener('ui:tab-change', () => {
      tabs.setAttribute('data-event-count', String(++changes));
    });
  });
  await page.getByRole('tab', { name: 'Code Astro' }).click();
  await expect(page.locator('ui-tabs')).toHaveAttribute(
    'data-event-count',
    '1',
  );
});
