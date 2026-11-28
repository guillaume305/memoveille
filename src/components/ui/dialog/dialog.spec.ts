import { expect, test } from '@playwright/test';
import {
  accessibilityProfiles,
  expectAccessible,
} from '../../../../tests/helpers/accessibility';

test(
  'modal traps focus, closes on Escape and restores its trigger',
  { tag: '@a11y' },
  async ({ page }) => {
    await page.goto('/__tests__/components/');
    const trigger = page.getByRole('link', { name: /Ouvrir la démonstration/ });
    await expect(trigger).toHaveAttribute('aria-haspopup', 'dialog');
    await trigger.click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    const close = page.getByRole('button', { name: 'Fermer la fenêtre' });
    await expect(close).toBeFocused();
    // Native dialogs allow focus to visit browser chrome, but never background content.
    for (let step = 0; step < 4; step++) {
      await page.keyboard.press('Tab');
      expect(
        await dialog.evaluate(
          (element) =>
            document.activeElement === document.body ||
            element.contains(document.activeElement),
        ),
      ).toBe(true);
    }
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
    await trigger.click();
    await close.click();
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
  },
);

for (const { name, colorScheme, viewport } of accessibilityProfiles) {
  test(
    `WCAG 2.2 AA with an open dialog / ${name}`,
    { tag: '@a11y' },
    async ({ page }) => {
      await page.emulateMedia({ colorScheme });
      await page.setViewportSize(viewport);
      await page.goto('/__tests__/components/');
      await page.getByRole('link', { name: /Ouvrir la démonstration/ }).click();
      await expect(page.getByRole('dialog')).toBeVisible();
      await expectAccessible(page, 'open-dialog');
    },
  );
}
