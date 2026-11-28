import { expect, test, type BrowserContext } from '@playwright/test';
import {
  accessibilityProfiles,
  expectAccessible,
} from '../../../../tests/helpers/accessibility';

const consentTitle = 'Vos préférences de cookies';
const preferencesTitle = 'Gérer les cookies';

async function categories(context: BrowserContext): Promise<string[]> {
  const cookie = (await context.cookies()).find(
    ({ name }) => name === 'cc_cookie',
  );
  if (!cookie) throw new Error('Consent cookie was not saved');
  const value: unknown = JSON.parse(decodeURIComponent(cookie.value));
  if (
    typeof value !== 'object' ||
    value === null ||
    !('categories' in value) ||
    !Array.isArray(value.categories)
  )
    throw new Error('Consent cookie has no categories array');
  const categories: unknown[] = value.categories;
  if (!categories.every((category) => typeof category === 'string')) {
    throw new Error('Consent categories must be strings');
  }
  return categories;
}

test.beforeEach(async ({ page }) => {
  // CookieConsent intentionally skips webdriver/bots. Exercise the real visitor path.
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'webdriver', { get: () => false });
  });
});

test('shows by default with optional consent off and necessary consent locked', async ({
  page,
  context,
}) => {
  await page.goto('/');
  const banner = page.getByRole('dialog', { name: consentTitle });
  await expect(banner).toBeVisible();
  expect(
    (await context.cookies()).find(({ name }) => name === 'cc_cookie'),
  ).toBeUndefined();
  await banner.getByRole('button', { name: 'Personnaliser' }).click();
  const preferences = page.getByRole('dialog', { name: preferencesTitle });
  await expect(
    preferences.getByRole('checkbox', { name: 'Mesure d’audience' }),
  ).not.toBeChecked();
  await expect(
    preferences.getByRole('checkbox', { name: 'Publicité', exact: true }),
  ).not.toBeChecked();
  const necessary = preferences.getByRole('checkbox', {
    name: 'Cookies nécessaires',
  });
  await expect(necessary).toBeChecked();
  await expect(necessary).toBeDisabled();
  await preferences
    .getByRole('button', { name: 'Enregistrer mes choix' })
    .click();
  expect(await categories(context)).toEqual(['necessary']);
});

test('refusal persists on reload and on another page with preferences still available', async ({
  page,
  context,
}) => {
  await page.goto('/');
  await page
    .getByRole('dialog', { name: consentTitle })
    .getByRole('button', { name: 'Tout refuser' })
    .click();
  expect(await categories(context)).toEqual(['necessary']);
  await page.reload();
  await expect(
    page.getByRole('button', { name: preferencesTitle, exact: true }),
  ).toBeVisible();
  await expect(page.getByRole('dialog', { name: consentTitle })).toBeHidden();
  await page.goto('/404.html');
  await page
    .getByRole('button', { name: preferencesTitle, exact: true })
    .click();
  await expect(
    page.getByRole('dialog', { name: preferencesTitle }),
  ).toBeVisible();
});

test('acceptance can be revoked using the persistent preferences button', async ({
  page,
  context,
}) => {
  await page.goto('/');
  await page
    .getByRole('dialog', { name: consentTitle })
    .getByRole('button', { name: 'Tout accepter' })
    .click();
  expect(await categories(context)).toEqual([
    'necessary',
    'analytics',
    'marketing',
  ]);
  const opener = page.getByRole('button', {
    name: preferencesTitle,
    exact: true,
  });
  await opener.click();
  const preferences = page.getByRole('dialog', { name: preferencesTitle });
  await expect(
    preferences.getByRole('checkbox', { name: 'Mesure d’audience' }),
  ).toBeChecked();
  await preferences.getByRole('button', { name: 'Tout refuser' }).click();
  await expect(preferences).toBeHidden();
  expect(await categories(context)).toEqual(['necessary']);
  await expect(opener).toBeFocused();
});

test('managed scripts wait for consent and run their cleanup on withdrawal', async ({
  page,
}) => {
  // Inject a local test probe into the HTML, without shipping any tracking service.
  let requests = 0;
  await page.route('**/consent-probe.js', async (route) => {
    requests++;
    await route.fulfill({
      contentType: 'text/javascript',
      body: "document.documentElement.dataset.analyticsProbe = 'enabled';",
    });
  });
  await page.route('/', async (route) => {
    const response = await route.fetch();
    const body = (await response.text()).replace(
      '</head>',
      `<script type="text/plain" data-category="analytics" data-src="/consent-probe.js"></script><script type="text/plain" data-category="!analytics">document.documentElement.dataset.analyticsProbe = 'disabled';</script></head>`,
    );
    await route.fulfill({ response, body });
  });
  await page.goto('/');
  const banner = page.getByRole('dialog', { name: consentTitle });
  await expect(banner).toBeVisible();
  expect(requests).toBe(0);
  await expect(page.locator('html')).not.toHaveAttribute(
    'data-analytics-probe',
  );
  await banner.getByRole('button', { name: 'Tout accepter' }).click();
  await expect(page.locator('html')).toHaveAttribute(
    'data-analytics-probe',
    'enabled',
  );
  expect(requests).toBe(1);
  await page
    .getByRole('button', { name: preferencesTitle, exact: true })
    .click();
  await page
    .getByRole('dialog', { name: preferencesTitle })
    .getByRole('button', { name: 'Tout refuser' })
    .click();
  await expect(page.locator('html')).toHaveAttribute(
    'data-analytics-probe',
    'disabled',
  );
  await page.reload();
  await expect(
    page.getByRole('button', { name: preferencesTitle, exact: true }),
  ).toBeVisible();
  expect(requests).toBe(1);
  await expect(page.locator('html')).not.toHaveAttribute(
    'data-analytics-probe',
    'enabled',
  );
});

for (const { name, colorScheme, viewport } of accessibilityProfiles) {
  test(
    `WCAG 2.2 AA in cookie dialogs / ${name}`,
    { tag: '@a11y' },
    async ({ page }) => {
      await page.emulateMedia({ colorScheme });
      await page.setViewportSize(viewport);
      await page.goto('/');
      const banner = page.getByRole('dialog', { name: consentTitle });
      await expect(banner).toBeVisible();
      // Audit final colors, after the dialog's opacity transition completes.
      await expect(banner).toHaveCSS('opacity', '1');
      await expectAccessible(page, 'cookie-banner');
      await banner.getByRole('button', { name: 'Personnaliser' }).click();
      const preferences = page.getByRole('dialog', { name: preferencesTitle });
      await expect(preferences).toBeVisible();
      await expect(preferences).toHaveCSS('opacity', '1');
      await expectAccessible(page, 'cookie-preferences');
      await page.keyboard.press('Escape');
      await expect(preferences).toBeHidden();
    },
  );
}

test('cookie dialogs fit a narrow mobile viewport', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto('/');
  const banner = page.getByRole('dialog', { name: consentTitle });
  await expect(banner).toBeVisible();
  await expect(
    banner.getByRole('button', { name: 'Tout refuser' }),
  ).toBeInViewport();
  await banner.getByRole('button', { name: 'Personnaliser' }).click();
  await expect(
    page.getByRole('dialog', { name: preferencesTitle }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth <=
        document.documentElement.clientWidth,
    ),
  ).toBe(true);
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('does not expose a nonfunctional preferences button or enable managed scripts', async ({
    page,
    context,
  }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(
      page.getByRole('button', { name: preferencesTitle }),
    ).toBeHidden();
    expect(
      (await context.cookies()).find(({ name }) => name === 'cc_cookie'),
    ).toBeUndefined();
  });
});
