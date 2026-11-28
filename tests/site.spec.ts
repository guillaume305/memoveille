import { expect, test } from '@playwright/test';

test(
  'component fixture does not overflow horizontally on mobile',
  { tag: '@a11y' },
  async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto('/__tests__/components/');
    expect(
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth <=
          document.documentElement.clientWidth,
      ),
    ).toBe(true);
    await page.getByRole('tab', { name: 'Code Astro' }).click();
    expect(
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth <=
          document.documentElement.clientWidth,
      ),
    ).toBe(true);
  },
);

test.describe('without JavaScript', { tag: '@a11y' }, () => {
  test.use({ javaScriptEnabled: false });
  test('component fallbacks remain readable and native disclosure works', async ({
    page,
  }) => {
    await page.goto('/__tests__/components/');
    await expect(page.locator('#preview-panel')).toBeVisible();
    await expect(page.locator('#code-panel')).toBeVisible();
    await expect(page.locator('#starter-dialog')).toBeVisible();
    await expect(page.getByRole('combobox', { name: 'Thème' })).toBeHidden();
    const disclosure = page.locator('details').first();
    const wasOpen = (await disclosure.getAttribute('open')) !== null;
    await disclosure.locator('summary').click();
    // Inspect native markup: JS properties are unavailable in Firefox's no-JS context.
    if (wasOpen) await expect(disclosure).not.toHaveAttribute('open');
    else await expect(disclosure).toHaveAttribute('open');
  });
});
