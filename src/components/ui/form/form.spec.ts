import { expect, test, type Page } from '@playwright/test';
import process from 'node:process';
import {
  accessibilityProfiles,
  expectAccessible,
} from '../../../../tests/helpers/accessibility';

async function fillRequest(page: Page) {
  const form = page.locator('#form-demo');
  await form.getByRole('textbox', { name: /^Nom/ }).fill('Camille');
  await form
    .getByRole('textbox', { name: /^Courriel/ })
    .fill('camille@example.com');
  await form
    .getByRole('combobox', { name: /^Sujet/ })
    .selectOption('accessibility');
  await form
    .getByRole('textbox', { name: /^Message/ })
    .fill('Un site accessible pour notre équipe.');
  return form;
}

test(
  'labels, hints and errors describe the correct controls',
  { tag: '@a11y' },
  async ({ page }) => {
    await page.goto('/__tests__/forms/');
    const email = page.locator('#demo-email');
    await expect(email).toHaveAccessibleName(
      await page.locator('label[for="demo-email"]').innerText(),
    );
    await expect(email).toHaveAccessibleDescription(
      await page.locator('#demo-email-hint').innerText(),
    );
    await expect(email).not.toHaveAttribute('aria-invalid');
    await expect(email).toHaveAttribute('autocomplete', 'email');
    await expect(email).toHaveAttribute('name', 'email');
    await page.locator('label[for="demo-email"]').click();
    await expect(email).toBeFocused();

    const invalidEmail = page.locator('#error-email');
    await expect(invalidEmail).toHaveAttribute(
      'aria-describedby',
      'error-context error-email-hint error-email-error',
    );
    await expect(invalidEmail).toHaveAccessibleDescription(
      (
        await Promise.all(
          ['error-context', 'error-email-hint', 'error-email-error'].map((id) =>
            page.locator(`#${id}`).innerText(),
          ),
        )
      ).join(' '),
    );
    for (const id of [
      'error-email',
      'error-subject',
      'error-message',
      'error-agreement',
      'error-contact-email',
      'error-contact-phone',
    ]) {
      await expect(page.locator(`#${id}`)).toHaveAttribute(
        'aria-invalid',
        'true',
      );
    }
    const ids = await page
      .locator('[id]')
      .evaluateAll((elements) => elements.map((element) => element.id));
    expect(new Set(ids).size).toBe(ids.length);
  },
);

test(
  'error summary links focus every control including a radio group',
  { tag: '@a11y' },
  async ({ page }) => {
    await page.goto('/__tests__/forms/');
    const summary = page.getByRole('region', {
      name: 'Vérifiez les champs suivants',
    });
    const links = summary.getByRole('link');
    await expect(links.first()).toBeVisible();
    for (const link of await links.all()) {
      const target = await link.getAttribute('href');
      expect(target).toBeTruthy();
      if (!target) throw new Error('An error link needs a target');
      await link.click();
      await expect(page.locator(target)).toBeFocused();
    }
  },
);

test(
  'keyboard navigation and native radio groups remain independent',
  { tag: '@a11y' },
  async ({ page, browserName }) => {
    await page.goto('/__tests__/forms/');
    const next =
      browserName === 'webkit' && process.platform === 'darwin'
        ? 'Alt+Tab'
        : 'Tab';
    await page.locator('#demo-name').focus();
    await page.keyboard.press(next);
    await expect(page.locator('#demo-email')).toBeFocused();
    await expect(page.locator('#demo-email')).toHaveCSS(
      'outline-style',
      'solid',
    );
    await page.keyboard.press(next);
    await expect(page.locator('#demo-subject')).toBeFocused();
    await page.keyboard.press(next);
    await expect(page.locator('#demo-message')).toBeFocused();

    await page.locator('#demo-contact-email').focus();
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('#demo-contact-phone')).toBeFocused();
    await expect(page.locator('#demo-contact-phone')).toBeChecked();
    await expect(page.locator('#demo-contact-email')).not.toBeChecked();
    await page.locator('#error-contact-email').check();
    await expect(page.locator('#demo-contact-phone')).toBeChecked();
    await page.locator('#demo-copy').focus();
    await page.keyboard.press('Space');
    await expect(page.locator('#demo-copy')).toBeChecked();
    await page.locator('label[for="demo-copy"]').click();
    await expect(page.locator('#demo-copy')).not.toBeChecked();
  },
);

test('native validation focuses missing and malformed values; reset restores defaults', async ({
  page,
}) => {
  await page.goto('/__tests__/forms/');
  const validate = page.locator('#demo-validate');
  await validate.click();
  await expect(page.locator('#demo-name')).toBeFocused();
  await page.locator('#demo-name').fill('Camille');
  await page.locator('#demo-email').fill('incorrect');
  await validate.click();
  await expect(page.locator('#demo-email')).toBeFocused();

  await fillRequest(page);
  await page.locator('#demo-contact-phone').check();
  await page.locator('#demo-copy').check();
  await validate.click();
  await expect(page.locator('#form-demo :invalid')).toHaveCount(0);
  await expect(page.locator('#demo-result')).not.toBeEmpty();
  await expect(page).toHaveURL(/\/__tests__\/forms\/$/);
  await page
    .locator('#form-demo')
    .getByRole('button', { name: 'Réinitialiser' })
    .click();
  await expect(page.locator('#demo-name')).toHaveValue('');
  await expect(page.locator('#demo-subject')).toHaveValue('');
  await expect(page.locator('#demo-contact-email')).toBeChecked();
  await expect(page.locator('#demo-copy')).not.toBeChecked();
  await expect(page.locator('#demo-result')).toBeEmpty();
});

test('readonly and disabled semantics preserve native form data', async ({
  page,
}) => {
  await page.goto('/__tests__/forms/');
  const form = await fillRequest(page);
  await page.locator('#demo-copy').check();
  await expect(page.locator('#demo-reference')).not.toBeEditable();
  await expect(page.locator('#demo-reference')).toHaveValue('ATELIER-001');
  for (const id of ['demo-code', 'demo-priority', 'demo-express']) {
    await expect(page.locator(`#${id}`)).toBeDisabled();
  }
  const entries = await form.evaluate((element) => {
    if (!(element instanceof HTMLFormElement))
      throw new Error('Expected a form');
    return [...new FormData(element).entries()].filter(
      ([key]) => key !== 'attachment',
    );
  });
  expect(Object.fromEntries(entries)).toEqual({
    name: 'Camille',
    email: 'camille@example.com',
    subject: 'accessibility',
    message: 'Un site accessible pour notre équipe.',
    contact: 'email',
    copy: 'yes',
    reference: 'ATELIER-001',
  });
});

test.describe('native forms without JavaScript', { tag: '@a11y' }, () => {
  test.use({ javaScriptEnabled: false });
  test('fields, choices, reset and error links remain usable', async ({
    page,
  }) => {
    await page.goto('/__tests__/forms/');
    await fillRequest(page);
    await page.locator('label[for="demo-copy"]').click();
    await expect(page.locator('#demo-copy')).toBeChecked();
    await page.locator('#demo-contact-phone').check();
    await expect(page.locator('#demo-contact-email')).not.toBeChecked();
    await page.locator('a[href="#error-email"]').click();
    await expect(page.locator('#error-email')).toBeFocused();
    await expect(page.locator('#demo-validate')).toBeHidden();
    // The standalone error examples have no form owner and cannot submit.
    await expect(page.locator('form #error-email')).toHaveCount(0);
    await expect(page.locator('#error-email')).not.toHaveAttribute('form');
    await page
      .locator('#form-demo')
      .getByRole('button', { name: 'Réinitialiser' })
      .click();
    await expect(page.locator('#demo-email')).toHaveValue('');
    await expect(page.locator('#demo-contact-email')).toBeChecked();
    // axe needs script execution; the same rendered states are audited above.
    await expect(page.locator('#demo-email')).toHaveAccessibleDescription(
      await page.locator('#demo-email-hint').innerText(),
    );
    await expect(page.locator('#error-email')).toHaveAttribute(
      'aria-invalid',
      'true',
    );
  });
});

for (const { name, colorScheme, viewport } of accessibilityProfiles) {
  test(
    `filled forms, focus and error states / ${name}`,
    { tag: '@a11y' },
    async ({ page }) => {
      await page.emulateMedia({ colorScheme });
      await page.setViewportSize(viewport);
      await page.goto('/__tests__/forms/');
      await fillRequest(page);
      await page.locator('#demo-copy').check();
      await page.locator('#demo-contact-phone').check();
      await page.locator('#demo-validate').click();
      await expect(page.locator('#demo-result')).not.toBeEmpty();
      await page.locator('#error-email').focus();
      await expect(page.locator('#error-email')).toBeInViewport();
      expect(
        await page.evaluate(
          () =>
            document.documentElement.scrollWidth <=
            document.documentElement.clientWidth,
        ),
      ).toBe(true);
      await expectAccessible(page, 'forms-filled');
    },
  );
}
