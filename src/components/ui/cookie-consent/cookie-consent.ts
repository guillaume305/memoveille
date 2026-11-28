import { run, showPreferences, validConsent } from 'vanilla-cookieconsent';
import { cookieConsentConfig } from './config';

// CookieConsent owns one page-wide UI, even if this control is mounted again.
let initialization: Promise<void> | undefined;

export class UICookieConsent extends HTMLElement {
  #controller?: AbortController;

  async connectedCallback() {
    this.#controller?.abort();
    this.#controller = new AbortController();
    const { signal } = this.#controller;
    const button = this.querySelector<HTMLButtonElement>(
      '[data-cookie-preferences]',
    );
    if (!button) return;

    try {
      initialization ??= run(cookieConsentConfig);
      await initialization;
      if (signal.aborted || !this.isConnected) return;
      // Saved consent skips modal creation until requested; bots skip initialization.
      if (!document.getElementById('cc-main') && !validConsent()) return;

      button.addEventListener(
        'click',
        () => {
          // Safari does not focus buttons on pointer activation by default.
          button.focus();
          showPreferences();
        },
        { signal },
      );
      this.hidden = false;
    } catch (error) {
      initialization = undefined;
      console.error('CookieConsent could not initialize.', error);
    }
  }

  disconnectedCallback() {
    this.#controller?.abort();
  }
}

if (!customElements.get('ui-cookie-consent')) {
  customElements.define('ui-cookie-consent', UICookieConsent);
}
