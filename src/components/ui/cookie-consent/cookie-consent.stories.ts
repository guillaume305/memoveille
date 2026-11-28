import type { AstroRenderer } from '@storybook-astro/framework';
import type {
  ComponentAnnotations,
  StoryAnnotations,
} from 'storybook/internal/types';
import { expect, waitFor, within } from 'storybook/test';
import CookieConsent from './CookieConsent.astro';
import './cookie-consent.css';
import '../button/button.css';

const consentTitle = 'Vos préférences de cookies';
const preferencesTitle = 'Gérer les cookies';

async function waitForModal(modal: HTMLElement) {
  await expect(modal).toBeVisible();
  // Wait for the fade before axe measures the modal's contrast.
  await waitFor(() => expect(getComputedStyle(modal).opacity).toBe('1'));
}

const meta = {
  title: 'UI/CookieConsent',
  component: CookieConsent,
  beforeEach: async ({ id }) => {
    const { reset, run, eraseCookies } = await import('vanilla-cookieconsent');
    const { cookieConsentConfig } = await import('./config');
    const cookieName = `storybook_cc_${id}`;
    reset();
    eraseCookies(cookieName);
    // Exercise the real UI, with storage and script management isolated from the site.
    await run({
      ...cookieConsentConfig,
      hideFromBots: false,
      manageScriptTags: false,
      autoClearCookies: false,
      cookie: { ...cookieConsentConfig.cookie, name: cookieName },
    });
    await import('./cookie-consent');
    return () => reset(true);
  },
  parameters: {
    // The library appends its modals to body, outside the Storybook canvas.
    a11y: { context: 'body' },
    docs: {
      description: {
        component:
          'The actual banner and preferences, with a separate demo cookie for each story. Bot filtering, script management, and third-party cookie removal are disabled only in these examples. No GTM container is mounted.',
      },
    },
  },
} satisfies ComponentAnnotations<AstroRenderer>;

export default meta;
type Story = StoryAnnotations<AstroRenderer>;

export const Banner: Story = {
  name: 'Première visite',
  play: async ({ canvasElement }) => {
    const page = within(canvasElement.ownerDocument.body);
    await waitForModal(await page.findByRole('dialog', { name: consentTitle }));
  },
};
export const Preferences: Story = {
  name: 'Préférences',
  play: async ({ canvasElement, userEvent }) => {
    const page = within(canvasElement.ownerDocument.body);
    const banner = await page.findByRole('dialog', { name: consentTitle });
    await userEvent.click(
      within(banner).getByRole('button', { name: 'Personnaliser' }),
    );
    const preferences = await page.findByRole('dialog', {
      name: preferencesTitle,
    });
    await waitForModal(preferences);
    const controls = within(preferences);
    await expect(
      controls.getByRole('checkbox', { name: 'Cookies nécessaires' }),
    ).toBeChecked();
    await expect(
      controls.getByRole('checkbox', { name: 'Cookies nécessaires' }),
    ).toBeDisabled();
    await expect(
      controls.getByRole('checkbox', { name: 'Mesure d’audience' }),
    ).not.toBeChecked();
    await expect(
      controls.getByRole('checkbox', { name: 'Publicité' }),
    ).not.toBeChecked();
  },
};
export const RefuseAndReopen: Story = {
  name: 'Refus puis réouverture',
  play: async ({ canvas, canvasElement, userEvent }) => {
    const page = within(canvasElement.ownerDocument.body);
    const banner = await page.findByRole('dialog', { name: consentTitle });
    await userEvent.click(
      within(banner).getByRole('button', { name: 'Tout refuser' }),
    );
    await waitFor(() => expect(banner).not.toBeVisible());
    const { getUserPreferences } = await import('vanilla-cookieconsent');
    await expect(getUserPreferences().acceptedCategories).toEqual([
      'necessary',
    ]);
    await userEvent.click(
      await canvas.findByRole('button', { name: preferencesTitle }),
    );
    await waitForModal(
      await page.findByRole('dialog', { name: preferencesTitle }),
    );
  },
};
