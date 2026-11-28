import { expect, test } from '@playwright/test';
import process from 'node:process';
import {
  accessibilityProfiles,
  expectAccessible,
} from './helpers/accessibility';

// Add every new page or representative template here as the project grows.
const routes = ['/', '/404.html'];

for (const { name, colorScheme, viewport } of accessibilityProfiles) {
  test.describe(name, { tag: '@a11y' }, () => {
    // Scroll entrances fade from opacity 0, which axe would audit mid-fade.
    // Audit the final, static state; motion.spec.ts covers the animations.
    test.use({ colorScheme, viewport, reducedMotion: 'reduce' });

    for (const route of routes) {
      test(`WCAG 2.2 AA on ${route}`, async ({ page }) => {
        await page.goto(route);
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
        expect(
          await page.evaluate(
            () =>
              document.documentElement.scrollWidth <=
              document.documentElement.clientWidth,
          ),
          `Horizontal overflow on ${route}`,
        ).toBe(true);
        await expectAccessible(
          page,
          route === '/' ? 'home' : route.replace(/\W/g, '-'),
        );
      });
    }
  });
}

for (const route of routes) {
  test(
    `skip link reaches the main content on ${route}`,
    { tag: '@a11y' },
    async ({ page, browserName }) => {
      await page.goto(route);
      // macOS WebKit uses Option+Tab to include links in keyboard navigation.
      await page.keyboard.press(
        browserName === 'webkit' && process.platform === 'darwin'
          ? 'Alt+Tab'
          : 'Tab',
      );
      const skipLink = page.getByRole('link', { name: 'Aller au contenu' });
      await expect(skipLink).toBeFocused();
      await expect(skipLink).toBeInViewport();
      await page.keyboard.press('Enter');
      await expect(page.getByRole('main')).toBeFocused();
    },
  );
}
