import { expect, test, type Page } from '@playwright/test';

const consentTitle = 'Vos préférences de cookies';
const preferencesTitle = 'Gérer les cookies';
const denied = {
  analytics_storage: 'denied',
  ad_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied',
};

async function setup(page: Page, containerId = 'GTM-TEST123') {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'webdriver', { get: () => false });
  });
  let requests = 0;
  // Exercise the shipped inline bootstrap with a fake public ID. Never call Google.
  await page.route('https://www.googletagmanager.com/**', async (route) => {
    requests++;
    expect(new URL(route.request().url()).searchParams.get('id')).toBe(
      containerId,
    );
    await route.fulfill({
      contentType: 'text/javascript',
      body: `window.gtmQueueAtLoad = window.dataLayer.map(entry => entry.length ? Array.from(entry) : entry);`,
    });
  });
  await page.route('/**', async (route) => {
    if (route.request().resourceType() !== 'document') return route.continue();
    const response = await route.fetch();
    const html = await response.text();
    expect(html).toContain('data-gtm-id');
    await route.fulfill({
      response,
      body: html.replace(
        /data-gtm-id(?:="[^"]*")?/,
        `data-gtm-id="${containerId}"`,
      ),
    });
  });
  return () => requests;
}

async function commands(page: Page) {
  return page.evaluate(() =>
    window.dataLayer?.map((entry) => {
      if (typeof entry === 'object' && entry && 'length' in entry) {
        return Array.from(entry as ArrayLike<unknown>);
      }
      return entry;
    }),
  );
}

async function preferences(page: Page) {
  await page
    .getByRole('button', { name: preferencesTitle, exact: true })
    .click();
  return page.getByRole('dialog', { name: preferencesTitle });
}

test('an empty ID keeps GTM disabled even after accepting everything', async ({
  page,
}) => {
  const requests = await setup(page, '');
  await page.goto('/');
  await page
    .getByRole('dialog', { name: consentTitle })
    .getByRole('button', { name: 'Tout accepter' })
    .click();
  expect(await commands(page)).toBeUndefined();
  expect(requests()).toBe(0);
  await expect(page.locator('#gtm-container')).toHaveCount(0);
});

test('denies by default and makes no GTM request before consent or after a saved refusal', async ({
  page,
}) => {
  const requests = await setup(page);
  await page.goto('/');
  const banner = page.getByRole('dialog', { name: consentTitle });
  await expect(banner).toBeVisible();
  expect(await commands(page)).toEqual([
    [
      'consent',
      'default',
      {
        ...denied,
        functionality_storage: 'denied',
        personalization_storage: 'denied',
        security_storage: 'granted',
      },
    ],
    ['set', 'ads_data_redaction', true],
    ['set', 'url_passthrough', false],
  ]);
  expect(requests()).toBe(0);
  await banner.getByRole('button', { name: 'Tout refuser' }).click();
  expect((await commands(page))?.at(-1)).toEqual(['consent', 'update', denied]);
  await page.reload();
  await expect(
    page.getByRole('button', { name: preferencesTitle, exact: true }),
  ).toBeVisible();
  expect((await commands(page))?.at(-1)).toEqual(['consent', 'update', denied]);
  expect(requests()).toBe(0);
  await expect(page.locator('#gtm-container')).toHaveCount(0);
});

for (const choice of ['analytics', 'marketing', 'both'] as const) {
  test(`${choice} consent is queued before GTM and restored on another page`, async ({
    page,
  }) => {
    const requests = await setup(page);
    await page.goto('/');
    await page
      .getByRole('dialog', { name: consentTitle })
      .getByRole('button', { name: 'Personnaliser' })
      .click();
    const dialog = page.getByRole('dialog', { name: preferencesTitle });
    if (choice !== 'marketing')
      await dialog
        .getByRole('checkbox', { name: 'Mesure d’audience', exact: true })
        .check();
    if (choice !== 'analytics')
      await dialog
        .getByRole('checkbox', { name: 'Publicité', exact: true })
        .check();
    await dialog.getByRole('button', { name: 'Enregistrer mes choix' }).click();
    const consent = {
      analytics_storage: choice !== 'marketing' ? 'granted' : 'denied',
      ad_storage: choice !== 'analytics' ? 'granted' : 'denied',
      ad_user_data: choice !== 'analytics' ? 'granted' : 'denied',
      ad_personalization: choice !== 'analytics' ? 'granted' : 'denied',
    };
    const assertLoaded = async () => {
      await expect
        .poll(() =>
          page.evaluate((): unknown => Reflect.get(window, 'gtmQueueAtLoad')),
        )
        .toEqual([
          ['consent', 'default', expect.objectContaining(denied)],
          ['set', 'ads_data_redaction', true],
          ['set', 'url_passthrough', false],
          ['consent', 'update', consent],
          { 'gtm.start': expect.any(Number), event: 'gtm.js' },
        ]);
      await expect(page.locator('#gtm-container')).toHaveCount(1);
    };
    await assertLoaded();
    expect(requests()).toBe(1);
    // Reconnecting the control must not start a second container.
    await page.locator('ui-cookie-consent').evaluate((element) => {
      element.remove();
      document.body.append(element);
    });
    await expect(
      page.getByRole('button', { name: preferencesTitle, exact: true }),
    ).toBeVisible();
    expect(requests()).toBe(1);
    await page.goto('/404.html');
    await assertLoaded();
    expect(requests()).toBe(2);
  });
}

test('withdrawal clears Google cookies and unloads GTM; consent can be granted again', async ({
  page,
  context,
}) => {
  const requests = await setup(page);
  await page.goto('/');
  await page
    .getByRole('dialog', { name: consentTitle })
    .getByRole('button', { name: 'Tout accepter' })
    .click();
  await expect.poll(requests).toBe(1);
  await context.addCookies(
    ['_ga', '_ga_TEST', '_gid', '_gat_TEST', '_gcl_aw'].map((name) => ({
      name,
      value: 'test',
      url: page.url(),
    })),
  );
  const dialog = await preferences(page);
  await Promise.all([
    page.waitForEvent('load'),
    dialog.getByRole('button', { name: 'Tout refuser' }).click(),
  ]);
  await expect(
    page.getByRole('button', { name: preferencesTitle, exact: true }),
  ).toBeVisible();
  await expect(page.locator('#gtm-container')).toHaveCount(0);
  expect(requests()).toBe(1);
  expect((await commands(page))?.at(-1)).toEqual(['consent', 'update', denied]);
  expect((await context.cookies()).map(({ name }) => name)).toEqual([
    'cc_cookie',
  ]);
  await (
    await preferences(page)
  )
    .getByRole('button', { name: 'Tout accepter' })
    .click();
  await expect.poll(requests).toBe(2);
});

test('changing an individual purpose restarts GTM with only the new consent', async ({
  page,
}) => {
  const requests = await setup(page);
  await page.goto('/');
  await page
    .getByRole('dialog', { name: consentTitle })
    .getByRole('button', { name: 'Tout accepter' })
    .click();
  await expect.poll(requests).toBe(1);
  const dialog = await preferences(page);
  await dialog
    .getByRole('checkbox', { name: 'Publicité', exact: true })
    .uncheck();
  await Promise.all([
    page.waitForEvent('load'),
    dialog.getByRole('button', { name: 'Enregistrer mes choix' }).click(),
  ]);
  await expect.poll(requests).toBe(2);
  expect(await commands(page)).toContainEqual([
    'consent',
    'update',
    { ...denied, analytics_storage: 'granted' },
  ]);
});

test('a consent from an older revision cannot restart GTM', async ({
  page,
  context,
}) => {
  const requests = await setup(page);
  await page.goto('/');
  await page
    .getByRole('dialog', { name: consentTitle })
    .getByRole('button', { name: 'Tout accepter' })
    .click();
  await expect.poll(requests).toBe(1);
  const cookie = (await context.cookies()).find(
    ({ name }) => name === 'cc_cookie',
  );
  if (!cookie) throw new Error('Consent cookie was not saved');
  const value: unknown = JSON.parse(decodeURIComponent(cookie.value));
  if (
    typeof value !== 'object' ||
    value === null ||
    !('revision' in value) ||
    typeof value.revision !== 'number'
  )
    throw new Error('Consent cookie has no numeric revision');
  value.revision -= 1;
  await context.addCookies([
    { ...cookie, value: encodeURIComponent(JSON.stringify(value)) },
  ]);
  await page.reload();
  await expect(page.getByRole('dialog', { name: consentTitle })).toBeVisible();
  await expect(page.locator('#gtm-container')).toHaveCount(0);
  expect(requests()).toBe(1);
  expect(await commands(page)).not.toContainEqual([
    'consent',
    'update',
    expect.anything(),
  ]);
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('never bypasses consent with a noscript iframe', async ({ page }) => {
    const requests = await setup(page);
    await page.goto('/');
    await expect(page.locator('main')).toBeVisible();
    await expect(
      page.locator('iframe[src*="googletagmanager.com"]'),
    ).toHaveCount(0);
    expect(requests()).toBe(0);
  });
});
