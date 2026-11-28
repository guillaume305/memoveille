import { expect, test } from '@playwright/test';

const url = '/__tests__/motion/';

test('reveals entrances on scroll and keeps hidden links focusable', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto(url);
  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-motion', 'entrances');
  await expect(html).toHaveClass(/lenis/);

  const first = page.getByText('Paragraphe visible dès le chargement.');
  await expect(first).toHaveCSS('opacity', '1');

  const far = page.locator('#far');
  await expect(far).toHaveCSS('opacity', '0');
  await page.keyboard.press('Tab'); // skip link
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'un lien' })).toBeFocused();

  await far.scrollIntoViewIfNeeded();
  await expect(far).toHaveCSS('opacity', '1');

  const drop = page.locator('#drop');
  await drop.scrollIntoViewIfNeeded();
  await expect(drop).toHaveCSS('opacity', '1');
  await expect(drop).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, 0)');
});

test('reduced motion leaves content static and visible', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(url);
  const html = page.locator('html');
  await expect(html).not.toHaveAttribute('data-motion');
  await expect(html).not.toHaveClass(/lenis/);
  await expect(page.locator('#far')).toHaveCSS('opacity', '1');
  await expect(page.locator('#drop')).toHaveCSS('opacity', '1');
  await expect(page.locator('[data-parallax]')).not.toHaveAttribute('style');
});

test('content stays visible without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    reducedMotion: 'no-preference',
  });
  const page = await context.newPage();
  await page.goto(url);
  await expect(page.locator('html')).not.toHaveAttribute('data-motion');
  await expect(page.locator('#far')).toHaveCSS('opacity', '1');
  await context.close();
});

test('switching to reduced motion reverts animations', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto(url);
  await expect(page.locator('html')).toHaveAttribute('data-motion', /.+/);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('html')).not.toHaveAttribute('data-motion');
  await expect(page.locator('#far')).toHaveCSS('opacity', '1');
});
