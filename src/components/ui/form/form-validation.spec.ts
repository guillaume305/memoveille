import { expect, test } from '@playwright/test';
import {
  accessibilityProfiles,
  expectAccessible,
} from '../../../../tests/helpers/accessibility';

test(
  'messages follow native validity and preserve descriptions through reset',
  { tag: '@a11y' },
  async ({ page }) => {
    await page.goto('/__tests__/forms/');
    const form = page.locator('#validation-demo');
    const email = form.locator('[name="email"]');
    const missing = form.locator('#validation-demo-email-missing');
    const malformed = form.locator('#validation-demo-email-type');
    const hint = await form.locator('#validation-demo-email-hint').innerText();
    await expect(email).toHaveAccessibleName(
      await form.locator('label[for="validation-demo-email"]').innerText(),
    );
    await expect(email).toHaveAccessibleDescription(hint);
    await expect(form.locator('[data-form-message]:visible')).toHaveCount(0);
    // Merely typing in an untouched field does not show an error.
    await email.fill('camille@');
    await expect(malformed).toBeHidden();
    await email.fill('');
    await form.getByRole('button', { name: 'Vérifier les champs' }).click();
    await expect(email).toBeFocused();
    await expect(email).toHaveAttribute('aria-invalid', 'true');
    await expect(missing).toBeVisible();
    await expect(malformed).toBeHidden();
    await expect(email).toHaveAccessibleDescription(
      `${hint} ${await missing.innerText()}`,
    );

    await email.fill('camille@');
    await expect(missing).toBeHidden();
    await expect(malformed).toBeVisible();
    await expect(email).toHaveAttribute(
      'aria-describedby',
      'validation-demo-email-hint validation-demo-email-type',
    );
    await expect(email.locator('..').locator('[aria-live]')).toContainText(
      await malformed.innerText(),
    );
    await email.fill('camille@example.com');
    await expect(malformed).toBeHidden();
    await expect(email).not.toHaveAttribute('aria-invalid');
    await expect(email).toHaveAttribute(
      'aria-describedby',
      'validation-demo-email-hint',
    );
    await expect(email.locator('..')).toHaveAttribute('data-valid');
    await form.getByRole('button', { name: 'Réinitialiser' }).click();
    await expect(email).toHaveValue('');
    await expect(email.locator('..')).not.toHaveAttribute('data-valid');
    await expect(form.locator('[data-form-message]:visible')).toHaveCount(0);
    await expect(form.locator('[aria-invalid]')).toHaveCount(0);
  },
);

test('pattern, length, select and checkbox constraints update independently', async ({
  page,
}) => {
  await page.goto('/__tests__/forms/');
  const form = page.locator('#validation-demo');
  await form.locator('[name="code"]').fill('ab');
  await form.locator('[name="message"]').pressSequentially('Court');
  await expect(form.locator('#validation-demo-code-pattern')).toBeHidden();
  await expect(form.locator('#validation-demo-email-missing')).toBeHidden();
  await form.getByRole('button', { name: 'Vérifier les champs' }).click();
  await expect(form.locator('#validation-demo-code-pattern')).toBeVisible();
  await form.locator('[name="code"]').fill('ABC');
  await expect(form.locator('#validation-demo-code-pattern')).toBeHidden();
  await expect(form.locator('#validation-demo-message-short')).toBeVisible();
  await form
    .locator('[name="message"]')
    .fill('Une demande suffisamment détaillée.');
  await expect(form.locator('#validation-demo-message-short')).toBeHidden();
  await expect(form.locator('#validation-demo-subject-missing')).toBeVisible();
  await form.locator('[name="subject"]').selectOption('accessibility');
  await expect(form.locator('#validation-demo-subject-missing')).toBeHidden();
  await form.getByRole('checkbox').check();
  await expect(form.locator('#validation-demo-agreement-missing')).toBeHidden();
  await expect(page.locator('#demo-email')).not.toHaveAttribute('aria-invalid');
});

test('custom validity and uncovered constraints retain native submission blocking', async ({
  page,
}) => {
  await page.goto('/__tests__/forms/');
  const email = page.locator('#validation-demo-email');
  await email.fill('camille@example.com');
  const valid = await email.evaluate((element) => {
    if (!(element instanceof HTMLInputElement))
      throw new Error('Expected an input');
    element.setCustomValidity('Adresse indisponible');
    return element.reportValidity();
  });
  expect(valid).toBe(false);
  await expect(page.locator('#validation-demo-email-custom')).toBeVisible();
  await email.evaluate((element) => {
    if (!(element instanceof HTMLInputElement))
      throw new Error('Expected an input');
    element.setCustomValidity('');
    element.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await expect(page.locator('#validation-demo-email-custom')).toBeHidden();
  // No Message matches this new pattern: leave the native invalid event uncanceled.
  const result = await email.evaluate((element) => {
    if (!(element instanceof HTMLInputElement))
      throw new Error('Expected an input');
    element.pattern = '.+@example\\.org';
    let canceled = false;
    element.addEventListener(
      'invalid',
      (event) => {
        canceled = event.defaultPrevented;
      },
      { once: true },
    );
    return {
      valid: element.reportValidity(),
      get canceled() {
        return canceled;
      },
    };
  });
  expect(result).toEqual({ valid: false, canceled: false });
  await expect(email).toHaveAttribute('aria-invalid', 'true');
});

test('valid submission keeps the submitter and native FormData', async ({
  page,
}) => {
  await page.goto('/__tests__/forms/');
  // Put existing primitives in a plain form with no demonstration submit handler.
  await page.evaluate(() => {
    const field = document
      .querySelector('#validation-demo-email')
      ?.closest('ui-form-field');
    if (!field) throw new Error('Missing email field');
    const form = document.createElement('form');
    form.id = 'submission-test';
    const submit = document.createElement('button');
    submit.type = 'submit';
    submit.name = 'intent';
    submit.value = 'contact';
    submit.textContent = 'Tester la soumission';
    document.querySelector('main')?.append(form);
    form.append(field, submit);
    form.addEventListener('submit', (event) => {
      form.dataset['canceled'] = String(event.defaultPrevented);
      form.dataset['entries'] = JSON.stringify([
        ...new FormData(form, event.submitter),
      ]);
      event.preventDefault();
    });
  });
  const form = page.locator('#submission-test');
  await form.getByRole('button').click();
  await expect(form).not.toHaveAttribute('data-entries');
  await expect(form.getByRole('textbox')).toBeFocused();
  await form.getByRole('textbox').fill('camille@example.com');
  await form.getByRole('button').click();
  await expect(form).toHaveAttribute('data-canceled', 'false');
  await expect(form).toHaveAttribute(
    'data-entries',
    JSON.stringify([
      ['email', 'camille@example.com'],
      ['intent', 'contact'],
    ]),
  );
});

test('reconnection, nested fields and externally associated controls keep their owner', async ({
  page,
}) => {
  await page.goto('/__tests__/forms/');
  await page.evaluate(() => {
    const email = document.querySelector('#validation-demo-email');
    const field = email?.closest('ui-form-field');
    const nested = document
      .querySelector('#validation-demo-code')
      ?.closest('ui-form-field');
    const form = document.querySelector('#validation-demo');
    if (!field || !nested || !form || !email)
      throw new Error('Missing fixture');
    field.append(nested);
    email.setAttribute('form', form.id);
    nested.querySelector('input')?.setAttribute('form', form.id);
    // Reconnect twice to exercise cleanup and preserve explicit owner-form links.
    form.after(field);
    field.remove();
    form.after(field);
  });
  const email = page.locator('#validation-demo-email');
  const code = page.locator('#validation-demo-code');
  await email.fill('incorrect');
  await page
    .locator('#validation-demo')
    .getByRole('button', { name: 'Vérifier les champs' })
    .click();
  await expect(page.locator('#validation-demo-email-type')).toBeVisible();
  await expect(page.locator('#validation-demo-code-pattern')).toBeHidden();
  await code.fill('ab');
  await page
    .locator('#validation-demo')
    .getByRole('button', { name: 'Vérifier les champs' })
    .click();
  await expect(page.locator('#validation-demo-code-pattern')).toBeVisible();
  await email.fill('camille@example.com');
  await expect(page.locator('#validation-demo-email-type')).toBeHidden();
  await expect(page.locator('#validation-demo-code-pattern')).toBeVisible();
  await page
    .locator('#validation-demo')
    .getByRole('button', { name: 'Réinitialiser' })
    .click();
  await expect(email).toHaveValue('');
  await expect(code).toHaveValue('');
  await expect(page.locator('#validation-demo-code-pattern')).toBeHidden();
});

test('canceled reset and authored ARIA survive enhancement', async ({
  page,
}) => {
  await page.goto('/__tests__/forms/');
  await page.locator('#validation-demo-email').evaluate((element) => {
    const field = element.closest('ui-form-field');
    const parent = field?.parentElement;
    if (!field || !parent) throw new Error('Missing field');
    field.remove();
    element.setAttribute('aria-invalid', 'grammar');
    parent.prepend(field);
    parent.addEventListener('reset', (event) => event.preventDefault(), {
      once: true,
    });
  });
  const form = page.locator('#validation-demo');
  const email = form.locator('[name="email"]');
  await email.fill('incorrect');
  await form.getByRole('button', { name: 'Vérifier les champs' }).click();
  await form.getByRole('button', { name: 'Réinitialiser' }).click();
  await expect(email).toHaveValue('incorrect');
  await expect(form.locator('#validation-demo-email-type')).toBeVisible();
  await email.fill('camille@example.com');
  await expect(email).toHaveAttribute('aria-invalid', 'grammar');
});

test.describe('composable fields without JavaScript', { tag: '@a11y' }, () => {
  test.use({ javaScriptEnabled: false });
  test('labels, constraints, choices and reset remain native', async ({
    page,
  }) => {
    await page.goto('/__tests__/forms/');
    const form = page.locator('#validation-demo');
    const email = form.locator('[name="email"]');
    await form.locator('label[for="validation-demo-email"]').click();
    await expect(email).toBeFocused();
    await expect(email).toHaveAccessibleDescription(
      await form.locator('#validation-demo-email-hint').innerText(),
    );
    await expect(email).toHaveAttribute('required', '');
    await expect(email).toHaveAttribute('type', 'email');
    await expect(form.locator('[data-form-message]:visible')).toHaveCount(0);
    await email.fill('camille@example.com');
    await form.locator('[name="message"]').fill('Une demande sans JavaScript.');
    await form.getByRole('checkbox').check();
    await expect(form.getByRole('checkbox')).toBeChecked();
    await expect(form.locator('[data-form-validate]')).toBeHidden();
    await form.getByRole('button', { name: 'Réinitialiser' }).click();
    await expect(email).toHaveValue('');
    await expect(form.getByRole('checkbox')).not.toBeChecked();
  });
});

for (const { name, colorScheme, viewport } of accessibilityProfiles) {
  test(
    `inline validation errors / ${name}`,
    { tag: '@a11y' },
    async ({ page }) => {
      await page.emulateMedia({ colorScheme });
      await page.setViewportSize(viewport);
      await page.goto('/__tests__/forms/');
      await page
        .locator('#validation-demo')
        .getByRole('button', { name: 'Vérifier les champs' })
        .click();
      await expect(page.locator('#validation-demo-email')).toBeFocused();
      await expect(page.locator('#validation-demo-email')).toBeInViewport();
      expect(
        await page.evaluate(
          () =>
            document.documentElement.scrollWidth <=
            document.documentElement.clientWidth,
        ),
      ).toBe(true);
      await expectAccessible(page, 'forms-inline-errors');
    },
  );
}
